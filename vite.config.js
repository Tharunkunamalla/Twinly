import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  server: {
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/*.sqlite*"],
    },
  },
  plugins: [tailwind()],
});
