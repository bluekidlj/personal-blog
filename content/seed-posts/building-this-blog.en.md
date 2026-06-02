---
schemaVersion: 1
title: Building this blog with Next.js 16
date: 2026-05-20T14:00:00Z
category: tech
tags: [Next.js, Vercel, tutorial]
summary: Notes on the tech choices for this blog and a few interesting changes in Next.js 16.
---

# Building this blog with Next.js 16

I migrated this blog from Hugo to Next.js because I wanted to write components in React directly, not embed HTML inside Markdown templates.

## Tech choices

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | First-class Vercel support; Server Components play well with external data sources |
| Styling | Tailwind v4 | Design tokens in one place; theme switching is one CSS variable |
| Storage | Vercel Blob | Both posts and images go there; no database to manage |
| Auth | Custom middleware password | Single admin; a complex solution would be over-engineering |

## A few interesting Next.js 16 changes

**`middleware.ts` is now `proxy.ts`**: the name describes the purpose better; the API is the same.

**`params` is a Promise**: all `params` must be `await`-ed. Annoying at first, but you get used to it.

**`use cache` directive**: replaces the older `unstable_cache`. Put `'use cache'` at the top of a function, combine with `cacheTag` and `cacheLife`:

```ts
export async function getRecentPosts(lang: Locale, limit: number) {
  'use cache'
  cacheLife('hours')
  cacheTag(`posts:${lang}`)
  // ...
}
```

**PPR enabled by default**: Partial Prerendering puts static parts into the HTML shell directly, while dynamic parts stream in via Suspense.

## Deployment

Code is on GitHub, Vercel auto-deploys. Edit a post in the admin → save → the relevant route caches regenerate.
