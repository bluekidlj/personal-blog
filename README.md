# Personal Blog

Next.js 16 + Vercel Blob 的个人博客，支持中英双语，后台通过 Web 上传 Markdown 文章/简历/图片。

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量并填值
cp .env.local.example .env.local
# 至少改 SITE_PASSWORD

# 3. 启动（默认 STORAGE_BACKEND=local，数据写到 ./.storage 目录）
npm run dev

# 4.（可选）把 content/seed-* 灌进存储
npm run seed
```

访问 `http://localhost:3000/zh` 看博客，`http://localhost:3000/admin` 进后台。

> Windows 下 `npm run build` 已经固定走 webpack（`next build --webpack`）。Next.js 16 默认的 Turbopack 在 Windows 上构建时会偶现 `STATUS_BREAKPOINT` 崩溃，dev 不受影响。

## 部署到 Vercel

1. 推送到 GitHub。
2. Vercel → New Project → 选这个仓库 → 部署。
3. 在项目设置里加环境变量：
   - `SITE_PASSWORD`：管理员密码
   - `SESSION_SECRET`：`openssl rand -base64 32` 生成
   - `STORAGE_BACKEND`：`blob`
   - `NEXT_PUBLIC_SITE_URL`：你的正式域名（不带结尾斜杠）
4. 集成面板里添加 **Vercel Blob**，会自动注入 `BLOB_READ_WRITE_TOKEN`。
5. 触发一次部署。首次部署完成后，Vercel 控制台 → Deployments → 最新一次 → ⋯ → **Redeploy with seed**：或者在本地跑 `STORAGE_BACKEND=blob npm run seed` 把种子文件推上去。
6. 访问 `https://你的域名/zh` 浏览，`/admin` 登录后台。

## 内容路径约定

Vercel Blob 里：

| 路径 | 内容 |
|---|---|
| `posts/{zh,en}/{category}/{slug}.md` | 一篇文章 |
| `pages/resume.{zh,en}.md` | 简历 |
| `images/{yyyy-mm}/{uuid}.{ext}` | 上传的图片 |

文章 frontmatter：

```yaml
---
schemaVersion: 1
title: 标题
date: 2026-06-02T00:00:00Z
category: tech
tags: [nextjs, vercel]
summary: 简介
---
```

## 项目结构

```
src/
  app/
    [lang]/          公共页面（zh / en）
    admin/           后台（受密码门保护）
    api/             API 路由
  lib/
    storage/         存储适配器（blob / local）
    posts.ts         文章 CRUD
    resume.ts        简历读写
    auth.ts          Cookie 签名 / 校验
    ...
  components/        UI 组件
content/             种子内容
scripts/seed-blob.ts 把种子灌进存储
```

## 技术栈

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · next-intl · next-themes · Vercel Blob · gray-matter · Shiki · jose · zod
