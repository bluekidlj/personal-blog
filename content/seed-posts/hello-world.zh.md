---
schemaVersion: 1
title: 你好，世界
date: 2026-06-01T09:00:00Z
category: life
tags: [随笔, 开篇]
summary: 这是博客的第一篇文章。
---

# 你好，世界

这是博客的第一篇文章。欢迎来到这里。

## 写作计划

我打算在这里写几类内容：

- **工程笔记**：解决具体问题的小文章，能搜到、能复用
- **项目复盘**：做完一个东西之后的回顾，写给未来的自己
- **随笔**：不能归到上面两类的，就放这里

## 技术栈

本站使用 [Next.js](https://nextjs.org) + [Tailwind CSS](https://tailwindcss.com) + [Vercel Blob](https://vercel.com/storage/blob) 构建。

```ts
export async function getPost(id: string) {
  return await storage.get(`posts/zh/${id}.md`);
}
```

## 最后

如果文章里有错别字或者技术错误，欢迎指出。也欢迎在邮件里聊任何事。
