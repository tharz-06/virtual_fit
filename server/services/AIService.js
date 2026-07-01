const fs = require('fs');
const path = require('path');

class AIService {
    constructor() {
        this.spaces = [
            { id: 'yisol/IDM-VTON', method: '/tryon' },
            { id: 'f81ddab9b/IDM-VTON', method: '/tryon' },
            { id: 'Nymbo/Virtual-Try-On', method: '/tryon' },
            { id: 'levihsu/OOTDiffusion', method: '/process_hd' },
            { id: 'Kwai-Kolors/Kolors-Virtual-Try-On', method: '/tryon' }
        ];

        this.tokens = [
            process.env.HF_TOKEN,
            process.env.HF_TOKEN_2,
            process.env.HF_TOKEN_3
        ].filter(t => !!t && t.trim() !== '');

        this.replicateToken = process.env.REPLICATE_API_TOKEN;

        this.activeClients = new Map();
    }

    async getClient(spaceId, tokenIndex) {
        const token = this.tokens[tokenIndex] || this.tokens[0];
        const key = `${spaceId}_${token}`;
        
        if (this.activeClients.has(key)) {
            return this.activeClients.get(key);
        }

        const { Client } = await import('@gradio/client');
        console.log(`[AIService] Connecting to ${spaceId} with Token #${tokenIndex + 1}`);
        
        try {
            const client = await Client.connect(spaceId, { hf_token: token.trim() });
            this.activeClients.set(key, client);
            return client;
        } catch (error) {
            console.error(`[AIService] Connection failed for ${spaceId}:`, error.message);
            throw error;
        }
    }

    async generateTryOn(personBuffer, garmentBuffer, productName) {
        // 1. Try Replicate first if token exists (Premium fallback)
        if (this.replicateToken) {
            try {
                console.log(`[AIService] Attempting Replicate generation...`);
                return await this.generateWithReplicate(personBuffer, garmentBuffer);
            } catch (error) {
                console.warn(`[AIService] Replicate failed:`, error.message);
            }
        }

        // 2. Fallback to Hugging Face cluster
        const { handle_file } = await import('@gradio/client');
        const personFile = handle_file(personBuffer);
        const garmentFile = handle_file(garmentBuffer);

        let lastError = null;

        // Try rotating through tokens first, then through spaces
        for (let tIdx = 0; tIdx < this.tokens.length; tIdx++) {
            for (const space of this.spaces) {
                try {
                    const client = await this.getClient(space.id, tIdx);
                    const params = this.prepareParams(space.id, personFile, garmentFile, productName);
                    
                    console.log(`[AIService] Attempting HF generation | Space: ${space.id} | Token: #${tIdx + 1}`);
                    // Wrap predict in a 90s timeout to prevent hanging
                    const result = await Promise.race([
                        client.predict(space.method, params),
                        new Promise((_, reject) => setTimeout(() => reject(new Error('HF predict timeout after 90s')), 90000))
                    ]);
                    
                    const outputUrl = this.extractOutputUrl(result);
                    if (outputUrl) {
                        return await this.fetchAndBase64(outputUrl);
                    }
                } catch (error) {
                    lastError = error;
                    const msg = error.message || "";
                    console.warn(`[AIService] Failed HF attempt (${space.id}):`, msg);
                    
                    const token = this.tokens[tIdx];
                    this.activeClients.delete(`${space.id}_${token}`);

                    if (msg.includes('quota') || msg.includes('busy')) {
                        continue; 
                    }
                }
            }
        }

        throw lastError || new Error("All AI resources (HF & Replicate) are currently exhausted.");
    }

    prepareParams(spaceId, personFile, garmentFile, productName) {
        if (spaceId.includes('IDM-VTON') || spaceId.includes('Virtual-Try-On')) {
            return [
                { background: personFile, layers: [], composite: null },
                garmentFile,
                productName || 'garment',
                true,  // auto-mask
                false, // auto-crop
                30,    // steps
                42     // seed
            ];
        } 
        
        if (spaceId.includes('OOTDiffusion')) {
            return [
                personFile,
                garmentFile,
                1,    // n_samples
                20,   // n_steps
                2.0,  // image_scale
                -1    // seed
            ];
        }

        if (spaceId.includes('Kolors')) {
            return [
                personFile,
                garmentFile,
                "upper_body",  // category
                true,          // auto-mask
                30,            // steps
                42             // seed
            ];
        }

        return [personFile, garmentFile];
    }

    extractOutputUrl(result) {
        if (!result.data || result.data.length === 0) return null;
        
        const first = result.data[0];
        if (Array.isArray(first)) {
            return first[0]?.image?.url || first[0]?.url;
        } 
        
        if (typeof first === 'object') {
            return first.url || first.path;
        }

        return first;
    }

    async fetchAndBase64(url) {
        const fetchNode = (await import('node-fetch')).default;
        const response = await fetchNode(url);
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        const buffer = Buffer.from(await response.arrayBuffer());
        return `data:${contentType};base64,${buffer.toString('base64')}`;
    }

    async generateWithReplicate(personBuffer, garmentBuffer) {
        const fetchNode = (await import('node-fetch')).default;
        const personBase64 = `data:image/jpeg;base64,${personBuffer.toString('base64')}`;
        const garmentBase64 = `data:image/jpeg;base64,${garmentBuffer.toString('base64')}`;

        const response = await fetchNode("https://api.replicate.com/v1/predictions", {
            method: "POST",
            headers: {
                "Authorization": `Token ${this.replicateToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                version: "660333792015fa6bf4be6d2038740b2a7585bc6551e6d1e4e6d38e359dae2bd5",
                input: {
                    human_image: personBase64,
                    garment_image: garmentBase64,
                    garment_des: "garment"
                }
            })
        });

        let prediction = await response.json();
        if (prediction.error) throw new Error(prediction.error);

        const pollUrl = prediction.urls?.get;
        if (!pollUrl) throw new Error("Replicate prediction missing poll URL");
        
        let attempts = 0;
        while (prediction.status !== "succeeded" && prediction.status !== "failed" && attempts < 30) {
            await new Promise(r => setTimeout(r, 2000));
            const pollRes = await fetchNode(pollUrl, {
                headers: { "Authorization": `Token ${this.replicateToken}` }
            });
            prediction = await pollRes.json();
            attempts++;
        }

        if (prediction.status === "failed") throw new Error("Replicate prediction failed");
        
        const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
        return await this.fetchAndBase64(outputUrl);
    }
}

module.exports = new AIService();
