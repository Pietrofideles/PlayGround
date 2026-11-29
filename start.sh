#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
STATIC_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="/home/runner/work/_temp/omgithub-web/deployment-output.json"

run() { /usr/bin/time -p "$@"; }

if [[ -f package.json ]]; then
  if [[ -f package-lock.json || -f npm-shrinkwrap.json ]]; then
    run npm ci --no-audit --no-fund
  else
    run npm install --no-audit --no-fund
  fi
  HAS_BUILD="$(run node -e "const p=require('./package.json'); process.stdout.write(p.scripts?.build ? 'yes' : 'no')")"
  if [[ "$HAS_BUILD" == yes ]]; then
    run npm run build
  elif [[ ! -f "$STATIC_DIR/index.html" && -f index.html ]]; then
    run node --input-type=module - "$PROJECT_DIR" "$STATIC_DIR" <<'NODE'
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
const [source, destination] = process.argv.slice(2)
await rm(destination, { recursive: true, force: true })
await mkdir(destination, { recursive: true })
for (const name of await readdir(source)) {
  if (/^\.(?:git|omgithub|agents|github)/.test(name) || name === 'node_modules' || name === 'dist') continue
  const ext = name.includes('.') ? name.split('.').pop() : ''
  if (['html','css','js','json','svg','png','jpg','jpeg','webp','ico','wasm','glb','woff2'].includes(ext) || ext === 'mjs') await copyFile(join(source, name), join(destination, name))
}
NODE
  fi
elif [[ -f index.html ]]; then
  run node --input-type=module - "$PROJECT_DIR" "$STATIC_DIR" <<'NODE'
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
const [source, destination] = process.argv.slice(2)
await rm(destination, { recursive: true, force: true })
await mkdir(destination, { recursive: true })
for (const name of await readdir(source)) {
  if (/^\.(?:git|omgithub|agents|github)/.test(name) || name === 'node_modules' || name === 'dist') continue
  const ext = name.includes('.') ? name.split('.').pop() : ''
  if (['html','css','js','json','svg','png','jpg','jpeg','webp','ico','wasm','glb','woff2'].includes(ext) || ext === 'mjs') {
    await copyFile(join(source, name), join(destination, name))
  }
}
NODE
fi

[[ -f "$STATIC_DIR/index.html" ]] || { echo "No built static index.html found under $STATIC_DIR." >&2; exit 1; }
[[ "$PORT" =~ ^[0-9]+$ ]] || { echo 'PORT must be numeric.' >&2; exit 1; }
run mkdir -p /home/runner/work/_temp/omgithub-web
run node - "$PROJECT_DIR" "$STATIC_DIR" "$DEPLOYMENT_FILE" "$PORT" <<'NODE'
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const [project, directory, metadata, port] = process.argv.slice(2)
fs.writeFileSync(metadata, JSON.stringify({ project, directory: path.resolve(directory) }))
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary', '.mp4': 'video/mp4', '.woff2': 'font/woff2'
}
const root = path.resolve(directory)
const server = http.createServer((req, res) => {
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname) }
  catch { res.writeHead(400).end('Bad request'); return }
  let file = path.resolve(root, `.${pathname}`)
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end('Forbidden'); return }
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  } catch {}
  if (!fs.existsSync(file) && !path.extname(pathname)) file = path.join(root, 'index.html')
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end('Not found'); return }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
  fs.createReadStream(file).pipe(res)
})
server.listen(Number(port), '0.0.0.0', () => console.log(`Serving ${root} on port ${port}`))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)))
NODE
