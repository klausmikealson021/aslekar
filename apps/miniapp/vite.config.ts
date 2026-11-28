
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [react()],

  // Shared assets directory at the repository root
  publicDir: resolve(__dirname, "../../assets/videos/prem & star pup up"),

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
});
