/**
 * 站点地址与部署路径解析（纯函数，无 Node 依赖，可在服务端 / 客户端 / 构建脚本中复用）。
 *
 * 优先级：
 * 1. NEXT_PUBLIC_BASE_PATH / BASE_PATH 显式指定（值为 "/" 表示根路径）。
 * 2. NEXT_PUBLIC_SITE_URL / SITE_URL 中自带的路径（例如 https://user.github.io/my-blog）。
 * 3. GitHub Actions 中根据 GITHUB_REPOSITORY 推导：
 *    - 未显式配置站点地址时，用仓库 owner 推导 https://<owner>.github.io；
 *    - 仓库名为 <owner>.github.io（用户主页仓库）时为根路径；
 *    - 其他仓库为 /<repo> 子路径；
 *    - 自定义域名（SITE_URL 非 *.github.io）时为根路径。
 */
const DEFAULT_SITE_URL = 'https://YOUR_USERNAME.github.io'

function normalizeBasePath(value) {
  if (!value) return ''
  let pathname = String(value).trim()
  if (!pathname || pathname === '/') return ''
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname
    } catch {
      return ''
    }
  }
  pathname = pathname.replace(/\/+$/, '')
  if (!pathname) return ''
  return pathname.startsWith('/') ? pathname : `/${pathname}`
}

function getSiteConfig(env = process.env) {
  const repoParts = (env.GITHUB_REPOSITORY || '').split('/')
  const repoOwner = repoParts[0] || ''
  const fallbackSiteUrl = repoOwner
    ? `https://${repoOwner.toLowerCase()}.github.io`
    : DEFAULT_SITE_URL
  const rawSiteUrl = (env.NEXT_PUBLIC_SITE_URL || env.SITE_URL || fallbackSiteUrl).trim()
  let url
  try {
    url = new URL(rawSiteUrl)
  } catch {
    url = new URL(DEFAULT_SITE_URL)
  }

  const explicitBase = env.NEXT_PUBLIC_BASE_PATH || env.BASE_PATH
  let basePath = ''

  if (explicitBase) {
    basePath = normalizeBasePath(explicitBase)
  } else {
    const urlBase = normalizeBasePath(url.pathname)
    if (urlBase) {
      basePath = urlBase
    } else if (env.GITHUB_REPOSITORY && url.hostname.endsWith('.github.io')) {
      const [owner, repo] = repoParts
      if (repo && owner && repo.toLowerCase() !== `${owner.toLowerCase()}.github.io`) {
        basePath = `/${repo}`
      }
    }
  }

  const siteOrigin = url.origin
  const siteUrl = `${siteOrigin}${basePath}`.replace(/\/+$/, '')
  return { basePath, siteOrigin, siteUrl }
}

module.exports = { DEFAULT_SITE_URL, normalizeBasePath, getSiteConfig }
