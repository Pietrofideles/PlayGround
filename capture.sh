#!/usr/bin/env bash
set -euo pipefail

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR for screenshot evidence.}"
run() { /usr/bin/time -p "$@"; }
run mkdir -p "$CAPTURE_DIR"
run node --input-type=module <<'NODE'
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const config = await import('node:fs').then(({ readFileSync }) =>
  JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8')))
if (process.platform === 'linux') {
  const { readFileSync } = await import('node:fs')
  process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
}
mkdirSync(output, { recursive: true })
const transient = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })
let browser
let exitCode = 0
try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(error => { throw transient(error) })
  for (const [name, width, height, isMobile] of [
    ['desktop', 1440, 900, false],
    ['mobile', 390, 844, true]
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile, hasTouch: isMobile }).catch(error => { throw transient(error) })
    const page = await context.newPage().catch(error => { throw transient(error) })
    page.setDefaultTimeout(30000)
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error.message))
    let response
    try {
      response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
    } catch (error) {
      await context.close().catch(() => {})
      const message = String(error?.message || error)
      if (error?.name === 'TimeoutError' || /net::ERR_|browser.*closed|target.*closed|navigation.*failed/i.test(message)) throw transient(error)
      throw error
    }
    if (!response) {
      await context.close().catch(() => {})
      throw transient(new Error(`No document response from ${url}`))
    }
    if (!response.ok()) {
      await context.close().catch(() => {})
      const status = response.status()
      throw Object.assign(new Error(`Preview returned HTTP ${status}: ${url}`), {
        exitCode: status === 408 || status === 429 || status >= 500 ? 75 : 1
      })
    }
    try {
      await page.locator(process.env.CAPTURE_READY_SELECTOR || 'body').waitFor({ state: 'visible', timeout: 30000 })
      await page.waitForFunction(() => document.readyState === 'complete' && document.fonts.status === 'loaded', { timeout: 30000 })
      await page.waitForTimeout(1200)
      const rendered = await page.evaluate(() => {
        const body = document.body
        if (!body) return false
        if (body.innerText.trim().length > 0) return true
        return [...body.querySelectorAll('canvas, svg, img, video')].some(element => {
          const box = element.getBoundingClientRect()
          return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden'
        })
      })
      if (!rendered) throw new Error(`Rendered page is empty at ${url}`)
      if (pageErrors.length) throw new Error(`Page rendering error: ${pageErrors.join('; ')}`)
    } catch (error) {
      await context.close().catch(() => {})
      throw error
    }
    try {
      await page.screenshot({ path: join(output, `final-${name}.png`), fullPage: false, timeout: 30000 })
    } catch (error) {
      await context.close().catch(() => {})
      if (error?.name === 'TimeoutError' || !browser.isConnected()) throw transient(error)
      throw error
    }
    console.log(`Saved ${join(output, `final-${name}.png`)} (${width}x${height})`)
    await context.close()
  }
} catch (error) {
  console.error(error)
  exitCode = error?.exitCode || 1
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) { console.error(error); exitCode ||= 75 }
  }
}
process.exitCode = exitCode
NODE
