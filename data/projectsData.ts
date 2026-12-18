interface Project {
  title: string
  description: string
  href?: string
  imgSrc?: string
}

const projectsData: Project[] = [
  {
    title: '个人技术博客',
    description: `基于 Next.js、Tailwind CSS 与 MDX 的纯静态博客：支持深浅色切换与构建期本地搜索索引，
    无需服务器即可一键部署到 GitHub Pages。`,
    imgSrc: '/static/images/project-blog.png',
    href: '/blog/nextjs-github-pages-blog',
  },
  {
    title: '中文 MDX 写作指南',
    description: `在模板约定的 MDX 中组合目录、代码高亮、表格、引用与图片，并针对中文排版调整字体栈、
    行高与段落间距，兼顾阅读与写作体验。`,
    imgSrc: '/static/images/project-writing.png',
    href: '/blog/markdown-mdx-chinese-typesetting',
  },
]

export default projectsData
