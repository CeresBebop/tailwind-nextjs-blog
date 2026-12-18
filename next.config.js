const fs = require('fs')
const path = require('path')
const { withContentlayer } = require('next-contentlayer2')
const { getSiteConfig } = require('./lib/siteConfig')

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// 自定义域名：如果 public/CNAME 存在且未显式提供 SITE_URL，则自动使用 CNAME 作为站点地址。
// 这会让 getSiteConfig 识别为自定义域名，basePath 自动为空字符串（根路径）。
let cname = ''
try {
  cname = fs.readFileSync(path.join(__dirname, 'public', 'CNAME'), 'utf8').trim()
} catch {
  // 没有 CNAME 文件时忽略
}
if (cname && !process.env.NEXT_PUBLIC_SITE_URL && !process.env.SITE_URL) {
  process.env.NEXT_PUBLIC_SITE_URL = `https://${cname}`
}

const siteConfig = getSiteConfig(process.env)
const basePath = siteConfig.basePath

// 让同一进程中的 Contentlayer / 构建脚本读取到一致的解析结果。
process.env.NEXT_PUBLIC_BASE_PATH = basePath
process.env.NEXT_PUBLIC_SITE_URL = siteConfig.siteUrl

/**
 * GitHub Pages 纯静态导出配置。
 *
 * 说明：output: 'export' 不支持 headers() / redirects() / rewrites()。
 * 安全响应头请在外部 CDN（Cloudflare 等）配置，或在 app/layout.tsx 的 metadata 中
 * 设置可用的 <meta>（例如 referrer）。详见 README。
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: siteConfig.siteUrl,
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    })
    return config
  },
}

module.exports = () => {
  const plugins = [withContentlayer, withBundleAnalyzer]
  return plugins.reduce((acc, plugin) => plugin(acc), nextConfig)
}
