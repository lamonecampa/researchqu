import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [],
      manifest: {
        name: "Social Research Hub",
        short_name: "SRH",
        description: "Multi-platform research intelligence workspace",
        theme_color: "#101827",
        background_color: "#f5f7fb",
        display: "standalone",
        start_url: "/",
        icons: []
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,svg,png,ico}"]
      }
    })
  ],
  server: { host: "0.0.0.0" }
});
