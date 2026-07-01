/* eslint-disable @next/next/no-img-element */
'use client';

// Product image component that generates beautiful visuals without external URLs
export default function ProductImage({ product, style = {}, size = 'medium', imageIndex = 0 }) {
    const imageUrl = product?.images?.[imageIndex] || product?.images?.[0];
    const isExternal = imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'));
    const isLocal = imageUrl && !isExternal;

    // Gradient palettes per category
    const gradients = {
        men: {
            shirts: 'linear-gradient(135deg, #1e3a5f 0%, #2d5f8a 50%, #1a3550 100%)',
            't-shirts': 'linear-gradient(135deg, #2a2a3e 0%, #3d3d5c 50%, #1f1f30 100%)',
            jeans: 'linear-gradient(135deg, #1a2742 0%, #243b65 50%, #0f1c33 100%)',
            jackets: 'linear-gradient(135deg, #1a1a2e 0%, #2d2d4a 50%, #0d0d1a 100%)',
            trousers: 'linear-gradient(135deg, #252535 0%, #3a3a50 50%, #1a1a28 100%)',
            ethnic: 'linear-gradient(135deg, #5c1a1a 0%, #8b3a3a 50%, #4a1212 100%)',
            hoodies: 'linear-gradient(135deg, #2a2a3e 0%, #404060 50%, #1e1e30 100%)',
            party: 'linear-gradient(135deg, #3a1a5c 0%, #5c2d8a 50%, #2a1045 100%)',
            formal: 'linear-gradient(135deg, #1a1a28 0%, #2d2d42 50%, #101018 100%)',
        },
        women: {
            sarees: 'linear-gradient(135deg, #8b1a4a 0%, #c4256a 50%, #6a1038 100%)',
            kurtis: 'linear-gradient(135deg, #5c2d8a 0%, #8b4abt 50%, #3d1a6a 100%)',
            dresses: 'linear-gradient(135deg, #8a2d5c 0%, #c44a7a 50%, #6a1a45 100%)',
            't-shirts': 'linear-gradient(135deg, #3d3d5c 0%, #5c5c80 50%, #2a2a40 100%)',
            jeans: 'linear-gradient(135deg, #1a2742 0%, #2d4a75 50%, #0f1c33 100%)',
            lehengas: 'linear-gradient(135deg, #8b1a3a 0%, #d4365c 50%, #6a1028 100%)',
            jackets: 'linear-gradient(135deg, #2a4a6a 0%, #4a7aaa 50%, #1a3550 100%)',
            skirts: 'linear-gradient(135deg, #5c3a2d 0%, #8a5a4a 50%, #4a2a1a 100%)',
        },
        kids: {
            't-shirts': 'linear-gradient(135deg, #2d5c8a 0%, #4a8acc 50%, #1a4570 100%)',
            dresses: 'linear-gradient(135deg, #8a4a8b 0%, #c46ac4 50%, #6a3070 100%)',
            jeans: 'linear-gradient(135deg, #3a5a7a 0%, #5a8aaa 50%, #254060 100%)',
            ethnic: 'linear-gradient(135deg, #8a6a2d 0%, #c49a4a 50%, #6a5020 100%)',
            hoodies: 'linear-gradient(135deg, #2d3a5c 0%, #4a5c8a 50%, #1a2840 100%)',
            formal: 'linear-gradient(135deg, #1a2030 0%, #2d3a50 50%, #0d1520 100%)',
        }
    };

    // SVG garment shapes per subcategory
    const garmentSVGs = {
        shirts: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 50L45 65L30 55L20 90L40 95L40 160L160 160L160 95L180 90L170 55L155 65L140 50L120 55C115 63 105 68 100 68C95 68 85 63 80 55Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><line x1="100" y1="68" x2="100" y2="160" stroke="rgba(255,255,255,0.1)" stroke-width="1"/><circle cx="100" cy="80" r="2" fill="rgba(255,255,255,0.3)"/><circle cx="100" cy="100" r="2" fill="rgba(255,255,255,0.3)"/><circle cx="100" cy="120" r="2" fill="rgba(255,255,255,0.3)"/></svg>`,
        't-shirts': `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 45L40 60L25 50L15 85L42 92L42 165L158 165L158 92L185 85L175 50L160 60L135 45C125 55 110 62 100 62C90 62 75 55 65 45Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/></svg>`,
        jeans: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 30L45 35L42 100L38 180L90 180L95 110L100 105L105 110L110 180L162 180L158 100L155 35L150 30Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><line x1="100" y1="30" x2="100" y2="105" stroke="rgba(255,255,255,0.1)" stroke-width="1"/><path d="M50 30L150 30" stroke="rgba(255,255,255,0.3)" stroke-width="2"/></svg>`,
        jackets: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 45L42 60L25 50L12 92L38 100L38 170L162 170L162 100L188 92L175 50L158 60L140 45L125 55C118 63 110 67 100 67C90 67 82 63 75 55Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><line x1="100" y1="67" x2="100" y2="170" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/><rect x="42" y="110" width="20" height="25" rx="3" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.15)"/></svg>`,
        trousers: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M55 25L50 30L48 100L44 185L92 185L97 108L100 102L103 108L108 185L156 185L152 100L150 30L145 25Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><line x1="55" y1="40" x2="145" y2="40" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="4 3"/></svg>`,
        sarees: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 40C60 40 55 45 55 90C55 120 50 160 50 180L150 180C150 160 145 120 145 90C145 45 140 40 140 40" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M140 40C140 40 160 30 170 45C180 60 175 90 175 90L145 85" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.25)" stroke-width="1"/><path d="M55 160L145 160" stroke="rgba(255,255,200,0.2)" stroke-width="3"/><path d="M55 165L145 165" stroke="rgba(255,255,200,0.15)" stroke-width="2"/></svg>`,
        kurtis: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M70 40L55 55L40 48L30 80L50 85L48 180L152 180L150 85L170 80L160 48L145 55L130 40C120 50 110 56 100 56C90 56 80 50 70 40Z" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M85 56Q100 70 115 56" stroke="rgba(255,255,255,0.2)" stroke-width="1"/></svg>`,
        dresses: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M75 35L65 42L60 50L55 60L45 100C40 130 35 175 35 180L165 180C165 175 160 130 155 100L145 60L140 50L135 42L125 35C118 45 110 50 100 50C90 50 82 45 75 35Z" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M70 60L130 60" stroke="rgba(255,255,255,0.15)" stroke-width="1"/></svg>`,
        hoodies: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 50L42 65L25 55L15 92L40 100L40 170L160 170L160 100L185 92L175 55L158 65L140 50C130 58 115 65 100 65C85 65 70 58 60 50Z" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M75 50Q100 35 125 50" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/><rect x="70" y="105" width="60" height="35" rx="5" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)"/></svg>`,
        lehengas: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M75 25L75 50L70 55C55 80 30 160 25 185L175 185C170 160 145 80 130 55L125 50L125 25" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M75 25C85 22 95 20 100 20C105 20 115 22 125 25" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M30 170L170 170" stroke="rgba(255,255,200,0.2)" stroke-width="2"/><path d="M35 175L165 175" stroke="rgba(255,255,200,0.15)" stroke-width="1.5"/></svg>`,
        skirts: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 30L55 35C45 65 35 130 30 180L170 180C165 130 155 65 145 35L140 30Z" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M60 30L140 30" stroke="rgba(255,255,255,0.3)" stroke-width="2"/></svg>`,
        shorts: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M45 50L42 60L38 120L88 120L95 85L100 78L105 85L112 120L162 120L158 60L155 50Z" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/></svg>`,
        suits: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 35L45 52L28 42L15 82L40 90L38 175L162 175L160 90L185 82L172 42L155 52L135 35L120 48C115 55 108 60 100 60C92 60 85 55 80 48Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M100 60L95 175" stroke="rgba(255,255,255,0.15)" stroke-width="1"/><path d="M100 60L105 175" stroke="rgba(255,255,255,0.15)" stroke-width="1"/><path d="M92 75L100 60L108 75" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)"/></svg>`,
        ethnic: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M70 35L55 50L40 42L28 78L52 85L48 180L152 180L148 85L172 78L160 42L145 50L130 35C120 48 110 55 100 55C90 55 80 48 70 35Z" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M80 55Q100 68 120 55" stroke="rgba(255,255,255,0.2)" stroke-width="1"/><path d="M50 155L150 155" stroke="rgba(255,255,200,0.2)" stroke-width="2"/></svg>`,
        party: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 35L48 52L30 42L18 82L42 90L40 170L160 170L158 90L182 82L170 42L152 52L135 35L118 50C112 58 106 62 100 62C94 62 88 58 82 50Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M100 62L96 170" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><path d="M100 62L104 170" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><circle cx="100" cy="78" r="3" fill="rgba(255,255,255,0.25)"/></svg>`,
        formal: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 35L48 52L30 42L18 82L42 90L40 175L160 175L158 90L182 82L170 42L152 52L135 35L118 50C112 58 106 62 100 62C94 62 88 58 82 50Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><path d="M100 62L96 175" stroke="rgba(255,255,255,0.15)" stroke-width="1"/><path d="M100 62L104 175" stroke="rgba(255,255,255,0.15)" stroke-width="1"/><path d="M92 75L100 62L108 75" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)"/><circle cx="100" cy="90" r="2" fill="rgba(255,255,255,0.25)"/><circle cx="100" cy="110" r="2" fill="rgba(255,255,255,0.25)"/></svg>`,
        casual: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 45L40 60L25 50L15 85L42 92L42 165L158 165L158 92L185 85L175 50L160 60L135 45C125 55 110 62 100 62C90 62 75 55 65 45Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/></svg>`,
        streetwear: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 45L40 60L25 50L15 85L42 92L42 165L158 165L158 92L185 85L175 50L160 60L135 45C125 55 110 62 100 62C90 62 75 55 65 45Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/><rect x="72" y="85" width="56" height="35" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)"/></svg>`,
        activewear: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M65 45L40 60L25 50L15 85L42 92L42 165L158 165L158 92L185 85L175 50L160 60L135 45C125 55 110 62 100 62C90 62 75 55 65 45Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/></svg>`,
    };

    const cat = product?.category || 'men';
    const sub = product?.subcategory || 'shirts';
    const bg = gradients[cat]?.[sub] || gradients.men.shirts;
    const svg = garmentSVGs[sub] || garmentSVGs.shirts;

    const heights = { small: 100, medium: 340, large: 500 };
    const h = heights[size] || heights.medium;

    // If we have an external URL, show it
    if (isExternal) {
        return (
            <div style={{ width: '100%', height: h, position: 'relative', overflow: 'hidden', ...style }}>
                <img src={imageUrl} alt={product?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
            </div>
        );
    }

    // If we have a working local image, show it
    if (isLocal) {
        return (
            <div style={{ width: '100%', height: h, position: 'relative', overflow: 'hidden', ...style }}>
                <img src={imageUrl.startsWith('/') ? `http://127.0.0.1:5000${imageUrl}` : imageUrl} alt={product?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
            </div>
        );
    }

    // Generate a beautiful garment visual
    return (
        <div style={{
            width: '100%', height: h, position: 'relative', overflow: 'hidden',
            background: bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            ...style
        }}>
            {/* Decorative pattern overlay */}
            <div style={{
                position: 'absolute', inset: 0, opacity: 0.04,
                backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)',
                backgroundSize: '30px 30px'
            }} />

            {/* Garment SVG */}
            <div
                dangerouslySetInnerHTML={{ __html: svg }}
                style={{ width: size === 'large' ? '65%' : '70%', height: size === 'large' ? '65%' : '70%', position: 'relative', zIndex: 1 }}
            />

            {/* Brand watermark */}
            <div style={{
                position: 'absolute', bottom: 8, right: 10,
                fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)',
                fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase'
            }}>
                Freaky Tribes
            </div>
        </div>
    );
}
