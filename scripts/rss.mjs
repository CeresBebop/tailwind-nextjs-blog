import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { slug } from 'github-slugger'
import { escape } from 'pliny/utils/htmlEscaper.js'
import siteMetadata from '../data/siteMetadata.js'
import tagData from '../app/tag-data.json' with { type: 'json' }
import { allBlogs } from '../.contentlayer/generated/index.mjs'
import { sortPosts } from 'pliny/utils/contentlayer.js'
import { getSiteConfig } from '../lib/siteConfig.js'

const outputFolder = 'out'

// 独立运行 postbuild 时，process.env 可能不包含 next.config.js 的解析结果；
// 这里按相同规则再计算一次，并兼容 public/CNAME 自定义域名。
const env = { ...process.env }
const cnamePath = path.join(process.cwd(), 'public', 'CNAME')
if (existsSync(cnamePath)) {
  const cname = readFileSync(cnamePath, 'utf8').trim()
  if (cname && !env.NEXT_PUBLIC_SITE_URL && !env.SITE_URL) {
    env.NEXT_PUBLIC_SITE_URL = `https://${cname}`
  }
}
const siteConfig = getSiteConfig(env)
const config = { ...siteMetadata, ...siteConfig }

const generateRssItem = (config, post) => {
  const url = `${config.siteUrl}/${post.path}/`
  return `
  <item>
    <guid isPermaLink="true">${url}</guid>
    <title>${escape(post.title)}</title>
    <link>${url}</link>
    ${post.summary && `<description>${escape(post.summary)}</description>`}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${config.email} (${config.author})</author>
    ${post.tags && post.tags.map((t) => `<category>${escape(t)}</category>`).join('')}
  </item>
`
}

const generateRss = (config, posts, page = 'feed.xml') => `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(config.title)}</title>
      <link>${config.siteUrl}/blog/</link>
      <description>${escape(config.description)}</description>
      <language>${config.language}</language>
      <managingEditor>${config.email} (${config.author})</managingEditor>
      <webMaster>${config.email} (${config.author})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      <atom:link href="${config.siteUrl}/${page}" rel="self" type="application/rss+xml"/>
      ${posts.map((post) => generateRssItem(config, post)).join('')}
    </channel>
  </rss>
`

async function generateRSS(config, allBlogs, page = 'feed.xml') {
  const publishPosts = allBlogs.filter((post) => post.draft !== true)
  if (publishPosts.length === 0) return

  // 主订阅源
  writeFileSync(path.join(outputFolder, page), generateRss(config, sortPosts(publishPosts)))

  // 每个标签独立的订阅源
  for (const tag of Object.keys(tagData)) {
    const filteredPosts = publishPosts.filter((post) =>
      post.tags?.map((t) => slug(t)).includes(tag)
    )
    if (filteredPosts.length === 0) continue
    const rss = generateRss(
      config,
      sortPosts(filteredPosts),
      `tags/${encodeURIComponent(tag)}/feed.xml`
    )
    const rssPath = path.join(outputFolder, 'tags', tag)
    mkdirSync(rssPath, { recursive: true })
    writeFileSync(path.join(rssPath, 'feed.xml'), rss)
  }
}

const rss = async () => {
  await generateRSS(config, allBlogs)
  console.log(`RSS feed generated... (${config.siteUrl})`)
}
export default rss
