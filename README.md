# 我的技术博客

基于 [timlrx/tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) 改造的个人技术博客，面向 **GitHub Pages 纯静态导出**：

- Next.js 15 App Router + `output: 'export'`，`out/` 目录可直接部署
- 自动适配根路径（`*.github.io` 用户主页仓库 / 自定义域名）与子路径（项目仓库 `/<repo>`）
- 中文简体（`zh-CN`）、默认跟随系统的深浅色切换、阅读优先的中文排版
- 构建期本地搜索索引（`search.json` + kbar），不依赖服务端 API
- 可选 Giscus 评论、可选外部 Newsletter 接口、可选 Umami 统计，默认关闭
- GitHub Actions 自动构建并部署到 GitHub Pages

## 快速开始

要求 Node.js >= 20（GitHub Actions 使用 Node 22），包管理器统一为 **npm**。

```bash
npm ci
npm run dev        # 本地开发 http://localhost:3000
npm run build      # 静态导出到 out/，并生成 RSS、校验产物
npm run preview    # 本地预览 out/
npm run typecheck  # TypeScript 检查
```

> `npm run build` 会自动先执行 `prebuild` 清理 Contentlayer 缓存，再执行 `next build` 与 `postbuild`。
> 首次构建前需要生成 `.contentlayer`，因此 `typecheck` 建议在构建之后运行。

## 部署路径与站点地址

路径解析集中在 `lib/siteConfig.js`，优先级如下：

1. 显式设置 `NEXT_PUBLIC_BASE_PATH`（或 `BASE_PATH`）；值为 `/` 表示根路径。
2. 从 `NEXT_PUBLIC_SITE_URL`（或 `SITE_URL`）自带的路径推导，例如 `https://user.github.io/my-blog` → `/my-blog`。
3. GitHub Actions 中根据 `GITHUB_REPOSITORY` 自动推导：
   - 仓库名为 `<owner>.github.io`：根路径；
   - 其他仓库：`/<repo>` 子路径；
   - 未配置站点地址时，站点源自动使用 `https://<owner>.github.io`。
4. `public/CNAME` 存在且未显式配置站点地址时，自动使用 `https://<CNAME>`，并视为根路径。

`next.config.js` 会把解析结果写入 `basePath`、`assetPrefix`、`NEXT_PUBLIC_BASE_PATH` 与 `NEXT_PUBLIC_SITE_URL`，所以页面、`_next` 资源、favicon、头像、MDX 图片、搜索索引、RSS 与 sitemap 使用的是同一套地址。

### 常见组合

| 部署方式                             | 站点地址                          | 部署路径   | 需要配置的变量                                          |
| ------------------------------------ | --------------------------------- | ---------- | ------------------------------------------------------- |
| 用户主页仓库 `alice/alice.github.io` | `https://alice.github.io`         | `/`        | 无需配置，Actions 自动推导                              |
| 项目仓库 `alice/my-blog`             | `https://alice.github.io/my-blog` | `/my-blog` | 无需配置，Actions 自动推导；本地开发建议写 `.env.local` |
| 自定义域名 `blog.example.com`        | `https://blog.example.com`        | `/`        | 提交 `public/CNAME`；不要设置 `NEXT_PUBLIC_BASE_PATH`   |

本地开发想模拟子路径部署：

```bash
# .env.local（不要提交）
NEXT_PUBLIC_SITE_URL=https://alice.github.io/my-blog
NEXT_PUBLIC_BASE_PATH=/my-blog
```

## 环境变量

复制 `.env.example` 为 `.env.local` 按需填写；在 GitHub Actions 中则配置到
**Settings → Secrets and variables → Actions → Variables**（工作流已逐项传入）。

