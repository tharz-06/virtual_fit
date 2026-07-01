const https = require('https');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'images', 'products');
fs.mkdirSync(dir, { recursive: true });

const images = {
    // MEN
    'men-shirt-1.jpg': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&q=80',
    'men-tee-1.jpg': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
    'men-jeans-1.jpg': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80',
    'men-jacket-1.jpg': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80',
    'men-trousers-1.jpg': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&q=80',
    'men-ethnic-1.jpg': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&q=80',
    'men-hoodie-1.jpg': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80',
    'men-blazer-1.jpg': 'https://images.unsplash.com/photo-1507679799987-c73b7651e199?w=500&q=80',
    // WOMEN
    'women-saree-1.jpg': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&q=80',
    'women-kurti-1.jpg': 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500&q=80',
    'women-dress-1.jpg': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80',
    'women-top-1.jpg': 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=80',
    'women-jeans-1.jpg': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&q=80',
    'women-lehenga-1.jpg': 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d44?w=500&q=80',
    'women-jacket-1.jpg': 'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&q=80',
    'women-skirt-1.jpg': 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80',
    // KIDS
    'kids-tee-1.jpg': 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=500&q=80',
    'kids-dress-1.jpg': 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&q=80',
    'kids-jeans-1.jpg': 'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=500&q=80',
    'kids-ethnic-1.jpg': 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=500&q=80',
    'kids-hoodie-1.jpg': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&q=80',
    'kids-suit-1.jpg': 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=500&q=80',
};

let done = 0;
const total = Object.keys(images).length;

function download(filename, url) {
    return new Promise((resolve) => {
        const filePath = path.join(dir, filename);
        if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
            console.log(`✓ Already exists: ${filename}`);
            done++;
            resolve();
            return;
        }

        const request = (u) => {
            https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
                if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    request(res.headers.location);
                    return;
                }
                if (res.statusCode !== 200) {
                    console.log(`✗ Failed ${filename}: HTTP ${res.statusCode}`);
                    resolve();
                    return;
                }
                const file = fs.createWriteStream(filePath);
                res.pipe(file);
                file.on('finish', () => {
                    file.close();
                    done++;
                    console.log(`✓ Downloaded ${filename} (${done}/${total})`);
                    resolve();
                });
            }).on('error', (e) => {
                console.log(`✗ Error ${filename}: ${e.message}`);
                resolve();
            });
        };
        request(url);
    });
}

async function main() {
    console.log(`Downloading ${total} product images...\n`);

    // Download 3 at a time to avoid overwhelming
    const entries = Object.entries(images);
    for (let i = 0; i < entries.length; i += 3) {
        const batch = entries.slice(i, i + 3);
        await Promise.all(batch.map(([f, u]) => download(f, u)));
    }

    console.log(`\n✅ Done! ${done}/${total} images downloaded to ${dir}`);
}

main();
