import type { ImgHTMLAttributes } from 'react'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

type MDXImageProps = ImgHTMLAttributes<HTMLImageElement>

export default function MDXImage({ src, alt = '', className = '', ...rest }: MDXImageProps) {
  let resolvedSrc = src
  if (typeof src === 'string' && src.startsWith('/') && basePath) {
    const alreadyPrefixed = src === basePath || src.startsWith(`${basePath}/`)
    if (!alreadyPrefixed) resolvedSrc = `${basePath}${src}`
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      className={`mx-auto my-8 max-w-full rounded-xl border border-gray-200 dark:border-gray-800 ${className}`}
      {...rest}
    />
  )
}
