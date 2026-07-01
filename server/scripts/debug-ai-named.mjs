import { Client, handle_file } from "@gradio/client";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function run() {
  try {
    const hfToken = process.env.HF_TOKEN ? process.env.HF_TOKEN.trim() : '';
    console.log(`Connecting with token...`);
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: hfToken });
    console.log("Connected.");
    
    // Simple 1x1 black PNG
    const dummyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QAANTAFEALnoLAAAAAElFTkSuQmCC', 'base64');
    
    console.log("Sending prediction with named parameters...");
    const result = await app.predict('/tryon', {
        dict: { 
          background: handle_file(dummyPng), 
          layers: [], 
          composite: null 
        },
        garm_img: handle_file(dummyPng), 
        garment_des: "A t-shirt",
        is_checked: true, 
        is_checked_crop: true, 
        denoise_steps: 20, 
        seed: 42
    });
    
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("Full Error Object:", err);
  }
}

run();
