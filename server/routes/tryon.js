const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const aiService = require('../services/AIService');

router.post('/generate', async (req, res) => {
    try {
        const { personImage, productId } = req.body; 
        if (!personImage || !productId) {
            return res.status(400).json({ success: false, message: 'Person image and product ID required' });
        }

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        const tryOnUrl = product.tryOnImage || product.images[0];
        
        // Image Processing
        const base64Data = personImage.replace(/^data:image\/\w+;base64,/, '');
        const personBuffer = Buffer.from(base64Data, 'base64');

        let garmentBuffer;
        if (tryOnUrl.startsWith('/')) {
            garmentBuffer = fs.readFileSync(path.join(__dirname, '..', tryOnUrl));
        } else {
            const fetchNode = (await import('node-fetch')).default;
            const gRes = await fetchNode(tryOnUrl);
            garmentBuffer = Buffer.from(await gRes.arrayBuffer());
        }

        // Call redesigned AI Service
        const generatedImage = await aiService.generateTryOn(
            personBuffer, 
            garmentBuffer, 
            product.name || 'garment'
        );

        return res.json({ success: true, image: generatedImage });

    } catch (error) {
        const errorLog = `[TryOn Route] Fatal Error at ${new Date().toISOString()}: ${error.message}\n${error.stack}\n`;
        fs.appendFileSync(path.join(__dirname, '..', 'backend.log'), errorLog);
        console.error(errorLog);
        
        let msg = error.message || "General Generation Fail";
        if (msg.includes('ZeroGPU')) {
            msg = "Hugging Face Daily Quota reached for ALL configured accounts. Please add a new account token or wait ~1 hour.";
        }
        res.status(500).json({ success: false, message: msg });
    }
});

module.exports = router;
