import fs from 'fs';
import { Client } from "@gradio/client";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function run() {
  try {
    const hfToken = process.env.HF_TOKEN ? process.env.HF_TOKEN.trim() : '';
    console.log(`Connecting with token: ${hfToken ? hfToken.substring(0, 5) + '...' : 'NONE'}`);
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: hfToken });
    console.log("Connected successfully!");
    const api = await app.view_api();
    fs.writeFileSync('output.json', JSON.stringify(api.named_endpoints['/tryon']?.parameters || {}, null, 2));
    console.log("API info written to output.json");
  } catch (err) {
    console.error("Error during connection:", err);
  }
}

run();

