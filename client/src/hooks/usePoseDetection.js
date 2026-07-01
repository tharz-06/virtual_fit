import { useState, useRef, useEffect, useCallback } from 'react';

export function usePoseDetection() {
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [poseDetected, setPoseDetected] = useState(false);
    const poseRef = useRef(null);
    const lastLandmarksRef = useRef(null);
    const processingRef = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        
        const initPose = async () => {
            if (poseRef.current) return;
            
            // Wait for MediaPipe to be loaded via Script tag (as seen in original code)
            if (!window.Pose) {
                setTimeout(initPose, 200);
                return;
            }
            
            const pose = new window.Pose({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
            });

            pose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });

            pose.onResults((results) => {
                if (results.poseLandmarks) {
                    lastLandmarksRef.current = results.poseLandmarks;
                    setPoseDetected(true);
                } else {
                    lastLandmarksRef.current = null;
                    setPoseDetected(false);
                }
            });

            poseRef.current = pose;
            
            try {
                const mockCanvas = document.createElement('canvas');
                mockCanvas.width = 1; mockCanvas.height = 1;
                await pose.send({ image: mockCanvas });
                setIsModelLoading(false);
            } catch (e) {
                setIsModelLoading(false);
            }
        };
        
        initPose();

        return () => {
            if (poseRef.current) {
                poseRef.current.close();
                poseRef.current = null;
            }
        };
    }, []);

    const detectPose = useCallback(async (imageElement) => {
        if (!poseRef.current || processingRef.current || !imageElement) return;
        
        processingRef.current = true;
        try {
            await poseRef.current.send({ image: imageElement });
        } catch (e) {
            console.error('[PoseDetection] Error:', e);
        }
        processingRef.current = false;
    }, []);

    return {
        isModelLoading,
        poseDetected,
        lastLandmarks: lastLandmarksRef,
        detectPose
    };
}