| 变量                              | 默认值                                       | 用途                                                   |
| --------------------------------- | -------------------------------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`            | `https://YOUR_USERNAME.github.io`            | 站点公开地址（可含子路径）                             |
| `NEXT_PUBLIC_BASE_PATH`           | 自动推导                                     | 显式指定部署路径；`/` 表示根路径                       |
| `NEXT_PUBLIC_SITE_REPO`           | `https://github.com/YOUR_USERNAME/YOUR_REPO` | 页脚/导航中的仓库链接                                  |
| `NEXT_PUBLIC_GITHUB_URL`          | `https://github.com/YOUR_USERNAME`           | 社交图标 GitHub 链接                                   |
| `NEXT_PUBLIC_COMMENTS_ENABLED`    | `false`                                      | 是否启用 Giscus；需为 `true` 且以下四项齐全            |
| `NEXT_PUBLIC_GISCUS_REPO`         | -                                            | Giscus 仓库，格式 `owner/repo`                         |
| `NEXT_PUBLIC_GISCUS_REPO_ID`      | -                                            | Giscus 仓库 ID（giscus.app 生成）                      |
| `NEXT_PUBLIC_GISCUS_CATEGORY`     | `Announcements`                              | Discussions 分类名                                     |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID`  | -                                            | Discussions 分类 ID                                    |
| `NEXT_PUBLIC_NEWSLETTER_ENABLED`  | `false`                                      | 是否显示订阅表单；需同时提供外部接口                   |
| `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` | -                                            | 第三方表单/函数接口的完整 URL（POST JSON `{ email }`） |
| `NEXT_PUBLIC_UMAMI_ID`            | -                                            | 可选 Umami Website ID；留空不输出统计脚本              |

> 所有 `NEXT_PUBLIC_*` 都会进入客户端 bundle，**不要放密钥、Token 或私有仓库 ID 之外的敏感信息**。

## 个人信息与站点配置

| 文件                       | 说明                                                             |
| -------------------------- | ---------------------------------------------------------------- |
| `data/siteMetadata.js`     | 站点标题、作者、描述、邮箱、社交链接、评论/搜索/Newsletter 配置  |
| `data/headerNavLinks.ts`   | 顶部导航（博客 / 标签 / 项目 / 关于）                            |
| `data/projectsData.ts`     | 项目页卡片；图片路径写 `/static/images/...` 即可                 |
| `data/authors/default.mdx` | 作者头像、简介与社交链接；头像路径写 `/static/images/avatar.png` |
| `app/layout.tsx`           | `<html lang="zh-CN">`、favicon、主题色、RSS、全站 metadata       |
| `public/static/...`        | 头像、Logo、banner、文章配图与 favicon                           |

站内资源（头像、项目图、MDX 配图、favicon）在配置里统一写 **不带 `basePath` 的根相对路径**，例如 `/static/images/avatar.png`；组件与 metadata 会按当前部署路径补全，重复构建不会出现双前缀。

## 写文章

文章放在 `data/blog/`，使用 MDX：

```mdx
---
title: 文章标题
date: '2026-12-18'
lastmod: '2026-12-18'
tags: ['Next.js', '静态站点']
draft: false
summary: 列表页与 SEO 使用的摘要
images: '/static/images/blog/example.png'
layout: PostLayout
authors: ['default']
---

正文从这里开始。
```

- 配图放到 `public/static/images/blog/`，在 MDX 中用 `/static/images/blog/example.png` 引用。
- 目录使用模板约定：`<TOCInline toc={props.toc} asDisclosure />`（或 `asDisclosure={false}`）。
- 支持 GFM 表格、代码块高亮、引用、图片、数学公式与 GitHub Alert。
- `draft: true` 的文章在正式构建中不会生成页面，也不会进入 sitemap/RSS。
- 文章 slug 即文件名；中文标签页会在 `postbuild` 阶段从百分号编码目录合并回解码后的目录，确保 GitHub Pages 可直接访问。

## 静态导出的取舍与替代方案

| 原模板能力                   | 与静态导出的冲突                      | 当前方案                                                                                                |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `headers()`                  | `output: 'export'` 不支持             | 已移除；`referrer` 通过 metadata 输出，其余安全头用外部 CDN 配置，或在 `app/layout.tsx` 中补充 `<meta>` |
| `redirects()` / `rewrites()` | 静态导出不支持                        | 已移除；需要跳转时在页面内使用客户端跳转，或使用外部 CDN 规则                                           |
| `app/api/newsletter`         | 需要 Node 运行时                      | 已删除；Newsletter 默认关闭，启用时指向第三方外部接口                                                   |
| Giscus 评论                  | 纯客户端组件，依赖 GitHub Discussions | 默认关闭；填写环境变量后仅在文章页客户端加载                                                            |
| Algolia / 服务端搜索         | 需要外部服务或服务端                  | 使用构建期本地索引：`public/search.json` + kbar                                                         |
| Umami 统计                   | 可选外部脚本                          | 未填写 `NEXT_PUBLIC_UMAMI_ID` 时不输出任何统计脚本                                                      |

### 安全响应头建议

GitHub Pages 本身不能自定义响应头。可选做法：

- 在 `app/layout.tsx` 的 metadata 中保留 `referrer: 'strict-origin-when-cross-origin'`；必要的 `<meta http-equiv>` 可放在根布局中（注意部分头对 CSP 等支持有限）。
- 在 Cloudflare 等 CDN 前配置 HSTS、CSP、`X-Content-Type-Options`、`X-Frame-Options`、`Permissions-Policy` 等。启用 Giscus 时 CSP 需放行 `https://giscus.app`；启用 Umami 时放行对应统计域名。

## GitHub Pages 部署

工作流位于 `.github/workflows/deploy.yml`，监听 `main` 分支 push（也支持手动触发）：

1. `actions/checkout@v4`
2. `actions/setup-node@v4`（Node 22，缓存 npm）
3. `npm ci`
4. `npm run build`（传入仓库 Variables）
5. `actions/configure-pages@v5`
6. `actions/upload-pages-artifact@v3` 上传 `./out`
7. `actions/deploy-pages@v4` 发布

