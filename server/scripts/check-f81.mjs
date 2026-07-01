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
    console.log("Connecting to f81ddab9b/IDM-VTON...");
    const app = await Client.connect("f81ddab9b/IDM-VTON", { hf_token: hfToken });
    console.log("f81ddab9b Connected.");
  } catch (err) {
    console.error("f81ddab9b Error:", err);
  }
}

run();
