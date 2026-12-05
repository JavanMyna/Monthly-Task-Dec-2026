import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
const origin = process.env.PUBLIC_SITE_URL;
if (
  origin &&
  (!/^https:\/\/[^/]+\/?$/.test(origin) ||
    new URL(origin).origin !== origin.replace(/\/$/, ""))
)
  throw new Error("PUBLIC_SITE_URL must be an HTTPS origin");
export default defineConfig({
  output: "static",
  ...(origin ? { site: origin } : {}),
  vite: { plugins: [tailwindcss()] },
});