权限为 `contents: read`、`pages: write`、`id-token: write`，并设置了 `pages` 并发组。

### 需要手动在 GitHub 仓库完成的设置

- [ ] **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
- [ ] 确保默认分支名为 `main`（或修改工作流 `on.push.branches`）。
- [ ] **Settings → Secrets and variables → Actions → Variables** 按需填写上表变量；未填写的变量会以空字符串传入，由 `lib/siteConfig.js` 自动推导。
- [ ] **自定义域名**：在 **Settings → Pages → Custom domain** 填写域名并保存，GitHub 会生成 `CNAME` 文件；请把 `CNAME` 内容同步到仓库的 `public/CNAME` 并提交，构建时才能自动识别自定义域名并生成正确绝对地址。随后开启 **Enforce HTTPS**，并在 DNS 服务商处配置 `CNAME`（子域名 → `<username>.github.io`）或 `A/AAAA`（根域名）。
- [ ] **Giscus**（可选）：
  1. 仓库公开，安装 [giscus app](https://github.com/apps/giscus)，在 **Settings → General → Features** 启用 **Discussions**；
  2. 创建或确认一个公告类型的 Discussion 分类（默认 `Announcements`）；
  3. 打开 [giscus.app](https://giscus.app)，填入仓库并生成 `repoId`、`categoryId`；
  4. 在 Actions Variables 设置 `NEXT_PUBLIC_COMMENTS_ENABLED=true`、`NEXT_PUBLIC_GISCUS_REPO`、`NEXT_PUBLIC_GISCUS_REPO_ID`、`NEXT_PUBLIC_GISCUS_CATEGORY`、`NEXT_PUBLIC_GISCUS_CATEGORY_ID`；
  5. 重新运行部署工作流。
- [ ] **Newsletter**（可选）：准备支持 `POST { email }` 的外部表单接口后，设置 `NEXT_PUBLIC_NEWSLETTER_ENABLED=true` 与 `NEXT_PUBLIC_NEWSLETTER_ENDPOINT`。
- [ ] 首次部署后，在 **Settings → Pages** 查看发布的 URL，并在仓库 **About** 中填写站点地址。

## 构建产物与校验

`npm run build` 会依次执行：

1. `scripts/prebuild.mjs`：清理 `.contentlayer` 与旧的 `public/search.json`，避免切换站点地址后 Contentlayer 缓存仍保留旧绝对 URL。
2. `next build`：生成 `.contentlayer`、`public/search.json` 并导出 `out/`。
3. `scripts/postbuild.mjs`：
   - 把 `out/tags/` 下的百分号编码目录（如 `%E5%86%99%E4%BD%9C`）合并回解码目录（如 `写作`），避免中文标签页在 GitHub Pages 上 404；
   - 生成 `out/feed.xml` 与每个标签的 `out/tags/<tag>/feed.xml`；
   - 兜底写入 `out/.nojekyll`（`public/.nojekyll` 也会被 Next 复制）；
   - 校验 `index.html`、`404.html`、`sitemap.xml`、`robots.txt`、`feed.xml`、`search.json`、`_next`、`.nojekyll` 是否存在。

`sitemap.ts` 与 `robots.ts` 使用 `export const dynamic = 'force-static'`；文章、标签、分页路由均实现了 `generateStaticParams()`，并设置 `dynamicParams = false`。

## 目录结构（节选）

```text
app/                    App Router 页面、sitemap.ts、robots.ts、seo.tsx
components/             页头/页脚、评论、搜索、Newsletter、MDX 组件
data/                   站点配置、导航、项目、作者与 MDX 文章
layouts/                文章与列表布局
lib/                    站点路径解析、标签参数解码
public/                 静态资源、favicon、.nojekyll
scripts/                prebuild / postbuild / rss
css/tailwind.css        中文排版与深浅色样式
.github/workflows/      GitHub Pages 部署工作流
```

## 常见问题

- **内页刷新 404**：确认 `trailingSlash: true` 已开启，且 Pages Source 为 GitHub Actions。
- **子路径部署资源 404**：检查 `NEXT_PUBLIC_SITE_URL` 是否带仓库子路径，或显式设置 `NEXT_PUBLIC_BASE_PATH=/<repo>`；不要在自定义域名场景设置子路径。
- **中文标签页 404 / 标题乱码**：确认使用的是仓库内的 `postbuild.mjs` 与 `lib/tagParams.ts`，不要跳过 `postbuild`。
- **OG 图片 / JSON-LD 地址重复前缀**：`socialBanner` 在 `siteMetadata.js` 中保持不带 `basePath`；需要绝对地址的地方由 `toAbsoluteUrl` 统一拼接。
- **Actions 中 `npm ci` 失败**：确保提交了 `package-lock.json`，不要混用 `yarn.lock` / `pnpm-lock.yaml`。

## 许可

沿用模板的 [MIT License](./LICENSE)。视觉与示例内容为本项目重新生成的占位素材，可直接替换。
