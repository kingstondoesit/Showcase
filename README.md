# Showcase — Personalized product demos

Showcase helps you create polished, personalized product demos with industry-specific previews, custom logos, and prospect-view links.

[Watch the demo clip](https://github.com/kingstondoesit/Showcase/blob/main/public/demo-clip.mp4)

## Features

- Create industry-specific demo previews for individual prospects.
- Upload a logo to personalize a demo.
- Revisit recent demos saved in your browser.
- Generate a unique prospect-view link for a demo.

**Storage limitation:** Demos and their links are stored in browser `localStorage`, not on a server. They are available only in the browser profile where they were created, so another person or device may not be able to open a prospect-view link.

## Run locally

You need Node.js and pnpm installed.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. To create a production build and run it locally:

```bash
pnpm build
pnpm start
```

## Tech stack

Built with Next.js, React, and Tailwind CSS.
