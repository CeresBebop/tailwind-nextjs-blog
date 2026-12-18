import TOCInline from 'pliny/ui/TOCInline'
import Pre from 'pliny/ui/Pre'
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import MDXImage from './MDXImage'
import CustomLink from './Link'
import TableWrapper from './TableWrapper'
import { BlogNewsletterForm } from './NewsletterForm'

export const components: MDXComponents = {
  Image,
  img: MDXImage,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
}
