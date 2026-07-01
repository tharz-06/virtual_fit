import React from 'react';

const styles = {
    aiStatusBox: { 
        padding: '16px 20px', 
        borderRadius: 16, 
        background: 'rgba(20,20,30,0.6)', 
        border: '1px solid rgba(155, 89, 240, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backdropFilter: 'blur(10px)',
        flexShrink: 0
    },
    statusDot: (active) => ({ 
        width: 10, height: 10, borderRadius: '50%', 
        background: active ? '#2ecc71' : '#f39c12',
        boxShadow: `0 0 10px ${active ? '#2ecc71' : '#f39c12'}` 
    })
};

export default function StatusBox({ isModelLoading, isGenerating, poseDetected }) {
    const getStatusText = () => {
        if (isModelLoading) return 'BOOTING_CORE';
        if (isGenerating) return 'NEURAL_SYNC';
        if (poseDetected) return 'LOCK_ACQUIRED';
        return 'IDLE_AWAITING';
    };

    const getStatusColor = () => {
        if (isModelLoading) return 'var(--warning)';
        if (isGenerating) return '#e81cff';
        if (poseDetected) return '#2ecc71';
        return 'var(--text-muted)';
    };

    return (
        <div style={styles.aiStatusBox}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                <div style={styles.statusDot(!isModelLoading && (poseDetected || isGenerating))}></div>
                <div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 2, fontFamily: 'monospace' }}>Neural_Link_v4.2</div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: getStatusColor(), fontFamily: 'monospace', letterSpacing: 1 }}>
                        {getStatusText()}
                    </div>
                </div>
            </div>
            {isGenerating && (
                <div style={{ fontSize: '0.7rem', color: 'var(--accent-primary)', opacity: 0.8, animation: 'pulse 1s infinite' }}>
                    LIVE_RENDER
                </div>
            )}
        </div>
    );
}
