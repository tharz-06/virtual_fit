import { useState, useCallback } from 'react';
import { aiApi } from '../lib/api';

export function useAITryOn() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImage, setGeneratedImage] = useState(null);

    const generateTryOn = useCallback(async (photoData, productId) => {
        setIsGenerating(true);
        try {
            const res = await aiApi.post('/tryon/generate', { personImage: photoData, productId });
            if (res.data.success) {
                setGeneratedImage(res.data.image);
                return res.data.image;
            } else {
                throw new Error(res.data.message);
            }
        } catch(e) {
            console.error('[AITryOn] Generation error:', e);
            alert('AI Generation Failed: ' + (e.message || 'The AI cluster might be asleep. Please try again.'));
            return null;
        } finally {
            setIsGenerating(false);
        }
    }, []);

    const resetAI = useCallback(() => {
        setGeneratedImage(null);
        setIsGenerating(false);
    }, []);

    return {
        isGenerating,
        generatedImage,
        generateTryOn,
        resetAI
    };
}
