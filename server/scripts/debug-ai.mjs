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
    
    // Simple 1x1 black PNG
    const dummyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QAANTAFEALnoLAAAAAElFTkSuQmCC', 'base64');
    
    console.log("Sending prediction...");
    const result = await app.predict('/tryon', [
        { 
          background: handle_file(dummyPng), 
          layers: [], 
          composite: null 
        },
        handle_file(dummyPng), 
        "A t-shirt",
        true, // auto-mask
        true, // auto-crop
        20,   // denoise_steps
        42    // seed
    ]);
    
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("Full Error Object:", err);
  }
}

run();
