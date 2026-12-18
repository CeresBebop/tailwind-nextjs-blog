'use client'

import { FormEvent, useState } from 'react'
import siteMetadata from '@/data/siteMetadata'

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const newsletter = siteMetadata.newsletter
  if (!newsletter?.enabled || !newsletter?.endpoint) return null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email || status === 'loading') return
    setStatus('loading')
    try {
      const response = await fetch(newsletter.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!response.ok) throw new Error(`Subscription failed: ${response.status}`)
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="w-full max-w-md">
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={handleSubmit}>
        <label htmlFor="newsletter-email" className="sr-only">
          邮箱地址
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="focus:border-primary-500 focus:ring-primary-500/30 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-primary-600 hover:bg-primary-700 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'loading' ? '提交中…' : '订阅'}
        </button>
      </form>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
        {status === 'success' && '订阅成功，请留意邮箱中的确认邮件。'}
        {status === 'error' && '订阅失败，请稍后重试。'}
        {status === 'idle' && '仅用于博客更新通知，可随时退订。'}
      </p>
    </div>
  )
}

export function BlogNewsletterForm() {
  const newsletter = siteMetadata.newsletter
  if (!newsletter?.enabled || !newsletter?.endpoint) return null
  return (
    <div className="my-8 flex flex-wrap items-start justify-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-900">
      <p className="text-base font-medium text-gray-800 dark:text-gray-200">
        订阅博客，获取最新文章更新。
      </p>
      <NewsletterForm />
    </div>
  )
}
