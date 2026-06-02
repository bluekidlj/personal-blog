---
schemaVersion: 1
title: 用 Next.js 16 搭这个博客
date: 2026-05-20T14:00:00Z
category: tech
tags: [Next.js, Vercel, 教程]
summary: 介绍一下这个博客的技术选型和新版 Next.js 的几个有意思的改动。
---

# 用 Next.js 16 搭这个博客

把博客从 Hugo 迁到 Next.js，主要是因为想直接用 React 写组件，而不是在 Markdown 模板里嵌入 HTML。

## 技术选型

| 部分 | 选择 | 理由 |
|---|---|---|
| 框架 | Next.js 16 (App Router) | Vercel 原生支持，Server Components 配合外部数据源很顺 |
| 样式 | Tailwind v4 | 设计 token 集中，主题切换一行 CSS 变量 |
| 存储 | Vercel Blob | 文章和图片都丢上去，不用管理数据库 |
| 鉴权 | 自实现 middleware 密码 | 单管理员，复杂方案是过度设计 |

## Next.js 16 几个有意思的改动

**`middleware.ts` 改名 `proxy.ts`**：语义更准确，仍然是同一个 API。

**`params` 变成 Promise**：所有 `params` 必须 `await`。一开始觉得烦，写多了就习惯了。

**`use cache` 指令**：替代老的 `unstable_cache`。把 `'use cache'` 写在函数顶部，配合 `cacheTag` 和 `cacheLife`，比之前清晰：

```ts
export async function getRecentPosts(lang: Locale, limit: number) {
  'use cache'
  cacheLife('hours')
  cacheTag(`posts:${lang}`)
  // ...
}
```

**PPR 默认开启**：Partial Prerendering 让静态部分直接进 HTML shell，动态部分 Suspense 流式返回。

## 部署

代码在 GitHub，Vercel 自动部署。改一篇文章 → 在后台保存 → 重新生成对应路由的缓存。
