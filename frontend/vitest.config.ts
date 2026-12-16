import { defineConfig } from 'vitest/config'

// Unit tests for the parts that decide money, language and trust. They run in jsdom so the in-browser
// demo API (sessionStorage, WebCrypto) behaves as it does on the site.
export default defineConfig({ test: { environment: 'jsdom', include: ['src/**/*.test.ts'] } })
