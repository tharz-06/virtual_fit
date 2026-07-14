/* eslint-disable @next/next/no-img-element */
'use client'; 
import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '../../lib/api';
import Script from 'next/script';

// Hooks
import { usePoseDetection } from '../../hooks/usePoseDetection';
import { useCamera } from '../../hooks/useCamera';
import { useAITryOn } from '../../hooks/useAITryOn';

// Components
import Wardrobe from '../../components/TryOn/Wardrobe';
import StatusBox from '../../components/TryOn/StatusBox';

function TryOnContent() {
    const searchParams = useSearchParams();
    const preselectedId = searchParams.get('product');

    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const garmentCanvasRef = useRef(null);
    const sourceImgRef = useRef(null);

    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [uploadedImage, setUploadedImage] = useState(null);
    const [capturedFrame, setCapturedFrame] = useState(null);
    const [garmentLoaded, setGarmentLoaded] = useState(false);
    const [isFitting, setIsFitting] = useState(false);

    const { isModelLoading, poseDetected, lastLandmarks, detectPose } = usePoseDetection();
    const { videoRef, cameraActive, startCamera, stopCamera, captureFrame: takeSnapshot } = useCamera();
    const { isGenerating, generatedImage, generateTryOn, resetAI } = useAITryOn();

    // Data handling
    useEffect(() => {
        // Fetch products for the wardrobe
        api.get('/products?limit=150').then(res => {
            const prods = res.data.products || [];
            setProducts(prods);
            
            // If already preselected from query, find it in the list
            if (preselectedId) {
                const found = prods.find(p => p._id === preselectedId);
                if (found) {
                    setSelectedProduct(found);
                } else {
                    // If not in the initial list, fetch it specifically
                    api.get(`/products/${preselectedId}`).then(detailRes => {
                        setSelectedProduct(detailRes.data);
                        // Optional: add to products list if not there
                        setProducts(prev => [detailRes.data, ...prev.filter(p => p._id !== preselectedId)]);
                    }).catch(err => console.error("Error fetching preselected product:", err));
                }
            }
        }).catch(err => console.error("Error fetching products:", err));
    }, [preselectedId]);

    // Pre-processing
    useEffect(() => {
        if (!selectedProduct) return;
        setIsFitting(true);
        const timer = setTimeout(() => setIsFitting(false), 1500);

        const tryOnUrl = selectedProduct.tryOnImage || selectedProduct.images?.[0];
        if (!tryOnUrl) { setGarmentLoaded(false); return () => clearTimeout(timer); }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => { 
            // Simple transparent background logic
            if (!selectedProduct.tryOnImage?.endsWith('.png')) {
                const tempCanv = document.createElement('canvas');
                tempCanv.width = img.width; tempCanv.height = img.height;
                const tc = tempCanv.getContext('2d', { willReadFrequently: true });
                tc.drawImage(img, 0, 0);
                const idata = tc.getImageData(0, 0, tempCanv.width, tempCanv.height);
                const d = idata.data;
                const bgR = d[0], bgG = d[1], bgB = d[2];
                const tolerance = 50; 
                for (let i = 0; i < d.length; i += 4) {
                    const dist = Math.sqrt( Math.pow(d[i]-bgR, 2) + Math.pow(d[i+1]-bgG, 2) + Math.pow(d[i+2]-bgB, 2) );
                    if (dist < tolerance) { d[i+3] = 0; }
                }
                tc.putImageData(idata, 0, 0);
                garmentCanvasRef.current = tempCanv;
            } else {
                garmentCanvasRef.current = img;
            }
            setGarmentLoaded(true); 
        };
        const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.hostname}:5000` : 'http://localhost:5000';
        img.src = tryOnUrl.startsWith('/') ? `${baseUrl}${tryOnUrl}` : tryOnUrl;
        return () => clearTimeout(timer);
    }, [selectedProduct]);

    // Core Drawing Logic
    const drawOverlay = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const source = (capturedFrame || uploadedImage) ? sourceImgRef.current : videoRef.current;
        if (!source || (source instanceof HTMLVideoElement && source.readyState < 2)) return;

        canvas.width = source.videoWidth || source.naturalWidth;
        canvas.height = source.videoHeight || source.naturalHeight;
        const w = canvas.width, h = canvas.height;

        ctx.clearRect(0, 0, w, h);
        ctx.save();
        if (cameraActive && !capturedFrame && !uploadedImage) {
            ctx.translate(w, 0); ctx.scale(-1, 1);
        }
        ctx.drawImage(source, 0, 0, w, h);
        ctx.restore();

        const landmarks = lastLandmarks.current;
        if (!landmarks || !selectedProduct || !garmentCanvasRef.current || !garmentLoaded || isFitting) return;

        const isMirrored = cameraActive && !capturedFrame && !uploadedImage;
        const getX = (x) => isMirrored ? (1 - x) : x;

        // Simple fitting calculations
        const pLS = { x: getX(landmarks[11].x) * w, y: landmarks[11].y * h };
        const pRS = { x: getX(landmarks[12].x) * w, y: landmarks[12].y * h };
        const pLH = { x: getX(landmarks[23].x) * w, y: landmarks[23].y * h };
        const pRH = { x: getX(landmarks[24].x) * w, y: landmarks[24].y * h };

        const shoulderWidth = Math.sqrt(Math.pow(pLS.x - pRS.x, 2) + Math.pow(pLS.y - pRS.y, 2));
        const torsoHeight = Math.abs( (pLH.y + pRH.y)/2 - (pLS.y + pRS.y)/2 ) || shoulderWidth * 1.5;

        const sub = selectedProduct.subcategory?.toLowerCase() || 'shirts';
        let gw, gh, gx, gy;

        if (sub.includes('dress') || sub.includes('saree')) {
            gw = shoulderWidth * 2.2; gh = torsoHeight * 2.5; 
            gx = (pLS.x + pRS.x)/2 - gw/2; gy = (pLS.y + pRS.y)/2 - torsoHeight * 0.15;
        } else {
            gw = shoulderWidth * 2.1; gh = torsoHeight * 1.35;
            gx = (pLS.x + pRS.x)/2 - gw/2; gy = (pLS.y + pRS.y)/2 - torsoHeight * 0.15;
        }

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)'; ctx.shadowBlur = 10; ctx.globalAlpha = 0.9;
        ctx.translate(gx + gw/2, gy + gh/2);
        const angle = Math.atan2(pLS.y - pRS.y, pLS.x - pRS.x);
        ctx.rotate(angle);
        ctx.drawImage(garmentCanvasRef.current, -gw/2, -gh/2, gw, gh);
        ctx.restore();

        // Label
        const label = ` AI FITTING: ${selectedProduct.name} `;
        ctx.font = '600 13px Inter'; ctx.fillStyle = '#fff';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(20,20,30,0.8)';
        ctx.roundRect(gx + gw/2 - tw/2 - 10, gy - 30, tw + 20, 24, 12); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText(label, gx + gw/2 - tw/2, gy - 14);
    }, [selectedProduct, cameraActive, uploadedImage, capturedFrame, garmentLoaded, isFitting, lastLandmarks, videoRef]);

    // Handle Upload
    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => { 
                sourceImgRef.current = img; 
                setUploadedImage(ev.target.result); 
                setCapturedFrame(null); stopCamera(); resetAI();
                detectPose(img);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    };

    const handleSnapshot = () => {
        const data = takeSnapshot();
        if (data) {
            const img = new Image();
            img.onload = () => {
                sourceImgRef.current = img;
                setCapturedFrame(data);
                stopCamera();
                detectPose(img);
            };
            img.src = data;
        }
    };

    const handleReset = () => { setCapturedFrame(null); setUploadedImage(null); resetAI(); stopCamera(); };

    const handleDownload = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = generatedImage;
        link.download = `tryon-${selectedProduct?.name?.replace(/\s+/g, '-').toLowerCase() || 'result'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Trigger AI Automatically with Strict Validation
    useEffect(() => {
        const photo = uploadedImage || capturedFrame;
        if (!selectedProduct || !photo || generatedImage || isGenerating || !poseDetected) return;

        // Strict Category & Proportion Validation
        const checkCategoryMismatch = () => {
            const productCategory = selectedProduct.category?.toLowerCase();
            const landmarks = lastLandmarks.current;
            if (!landmarks) return true;

            // Simple heuristic for head-to-shoulder ratio (Adult vs Child)
            const headHeight = Math.abs(landmarks[0].y - landmarks[8].y); // Nose to Ear
            const shoulderWidth = Math.sqrt(Math.pow(landmarks[11].x - landmarks[12].x, 2) + Math.pow(landmarks[11].y - landmarks[12].y, 2));
            
            // Typical adult head-to-shoulder ratio is lower than a child's
            const ratio = headHeight / (shoulderWidth || 1);
            
            if (productCategory === 'kids' && ratio < 0.6) {
                return window.confirm("⚠️ Category Mismatch detected!\n\nYou're trying a Kids product on an Adult subject. This will result in distorted proportions (Bobblehead effect).\n\nContinue anyway?");
            }
            return true;
        };

        if (checkCategoryMismatch()) {
            generateTryOn(photo, selectedProduct._id);
        } else {
            // User cancelled mismatch, maybe suggest another product?
            resetAI();
            setCapturedFrame(null);
            setUploadedImage(null);
        }
    }, [selectedProduct, uploadedImage, capturedFrame, generatedImage, isGenerating, generateTryOn, poseDetected, lastLandmarks, resetAI]);

    // Animation Loop
    useEffect(() => {
        if (!cameraActive && !capturedFrame && !uploadedImage) return;
        let anim;
        const loop = () => {
            if (cameraActive && !capturedFrame && videoRef.current) detectPose(videoRef.current);
            drawOverlay();
            if (cameraActive && !capturedFrame) anim = requestAnimationFrame(loop);
        };
        if (cameraActive && !capturedFrame) anim = requestAnimationFrame(loop);
        else drawOverlay();
        return () => cancelAnimationFrame(anim);
    }, [cameraActive, capturedFrame, uploadedImage, drawOverlay, detectPose, videoRef]);

    // Render Styles (minimal updates)
    const styles = {
        page: { 
            paddingTop: 90, 
            height: '100vh', 
            display: 'flex', 
            flexDirection: 'column',
            overflow: 'hidden' // Prevent main page scroll
        },
        titleContainer: { textAlign: 'center', marginBottom: 20, flexShrink: 0 },
        title: { fontSize: '2.2rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 5 },
        layout: { 
            display: 'flex', flexWrap: 'nowrap', gap: 24, alignItems: 'stretch', 
            flex: 1, minHeight: 0, paddingBottom: 20
        },
        canvasContainer: { 
            flex: '1.5 1 0', position: 'relative', height: '100%',
            borderRadius: 24, overflow: 'hidden', background: '#0a0a0f',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        },
        sidebar: { 
            flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 16, 
            height: '100%', minWidth: 320
        },
        controls: { position: 'absolute', bottom: 30, display: 'flex', gap: 16, background: 'rgba(0,0,0,0.6)', padding: '12px 24px', borderRadius: 40, backdropFilter: 'blur(10px)', zIndex: 20 }
    };

    return (
        <div className="container animate-fadeInUp" style={styles.page}>
            <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js" strategy="beforeInteractive" />
            <div style={styles.titleContainer}>
                <h1 style={styles.title}>AI Fitting Room</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Advanced Neural Stylist & Virtual Try-On</p>
            </div>

            <div style={styles.layout}>
                <div style={styles.canvasContainer}>
                    <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
                    
                    {generatedImage ? (
                        <div style={{ width: '100%', height: '100%', position: 'relative', animation: 'fadeIn 0.5s ease-out' }}>
                            <img src={generatedImage} alt="VTON" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            <div style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(46, 204, 113, 0.9)', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700 }}>NEURAL MAP OK</div>
                        </div>
                    ) : (
                        <>
                            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: isGenerating ? 'grayscale(0.5) contrast(1.2)' : 'none', transition: 'filter 0.5s' }} />
                            
                            {isGenerating && (
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,10,15,0.4)', backdropFilter: 'blur(4px)', zRule: 10, flexDirection: 'column' }}>
                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'var(--accent-primary)', boxShadow: '0 0 15px var(--accent-primary)', animation: 'scan 2s linear infinite', zIndex: 11 }}></div>
                                    <div className="spinner-large" style={{ width: 60, height: 60, border: '3px solid rgba(155, 89, 240, 0.1)', borderTopColor: 'var(--accent-primary)', filter: 'drop-shadow(0 0 10px var(--accent-primary))' }}></div>
                                    <h3 style={{ color: '#fff', marginTop: 20, letterSpacing: 2, textTransform: 'uppercase', fontSize: '1rem' }}>Processing Neural Mesh</h3>
                                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>Fitting garment to subject geometry</p>
                                </div>
                            )}

                            {!poseDetected && (cameraActive || capturedFrame || uploadedImage) && !isGenerating && (
                                <div style={{ position: 'absolute', inset: 20, border: '2px dashed rgba(155, 89, 240, 0.3)', borderRadius: 20, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <div style={{ background: 'rgba(10,10,15,0.8)', padding: '10px 20px', borderRadius: 30, color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 600 }}>ALIGN BODY IN CENTER</div>
                                </div>
                            )}

                            {!cameraActive && !capturedFrame && !uploadedImage && (
                                <div style={{ position: 'absolute', textAlign: 'center', padding: 40, width: '100%' }}>
                                    <div style={{ fontSize: '4rem', marginBottom: 20, filter: 'drop-shadow(0 0 20px var(--accent-primary))' }}>🧥</div>
                                    <h2 style={{ marginBottom: 10, fontSize: '2rem' }}>Fitting Room</h2>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: 30, maxWidth: 300, margin: '0 auto 30px' }}>Experience the future of fashion. Start your session below.</p>
                                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                                        <button className="btn btn-primary" onClick={startCamera}>📹 Camera</button>
                                        <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>📁 Upload</button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {(cameraActive || capturedFrame || uploadedImage) && (
                        <div style={styles.controls}>
                            {cameraActive && !capturedFrame && <button className="btn btn-primary btn-sm" onClick={handleSnapshot}>📸 Snap</button>}
                            {(capturedFrame || uploadedImage) && <button className="btn btn-secondary btn-sm" onClick={handleReset}>🔄 Reset</button>}
                            {generatedImage && <button className="btn btn-primary btn-sm" onClick={handleDownload}>📥 Download</button>}
                            {cameraActive && <button className="btn btn-danger btn-sm" onClick={stopCamera}>Cancel</button>}
                        </div>
                    )}
                </div>

                <div style={styles.sidebar}>
                    <StatusBox isModelLoading={isModelLoading} isGenerating={isGenerating} poseDetected={poseDetected} />
                    
                    {selectedProduct && (
                        <div className="glass" style={{ padding: 20, borderRadius: 20, borderTop: '2px solid var(--accent-primary)', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: -10, left: -10, width: 60, height: 60, background: 'var(--accent-primary)', filter: 'blur(30px)', opacity: 0.3 }}></div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--accent-primary)', fontWeight: 800, marginBottom: 15, letterSpacing: 2, textTransform: 'uppercase' }}>Target Garment</div>
                            <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
                                <div style={{ position: 'relative' }}>
                                    <img src={selectedProduct.images?.[0]?.startsWith('/') ? `http://127.0.0.1:5000${selectedProduct.images[0]}` : selectedProduct.images?.[0]} 
                                         alt="" style={{ width: 70, height: 70, borderRadius: 12, objectFit: 'cover', border: '1px solid rgba(255,255,255,0.1)' }} />
                                    <div style={{ position: 'absolute', inset: 0, borderRadius: 12, boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)' }}></div>
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>{selectedProduct.name}</div>
                                    <div style={{ color: 'var(--accent-secondary)', fontSize: '0.9rem', fontWeight: 600, marginTop: 4 }}>₹{selectedProduct.price.toLocaleString()}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase' }}>{selectedProduct.category} | {selectedProduct.subcategory}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <Wardrobe products={products} selectedProduct={selectedProduct} onSelect={(p) => { setSelectedProduct(p); resetAI(); }} />
                </div>
            </div>
            <input ref={fileInputRef} type="file" onChange={handleUpload} style={{ display: 'none' }} />
        </div>
    );
}

export default function TryOnPage() {
    return (
        <Suspense fallback={<div>Loading AI...</div>}>
            <TryOnContent />
        </Suspense>
    );
}
