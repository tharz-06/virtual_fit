import { Client, handle_file } from "@gradio/client";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function run() {
  try {
    const hfToken = process.env.HF_TOKEN ? process.env.HF_TOKEN.trim() : '';
    console.log(`Connecting with token...`);
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: hfToken });
    console.log("Connected.");
    
    // Use a real image from uploads
    const imgPath = path.join(__dirname, 'uploads', 'anarkali_kurti.png');
    const imgBuffer = fs.readFileSync(imgPath);
    
    console.log("Sending prediction with real image...");
    const result = await app.predict('/tryon', [
        { 
          background: handle_file(imgBuffer), 
          layers: [], 
          composite: null 
        },
        handle_file(imgBuffer), 
        "Tops",
        true, // auto-mask
        false, // auto-crop
        20,   // denoise_steps
        42    // seed
    ]);
    
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("Full Error Object:", err);
  }
}

run();
