# Fithive Astro Theme

Fithive is a fitness app and trainer theme for [Astro](https://astro.build), with blog content managed in [Strapi](https://strapi.io).

| Folder    | What it is                                                               |
| :-------- | :----------------------------------------------------------------------- |
| `Astro/`  | The Astro theme: 12 pages, blog list and post pages fed by Strapi        |
| `Strapi/` | Strapi 5 CMS with the Blog Post collection, demo content and MCP server  |

## Quick start

```sh
# 1. CMS
cd Strapi
npm install
cp .env.example .env                              # set your own secrets
npx strapi import -f seed/fithive-seed.tar --force # demo blog posts and images
npm run develop                                   # http://localhost:1337/admin

# 2. Theme (in a second terminal)
cd Astro
npm install
cp .env.example .env                              # STRAPI_URL=http://localhost:1337
npm run dev                                       # http://localhost:4321
```

See [`Astro/README.md`](Astro/README.md) and [`Strapi/README.md`](Strapi/README.md) for configuration, deployment and the Strapi MCP server.

## Deploying the theme

Deploy the `Astro/` folder as an Astro static site (on Vercel, set the Root Directory to `Astro`). Set `STRAPI_URL` and `SITE_URL` in the host's environment variables, and add a Strapi webhook that triggers a rebuild when posts are published.
