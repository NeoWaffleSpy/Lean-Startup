import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: { background: '#f6f3ec' } },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: { background: '#f6f3ec' } },
  },
  images: ['public/pwa-icon.svg'],
})
