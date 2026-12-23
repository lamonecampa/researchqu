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
      includeAssets: ["srh-icon.svg"],
      manifest: {
        name: "Social Research Hub — Threads Reader",
        short_name: "SRH Reader",
        description: "Baca dan simpan referensi postingan publik Threads.",
        theme_color: "#101827",
        background_color: "#f5f7fb",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/srh-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }
        ]
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,svg,png,ico}"]
      }
    })
  ],
  server: { host: "0.0.0.0" }
});
