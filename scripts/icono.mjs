// node scripts/icono.mjs → plugins/diseno-con-ia/.claude-plugin/icon.png (512 × 512)
import { chromium } from 'playwright'

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#f6f3ee"/>
  <g stroke="#1c1b19" stroke-width="10" fill="none" stroke-linecap="round">
    <path d="M96 352 L192 176 L320 240 L416 128"/>
    <path d="M192 176 L320 112"/><path d="M192 176 L256 384 L320 240"/><path d="M320 240 L416 336"/>
  </g>
  <g fill="#f6f3ee" stroke="#1c1b19" stroke-width="10">
    <circle cx="96" cy="352" r="26"/><circle cx="320" cy="112" r="26"/><circle cx="416" cy="336" r="26"/>
  </g>
  <g fill="#c4421a"><circle cx="192" cy="176" r="32"/><circle cx="320" cy="240" r="32"/><circle cx="256" cy="384" r="32"/><circle cx="416" cy="128" r="32"/></g>
</svg>`

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } })
  await page.setContent(`<body style="margin:0">${svg}</body>`)
  await page.screenshot({ path: 'plugins/diseno-con-ia/.claude-plugin/icon.png' })
  console.log('✓ plugins/diseno-con-ia/.claude-plugin/icon.png')
} finally {
  await browser.close()
}
