---
schemaVersion: 1
title: Hello, world
date: 2026-06-01T09:00:00Z
category: life
tags: [notes, kickoff]
summary: This is the first post on this blog.
---

# Hello, world

This is the first post on this blog. Welcome.

## Writing plan

I plan to write three kinds of content here:

- **Engineering notes**: small posts about specific problems — searchable and reusable
- **Project retrospectives**: looking back after shipping something, written for future-me
- **Essays**: everything that doesn't fit the above

## Tech stack

This site is built with [Next.js](https://nextjs.org) + [Tailwind CSS](https://tailwindcss.com) + [Vercel Blob](https://vercel.com/storage/blob).

```ts
export async function getPost(id: string) {
  return await storage.get(`posts/en/${id}.md`);
}
```

## Final

If you spot a typo or a technical error, please point it out. And feel free to reach out by email about anything.
