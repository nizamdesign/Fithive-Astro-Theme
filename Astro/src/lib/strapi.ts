/**
 * Minimal Strapi 5 REST client for the Blog Post collection.
 *
 * Configure with environment variables (see .env.example):
 *   STRAPI_URL        Base URL of the Strapi server, e.g. http://localhost:1337
 *   STRAPI_API_TOKEN  Optional read-only API token. Leave empty when the
 *                     Public role can read blog posts.
 *
 * Pages are rendered at build time. If Strapi cannot be reached the lists
 * fall back to the template's empty state instead of failing the build.
 */

export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiImage {
  id: number;
  url: string;
  alternativeText: string | null;
  width: number | null;
  height: number | null;
  formats?: Record<string, StrapiImageFormat> | null;
}

export type BlocksContent = BlockNode[];

export interface BlockNode {
  type: string;
  children?: BlockNode[];
  text?: string;
  level?: number;
  format?: 'ordered' | 'unordered';
  url?: string;
  image?: StrapiImage;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
  language?: string;
}

export interface BlogPost {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  coverImage: StrapiImage | null;
  content: BlocksContent | null;
  metaDescription: string | null;
  publishedAt: string;
}

const STRAPI_URL = (import.meta.env.STRAPI_URL ?? 'http://localhost:1337').replace(/\/$/, '');
const STRAPI_API_TOKEN = import.meta.env.STRAPI_API_TOKEN;

let warned = false;

async function request<T>(path: string, params: Record<string, string>): Promise<T | null> {
  const url = new URL(`/api/${path}`, STRAPI_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (STRAPI_API_TOKEN) headers.Authorization = `Bearer ${STRAPI_API_TOKEN}`;

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return (await res.json()) as T;
  } catch (error) {
    if (!warned) {
      warned = true;
      console.warn(`[strapi] Could not load ${url.pathname} from ${STRAPI_URL}: ${(error as Error).message}`);
    }
    return null;
  }
}

const POST_FIELDS = {
  'fields[0]': 'title',
  'fields[1]': 'slug',
  'fields[2]': 'metaDescription',
  'fields[3]': 'publishedAt',
  'populate[coverImage][fields][0]': 'url',
  'populate[coverImage][fields][1]': 'alternativeText',
  'populate[coverImage][fields][2]': 'width',
  'populate[coverImage][fields][3]': 'height',
  'populate[coverImage][fields][4]': 'formats',
};

/** Published posts, newest first. */
export async function getBlogPosts(options: { limit?: number; excludeSlug?: string } = {}): Promise<BlogPost[]> {
  const params: Record<string, string> = {
    ...POST_FIELDS,
    sort: 'publishedAt:desc',
    'pagination[pageSize]': String(options.limit ?? 100),
  };
  if (options.excludeSlug) params['filters[slug][$ne]'] = options.excludeSlug;
  const json = await request<{ data: BlogPost[] }>('blog-posts', params);
  return json?.data ?? [];
}

/** Every published post including its rich text, for the post pages. */
export async function getAllBlogPostsWithContent(): Promise<BlogPost[]> {
  const posts: BlogPost[] = [];
  for (let page = 1; ; page++) {
    const json = await request<{ data: BlogPost[]; meta: { pagination: { pageCount: number } } }>('blog-posts', {
      ...POST_FIELDS,
      'fields[4]': 'content',
      sort: 'publishedAt:desc',
      'pagination[page]': String(page),
      'pagination[pageSize]': '100',
    });
    if (!json) break;
    posts.push(...json.data);
    if (page >= json.meta.pagination.pageCount) break;
  }
  return posts;
}

/** Absolute URL for a Strapi media path (local uploads are returned as /uploads/...). */
export function mediaUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `${STRAPI_URL}${url}`;
}

/** srcset built from the responsive formats Strapi generates on upload. */
export function imageSrcset(image: StrapiImage | null | undefined): string | undefined {
  if (!image) return undefined;
  const entries = Object.values(image.formats ?? {})
    .filter((f) => f && f.width)
    .map((f) => ({ url: mediaUrl(f.url), width: f.width }));
  if (image.width) entries.push({ url: mediaUrl(image.url), width: image.width });
  if (entries.length < 2) return undefined;
  return entries
    .sort((a, b) => a.width - b.width)
    .map((e) => `${e.url} ${e.width}w`)
    .join(', ');
}

export function postUrl(basePath: string, slug: string): string {
  return `${basePath}/${slug}`;
}
