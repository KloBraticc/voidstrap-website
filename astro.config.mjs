import { defineConfig, fontProviders } from "astro/config";

const font = (name, cssVariable, file, weight, fallbacks, options = {}) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks,
  options: { variants: [{ src: [`./src/assets/fonts/${file}.woff2`], weight, style: "normal", ...options }] }
});

const analytics = "https://static.cloudflareinsights.com";
const turnstile = "https://challenges.cloudflare.com";

export default defineConfig({
  site: "https://voidstrapp.pages.dev",
  trailingSlash: "never",
  image: { remotePatterns: [{ protocol: "https", hostname: "raw.githubusercontent.com", pathname: "/KloBraticc/**" }] },
  markdown: { syntaxHighlight: false },
  devToolbar: { enabled: false },
  build: { format: "file", assets: "app", inlineStylesheets: "always" },
  vite: { build: { assetsInlineLimit: (file) => !/\.(svg|webp|avif|png|woff2)$/.test(file) } },
  fonts: [
    font("Inter", "--sans", "inter", "300 700", ["system-ui", "sans-serif"]),
    font("Archivo", "--display", "archivo", "700 800", ["system-ui", "sans-serif"], { stretch: "88% 100%" }),
    font("Geist Mono", "--mono", "geist-mono", "400 500", ["ui-monospace", "monospace"]),
    font("Instrument Serif", "--serif", "instrument-serif-italic", 400, ["Georgia", "serif"], { style: "italic" })
  ],
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' https://*.rbxcdn.com https://raw.githubusercontent.com",
        "media-src 'self'",
        "font-src 'self'",
        `frame-src ${turnstile}`,
        "connect-src 'self' https://cloudflareinsights.com https://api.github.com https://raw.githubusercontent.com",
        "upgrade-insecure-requests"
      ],
      scriptDirective: { resources: ["'self'", analytics, turnstile] }
    }
  }
});
