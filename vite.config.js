import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    dedupe: ["react", "react-dom", "redux", "html2canvas"],
  },
  build: {
    chunkSizeWarningLimit: 1000, // in KB
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            // Split vendor packages by name (e.g., react, lodash, etc.)
            return id.toString().split("node_modules/")[1].split("/")[0];
          }
        },
      },
    },
  },
});
