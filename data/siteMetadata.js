// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getSiteConfig } = require('../lib/siteConfig')

const site = getSiteConfig()
const basePath = site.basePath

// 评论默认关闭：只有在 NEXT_PUBLIC_COMMENTS_ENABLED=true 且 Giscus 四项配置齐全时才启用。
const giscusRepo = process.env.NEXT_PUBLIC_GISCUS_REPO || ''
const giscusRepositoryId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || ''
const giscusCategory = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || ''
const giscusCategoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || ''
const commentsEnabled =
  process.env.NEXT_PUBLIC_COMMENTS_ENABLED === 'true' &&
  Boolean(giscusRepo && giscusRepositoryId && giscusCategory && giscusCategoryId)

// Newsletter 默认关闭：静态站点不提供 /api/newsletter，需自行配置第三方外部表单接口。
const newsletterEndpoint = process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT || ''
const newsletterEnabled =
  process.env.NEXT_PUBLIC_NEWSLETTER_ENABLED === 'true' && Boolean(newsletterEndpoint)

/**
 * @type {Omit<import("pliny/config").PlinyConfig, 'newsletter'> & {
 *   siteOrigin: string
 *   basePath: string
 *   newsletter: { enabled: boolean; endpoint: string }
 * }}
 */
const siteMetadata = {
  title: '我的技术博客',
  author: '你的昵称',
  headerTitle: '我的技术博客',
  description: '记录工程实践、阅读与思考的个人技术博客。',
  language: 'zh-CN',
  theme: 'system', // system / dark / light，默认跟随系统
  // 站点公开地址（含子路径），由 NEXT_PUBLIC_SITE_URL / NEXT_PUBLIC_BASE_PATH 自动推导
  siteUrl: site.siteUrl,
  siteOrigin: site.siteOrigin,
  basePath,
  siteRepo:
    process.env.NEXT_PUBLIC_SITE_REPO || 'https://github.com/CeresBebop/tailwind-nextjs-blog',
  siteLogo: `${basePath}/static/images/logo.png`,
  // 注意：Next.js metadata 会自动为站内图片补上 basePath，因此这里不要预先拼接。
  // 需要绝对地址的地方（JSON-LD、RSS、手动拼装的 og:image）用 siteOrigin + basePath 生成。
  socialBanner: '/static/images/twitter-card.png',
  email: 'you@example.com',
  github: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/CeresBebop',
  // 其余社交链接留空即可，页脚会自动隐藏未配置的图标
  // x: 'https://x.com/yourname',
  // linkedin: 'https://www.linkedin.com/in/yourname',
  // bluesky: 'https://bsky.app/profile/yourname',
  locale: 'zh-CN',
  stickyNav: true,
  // 可选统计服务：未填写 Umami Website ID 时不输出任何统计脚本。
  analytics: process.env.NEXT_PUBLIC_UMAMI_ID
    ? {
        umamiAnalytics: {
          umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_ID,
        },
      }
    : {},
  newsletter: {
    enabled: newsletterEnabled,
    endpoint: newsletterEndpoint,
  },
  comments: commentsEnabled
    ? {
        provider: 'giscus',
        giscusConfig: {
          repo: giscusRepo,
          repositoryId: giscusRepositoryId,
          category: giscusCategory,
          categoryId: giscusCategoryId,
          mapping: 'pathname', // pathname / url / title
          reactions: '1',
          metadata: '0',
          theme: 'light',
          darkTheme: 'transparent_dark',
          themeURL: '',
          lang: 'zh-CN',
        },
      }
    : undefined,
  search: {
    // 构建期本地索引：contentlayer onSuccess 写入 public/search.json，纯客户端 kbar 读取
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: `${basePath}/search.json`,
    },
  },
}

module.exports = siteMetadata
