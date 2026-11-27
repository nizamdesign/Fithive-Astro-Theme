# Fithive: Strapi CMS

Strapi 5 backend for the Fithive Astro theme. It holds one collection, **Blog Post**, which the theme shows on the Blog page, the About page and each post page.

## Content model

`Blog Post` (`api::blog-post.blog-post`, REST: `/api/blog-posts`, Draft & Publish on)

| Field             | Type               | Used for                                      |
| :---------------- | :----------------- | :-------------------------------------------- |
| `title`           | Text (required)    | Card title, post `<h1>`, page title           |
| `slug`            | UID from title     | URL: `/blog-post/<slug>`                      |
| `coverImage`      | Media, image       | Card image, post hero image, Open Graph image |
| `content`         | Rich text (Blocks) | Post body                                     |
| `metaDescription` | Long text          | Meta and Open Graph description               |

On start, `src/index.ts` gives the Public role read access (`find`, `findOne`) to Blog Posts so the Astro site can build without a token. Remove that if you prefer a read-only API token (then set `STRAPI_API_TOKEN` in the Astro project).

## Getting started

```sh
npm install
cp .env.example .env              # then replace every secret with your own values
npm run develop                   # http://localhost:1337/admin
```

Create the first admin account in the browser, or run:

```sh
npx strapi admin:create-user --firstname=Admin --lastname=User --email=you@example.com --password='<strong password>'
```

### Demo content

`seed/fithive-seed.tar` holds the 9 demo blog posts with their images. Import it into a fresh project:

```sh
npx strapi import -f seed/fithive-seed.tar --force
```

Import replaces existing content, so run it only on an empty project.

## Strapi MCP server

The MCP server is turned on in `config/server.ts` (`mcp.enabled`; set `MCP_ENABLED=false` to turn it off). It listens at `POST /mcp` over Streamable HTTP. Reference: https://docs.strapi.io/cms/features/strapi-mcp-server

1. In the admin panel, go to **Settings > Administration Panel > Admin Tokens** and create a token. Grant it the Content Manager actions on Blog Post, plus the Media Library permissions if you want the media tools.
2. Connect your MCP client with the Streamable HTTP transport, for example:

   ```json
   {
     "mcpServers": {
       "strapi": {
         "type": "streamable-http",
         "url": "http://localhost:1337/mcp",
         "headers": { "Authorization": "Bearer YOUR_ADMIN_TOKEN" }
       }
     }
   }
   ```

   Keep the token out of committed files.

The token decides which tools appear. For Blog Post they are `list_blog-post`, `get_blog-post`, `create_blog-post`, `update_blog-post`, `delete_blog-post`, `publish_blog-post`, `unpublish_blog-post` and `discard_blog-post_draft`, plus the `media_*` tools. The MCP server cannot upload files: upload images in the Media Library (or through `POST /api/upload`), then pass the asset id as `coverImage`.

## Deploying

Run `npm run build`, then `npm run start` with production environment variables. Set `PUBLIC_URL` to the server's public URL. SQLite is the default database. For production, switch `DATABASE_CLIENT` to `postgres` or `mysql` in `.env`.
