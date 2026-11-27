# Fithive: Astro theme

A fitness app and trainer theme for Astro, with blog content managed in Strapi.

## Requirements

- Node.js 22.12 or later
- A running Strapi 5 server holding the Blog Post collection (see `../Strapi/README.md`)

## Getting started

```sh
npm install
cp .env.example .env      # then set STRAPI_URL
npm run dev               # http://localhost:4321
```

| Command           | What it does                                        |
| :---------------- | :-------------------------------------------------- |
| `npm run dev`     | Starts the dev server. Blog data is fetched live.   |
| `npm run build`   | Type-checks, then builds the static site to `dist/` |
| `npm run preview` | Serves the built site locally                       |
| `npm run check`   | Runs `astro check`                                  |

## Environment variables

| Variable           | Required   | Purpose                                                                  |
| :----------------- | :--------- | :----------------------------------------------------------------------- |
| `STRAPI_URL`       | yes        | Base URL of the Strapi server, e.g. `https://cms.example.com`            |
| `STRAPI_API_TOKEN` | no         | Read-only API token. Leave empty if the Public role can read Blog Posts. |
| `SITE_URL`         | yes (prod) | Public URL of the site, used for canonical, Open Graph and sitemap URLs  |

## Pages

| Route               | File                                                             |
| :------------------ | :--------------------------------------------------------------- |
| `/`                 | `src/pages/index.astro`                                          |
| `/about`            | `src/pages/about.astro`                                          |
| `/feature`          | `src/pages/feature.astro`                                        |
| `/pricing`          | `src/pages/pricing.astro`                                        |
| `/contact`          | `src/pages/contact.astro`                                        |
| `/blog`             | `src/pages/blog.astro`                                           |
| `/blog-post/[slug]` | `src/pages/blog-post/[slug].astro` (one page per published post) |
| `/style-guide`      | `src/pages/style-guide.astro`                                    |
| `/license`          | `src/pages/license.astro`                                        |
| `/changelog`        | `src/pages/changelog.astro`                                      |
| `/401`              | `src/pages/401.astro` (password page design; see below)          |
| `/404`              | `src/pages/404.astro`                                            |

The `/401` page is the design of a password prompt only. A static site cannot check passwords, so submitting shows the error state. To protect pages for real, use your host's password protection (Netlify, Vercel and Cloudflare Pages all offer it).

## Project structure

```text
src/
├── components/
│   ├── Navbar.astro, Footer.astro, SeoMeta.astro
│   ├── blog/            BlogCard, BlogList, RichText (Strapi blocks renderer)
│   └── sections/        One component per page section, grouped by page;
│                        shared/ holds sections used on several pages
├── config/
│   ├── config.json      Site title, SEO defaults, contact form, blog settings, footer credit
│   └── menu.json        Navbar, Page dropdown and footer links
├── layouts/BaseLayout.astro
├── lib/strapi.ts        Strapi REST client and media helpers
├── pages/
└── styles/              The theme's original stylesheets
public/
├── images/              Theme images
└── js/                  Interaction runtime, jQuery and GSAP (served as-is)
```

## Content from Strapi

The Blog Post collection feeds three places:

- **Blog page**: every published post, newest first.
- **About page**: the latest posts in "Latest Buzz from the Hive" (`blog.aboutPageCount` in `config.json`).
- **Post page** `/blog-post/[slug]`: title, cover image and rich text, plus related posts under "Discover More Expert Insights & Guides" (`blog.relatedCount`).

Pages are built statically, so publish changes by rebuilding. In production, add a Strapi webhook (Settings > Webhooks) on `entry.publish`, `entry.unpublish` and `entry.update` that calls your host's deploy hook.

If Strapi cannot be reached during a build, the lists show the theme's empty state ("No items found.") and no post pages are generated. The build itself does not fail.

## Animations and interactions

Scroll and load animations, the navbar, dropdowns, FAQ, pricing tabs and slider run on the theme's interaction runtime in `public/js/interactions.js` (with jQuery and GSAP). It looks up each page's animations by the `pageId` passed to `BaseLayout`. Keep each page's `pageId` as it is. A new page that reuses existing sections can take the `pageId` of the page those sections came from.

## Contact form

Set `contactForm.action` in `src/config/config.json` to your form endpoint (Formspree, Basin, your own API). The form then posts there directly. Until it is set, submissions have nowhere to go.

## Customising

- Titles and SEO defaults: `src/config/config.json`
- Navigation and footer links: `src/config/menu.json`
- Section content: the matching file in `src/components/sections/`
- Styles: `src/styles/fithive.css` (theme), `src/styles/base.css` (component base styles)
