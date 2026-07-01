'use client';

export default function StarRating({ rating, onRate, size = 'md' }) {
    const sizes = { sm: '1rem', md: '1.5rem', lg: '2rem' };
    const stars = [1, 2, 3, 4, 5];

    return (
        <div style={{ display: 'flex', gap: '4px' }}>
            {stars.map((star) => (
                <span
                    key={star}
                    onClick={() => onRate && onRate(star)}
                    style={{
                        cursor: onRate ? 'pointer' : 'default',
                        color: star <= rating ? 'var(--gold)' : 'var(--text-muted)',
                        fontSize: sizes[size],
                        transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => onRate && (e.target.style.transform = 'scale(1.2)')}
                    onMouseLeave={(e) => onRate && (e.target.style.transform = 'scale(1)')}
                >
                    ★
                </span>
            ))}
        </div>
    );
}
