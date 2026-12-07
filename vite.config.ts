import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Relative paths: the app works both at https://frenchlion.app/ and at https://<user>.github.io/language-app/
const APP_VERSION = new Date().toISOString();

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  base: "./",
  plugins: [
    {
      name: "version-file",
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ v: APP_VERSION }) });
      },
    },
    react(),
    VitePWA({
      injectRegister: "script-defer", // don’t block the first paint
      registerType: "autoUpdate",
      includeAssets: ["icon.svg", "app-icon.svg", "favicon-32.png"],
      manifest: {
        name: "French Lion",
        short_name: "French Lion",
        description: "Learn French by reading, translating and retelling real texts out loud.",
        theme_color: "#A4161A",
        background_color: "#F8F5F2",
        display: "standalone",
        start_url: "./",
        scope: "./",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Open content pages are plain HTML for search engines: never answer them with the app shell.
        globIgnores: ["**/pos/**", "**/en-fr/**", "**/ipa/**", "**/gloss/**"],
        // Only the app itself (the site root) is answered from the offline copy. Every other page
        // (grammar, classics, homework help and any page added later) always comes from the server.
        navigateFallbackAllowlist: [/^\/(index\.html)?$/],
        runtimeCaching: [{ urlPattern: /\/(ipa|gloss|en-fr|pos)\/[a-z_]{2}\.json$/, handler: "StaleWhileRevalidate", options: { cacheName: "dictionaries", expiration: { maxEntries: 800 } } }],
      },
    }),
  ],
});
