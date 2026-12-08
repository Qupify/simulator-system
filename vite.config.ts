import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [
    react(),
    cloudflare({
      viteEnvironment: { name: "worker" },
      // Workers AI has no local simulator, so the default remote session asks for a
      // Cloudflare login. Keep `npm run dev` usable offline; the call falls back to
      // the practice script. Set WRANGLER_REMOTE=1 after `wrangler login` to use the model.
      remoteBindings: process.env.WRANGLER_REMOTE === "1",
    }),
  ],
  environments: {
    worker: { build: { sourcemap: true } },
  },
});
