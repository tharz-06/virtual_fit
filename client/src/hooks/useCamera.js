import { useState, useRef, useCallback } from 'react';

export function useCamera() {
    const videoRef = useRef(null);
    const [cameraActive, setCameraActive] = useState(false);

    const startCamera = useCallback(async () => {
        if (!videoRef.current) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } 
            });
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = async () => {
                await videoRef.current.play();
                setCameraActive(true);
            };
        } catch (error) {
            console.error('[Camera] Error:', error);
            alert('Camera access denied or device not found.');
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(t => t.stop());
            videoRef.current.srcObject = null;
        }
        setCameraActive(false);
    }, []);

    const captureFrame = useCallback(() => {
        if (!videoRef.current) return null;
        const tc = document.createElement('canvas');
        tc.width = videoRef.current.videoWidth;
        tc.height = videoRef.current.videoHeight;
        const ctx = tc.getContext('2d');
        // Mirror horizontally on capture so the saved image matches the mirror-style display
        ctx.translate(tc.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0);
        
        return tc.toDataURL('image/png');
    }, []);

    return {
        videoRef,
        cameraActive,
        startCamera,
        stopCamera,
        captureFrame
    };
}
