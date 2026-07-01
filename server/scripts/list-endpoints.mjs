import { Client } from "@gradio/client";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function run() {
  try {
    const hfToken = process.env.HF_TOKEN ? process.env.HF_TOKEN.trim() : '';
    const app = await Client.connect("yisol/IDM-VTON", { hf_token: hfToken });
    const api = await app.view_api();
    fs.writeFileSync('all-endpoints.json', JSON.stringify(api.named_endpoints, null, 2));
    console.log("Endpoints written.");
  } catch (err) {
    console.error(err);
  }
}

run();
