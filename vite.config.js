import { defineConfig } from "vite";

export default defineConfig({
    /* Относительные пути к ассетам: сайт работает и на ivanka58.github.io/aqua-landing/,
       и на кастомном домене aquadeliv-doneck.shop без пересборки. */
    base: "./",
    build: {
        target: "es2020",
        outDir: "dist",
        assetsInlineLimit: 4096,
        chunkSizeWarningLimit: 900,
    },
    server: {
        host: true,
        port: 5173,
    },
    preview: {
        host: true,
        port: 4173,
    },
});
