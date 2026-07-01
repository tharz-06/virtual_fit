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
    console.log("Connecting to Kwai-Kolors...");
    const app = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On", { hf_token: hfToken });
    const api = await app.view_api();
    fs.writeFileSync('kwai-api.json', JSON.stringify(api, null, 2));
    console.log("Kwai API info written.");
  } catch (err) {
    console.error("Kwai Error:", err);
  }
}

run();
