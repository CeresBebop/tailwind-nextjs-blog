import { existsSync, writeFileSync } from 'fs'
import { mkdir, readdir, rename, rm } from 'fs/promises'
import path from 'path'
import rss from './rss.mjs'

const REQUIRED_OUTPUTS = [
  'index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'feed.xml',
  'search.json',
  '_next',
  '.nojekyll',
]

async function mergeDirectory(from, to) {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name)
    const target = path.join(to, entry.name)
    if (entry.isDirectory()) {
      await mergeDirectory(source, target)
    } else {
      await rm(target, { force: true })
      await rename(source, target)
    }
  }
  await rm(from, { recursive: true, force: true })
}

/**
 * Next.js 静态导出会把非 ASCII 动态参数（例如中文标签）写成
 * `out/tags/%E5%86%99%E4%BD%9C/` 这样的字面目录，而导出的链接是
 * `/tags/写作/`。GitHub Pages 会先解码 URL 再查找文件，因此这里把
 * 百分号编码目录合并回解码后的目录，保证中文标签页可以直接访问。
 */
async function decodeExportedDirectories(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const fullPath = path.join(directory, entry.name)
    await decodeExportedDirectories(fullPath)
    if (!entry.name.includes('%')) continue
    let decoded
    try {
      decoded = decodeURIComponent(entry.name)
    } catch {
      continue
    }
    if (decoded !== entry.name) {
      await mergeDirectory(fullPath, path.join(directory, decoded))
    }
  }
}

async function postbuild() {
  // 必须先处理目录，再生成 RSS：rss() 会直接把标签 feed 写入解码后的目录。
  if (existsSync('out/tags')) {
    await decodeExportedDirectories('out/tags')
  }
  await rss()

  // Next.js 通常会复制 public/.nojekyll，这里做一次兜底，防止 GitHub Pages 忽略 _next/
  if (!existsSync('out/.nojekyll')) {
    writeFileSync('out/.nojekyll', '')
  }

  const missing = REQUIRED_OUTPUTS.filter((file) => !existsSync(`out/${file}`))
  if (missing.length > 0) {
    console.error(`Static export is missing required files: ${missing.join(', ')}`)
    process.exit(1)
  }
  console.log(`Static export verified: ${REQUIRED_OUTPUTS.join(', ')}`)
}

postbuild().catch((error) => {
  console.error(error)
  process.exit(1)
})
