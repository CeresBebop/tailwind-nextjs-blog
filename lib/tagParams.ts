/**
 * Next.js 在不同版本 / 导出模式下传给动态路由 params 的 tag 可能是原始值、
 * 单次 URL 编码或二次编码。这里统一解码，避免中文标签页标题、筛选和
 * canonical 地址出现 `%E5%86%99%E4%BD%9C` 这类乱码。
 */
export function decodeTagParam(value: string): string {
  let tag = value
  for (let i = 0; i < 3; i++) {
    try {
      const next = decodeURIComponent(tag)
      if (next === tag) break
      tag = next
    } catch {
      break
    }
  }
  return tag
}
