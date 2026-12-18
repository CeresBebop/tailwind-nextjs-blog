import NextImage, { ImageProps } from 'next/image'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

const Image = ({ src, ...rest }: ImageProps) => {
  let resolvedSrc = src
  if (typeof src === 'string' && src.startsWith('/') && basePath) {
    // next.config 的 basePath 只作用于 next/link 与框架资源，MDX 图片需要手动补前缀；
    // 已经是绝对地址或已经带前缀的路径不再重复拼接。
    const alreadyPrefixed = src === basePath || src.startsWith(`${basePath}/`)
    if (!alreadyPrefixed) {
      resolvedSrc = `${basePath}${src}`
    }
  }
  return <NextImage src={resolvedSrc} {...rest} />
}

export default Image
