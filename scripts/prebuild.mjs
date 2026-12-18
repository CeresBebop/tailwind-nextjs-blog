import { rmSync } from 'fs'

// Contentlayer 的文档缓存不会感知 NEXT_PUBLIC_SITE_URL / BASE_PATH 变化，
// 切换部署路径后 structuredData 里的绝对地址会沿用旧值。构建前清理生成缓存，
// 确保 .contentlayer 和 public/search.json 始终按当前环境重新生成。
rmSync('.contentlayer', { recursive: true, force: true })
rmSync('public/search.json', { force: true })
