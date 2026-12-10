import { writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const RED = '#9a1449'
const BG = '#f6f3ec'
const OUT = new URL('../public/', import.meta.url)

const mark = `
    <rect x="140" y="0" width="40" height="110"/>
    <path d="M228 0H320V92H280V40H228Z"/>
    <rect x="210" y="141" width="110" height="40"/>
    <rect x="-55" y="-20" width="110" height="40" transform="translate(234 235) rotate(45)"/>
    <rect x="140" y="212" width="40" height="110"/>
    <rect x="-55" y="-20" width="110" height="40" transform="translate(86 235) rotate(-45)"/>
    <rect x="0" y="141" width="110" height="40"/>
    <rect x="-55" y="-20" width="110" height="40" transform="translate(86 87) rotate(45)"/>`

const icon = (ratio, background) => {
  const size = 512
  const scale = (size * ratio) / 322
  const x = (size - 320 * scale) / 2
  const y = (size - 322 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  ${background ? `<rect width="${size}" height="${size}" fill="${background}"/>` : ''}
  <g fill="${RED}" transform="translate(${x} ${y}) scale(${scale})">${mark}
  </g>
</svg>
`
}

const favicon = icon(0.94)
const app = icon(0.74, BG)
const maskable = icon(0.56, BG)

const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer()

const ico = (image, size) => {
  const header = Buffer.alloc(22)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  header.writeUInt8(size, 6)
  header.writeUInt8(size, 7)
  header.writeUInt16LE(1, 10)
  header.writeUInt16LE(32, 12)
  header.writeUInt32LE(image.length, 14)
  header.writeUInt32LE(22, 18)
  return Buffer.concat([header, image])
}

await mkdir(OUT, { recursive: true })
await writeFile(new URL('favicon.svg', OUT), favicon)
await writeFile(new URL('favicon.ico', OUT), ico(await png(favicon, 48), 48))
await writeFile(new URL('pwa-64x64.png', OUT), await png(app, 64))
await writeFile(new URL('pwa-192x192.png', OUT), await png(app, 192))
await writeFile(new URL('pwa-512x512.png', OUT), await png(app, 512))
await writeFile(new URL('apple-touch-icon-180x180.png', OUT), await png(app, 180))
await writeFile(new URL('maskable-icon-512x512.png', OUT), await png(maskable, 512))
