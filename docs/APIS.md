# API Reference

All backend HTTP endpoints are defined in [server.ts](../server.ts) and served from the Express server (default: `http://localhost:3000`). Responses share an in-memory cache (15-minute TTL, max 300 entries, FIFO eviction).

> **Deployment Note:** Because `vercel.json` rewrites all routes to `/index.html`, these endpoints only work when `server.ts` is running (locally or on a Node host) or if ported to serverless functions.

---

## Endpoints Summary

| Method | Path | Purpose | Cached? |
| --- | --- | --- | --- |
| `GET` | `/api/threads-meta` | Scrape Open Graph & carousel media from a Threads post | Yes (`th:<url>`) |
| `GET` | `/api/image-proxy` | Stream external images with CORS headers and Threads 403 auto-recovery | HTTP `Cache-Control: public, max-age=86400, immutable` |
| `GET` | `/api/scrape-meta` | Scrape title, description, thumbnail, platform, tags, difficulty & duration for Web/Lab URLs | Yes (`scrape:<type>:<url>`) |
| `GET` | `/api/youtube-meta` | Resolve YouTube video oEmbed or playlist metadata, video IDs & cover art | Yes (`yt_<url>`) |

---

## 1. `GET /api/threads-meta`

Fetches HTML from a Threads post using a Meta-compatible `User-Agent` (`facebookexternalhit/1.1`), decodes HTML entities, extracts Open Graph metadata, author handle, shortcode, optional video, and carousel image URLs (choosing the highest-resolution `srcset` candidate and filtering out profile avatars).

### Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `url` | `string` | Yes | Threads post URL (prepends `https://` if protocol is omitted) |
| `refresh` | `"true"` | No | Bypass the in-memory cache |
| `force` | `"true"` | No | Alias for `refresh=true` |

### Responses

- **`200 OK`**
  ```json
  {
    "success": true,
    "data": {
      "title": "Author on Threads",
      "description": "Post caption text...",
      "thumbnail": "https://...",
      "images": ["https://...", "https://..."],
      "media": [
        { "url": "https://...", "type": "video", "thumbnail": "https://...", "alt": "..." },
        { "url": "https://...", "type": "image", "alt": "..." }
      ],
      "videoUrl": "https://...",
      "shortcode": "ABC123xyz",
      "author": "@username",
      "canonicalUrl": "https://www.threads.net/@username/post/ABC123xyz"
    }
  }
  ```
- **`400 Bad Request`**: `{ "error": "url query parameter is required" }`
- **`500 Internal Server Error`**: `{ "error": "<message>" }`

### Frontend Callers

- `src/App.tsx` (when adding a Threads URL)
- `src/components/ThreadsMediaCarousel.tsx` (with `refresh=true` when recovering missing/expired media)

### Example

```bash
curl "http://localhost:3000/api/threads-meta?url=https://www.threads.net/@example/post/ABC123"
```

---

## 2. `GET /api/image-proxy`

Proxies an external `http://` or `https://` image server-side with `Referer: https://www.threads.net/` and permissive CORS headers.

**Auto-recovery:** If the upstream responds with `403` (for example, an expired signed Meta CDN URL) and `postUrl` is provided, the proxy calls `scrapeThreadsMeta(postUrl, true)` to fetch fresh media URLs, selects slide `slide` (or `thumbnail`), and retries once.

### Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `url` | `string` | Yes | Absolute `http://` or `https://` image URL |
| `postUrl` | `string` | No | Original Threads post URL used for `403` auto-healing |
| `slide` | `integer` | No | Zero-based slide index to select during auto-healing (default `0`) |

### Responses

- **`200 OK`**: Binary image stream with headers:
  - `Content-Type`: upstream content-type (fallback `image/jpeg`)
  - `Cache-Control`: `public, max-age=86400, immutable`
  - `Access-Control-Allow-Origin`: `*`
- **`400 Bad Request`**: `"Invalid URL parameter"` (missing or non-HTTP(S) URL)
- **Upstream status / `502`**: `"Upstream image fetch failed"`
- **`500 Internal Server Error`**: `"Proxy error: <message>"`

### Frontend Callers

- `src/components/ThreadsMediaCarousel.tsx` (carousel images and fullscreen fallback)

### Example

```bash
curl -o slide.jpg "http://localhost:3000/api/image-proxy?url=https%3A%2F%2Fexample.com%2Fimg.jpg&postUrl=https%3A%2F%2Fwww.threads.net%2F%40user%2Fpost%2F123&slide=0"
```

---

## 3. `GET /api/scrape-meta`

Fetches a general web or hands-on lab URL, parses Open Graph/Twitter/HTML meta tags, falls back to URL slug formatting for generic titles (e.g., `"Course | KodeKloud"`), identifies known platforms (KodeKloud, Killercoda, SadServers, AWS Workshops, AWS Skill Builder, Google Cloud Skills Boost, Microsoft Learn, Coursera, Udemy, Pluralsight, TryHackMe, Hack The Box, Instruqt, GitHub, Kubernetes, HashiCorp), auto-detects up to 6 tags (`DevSecOps`, `DevOps`, `AWS`, `Kubernetes`, `Docker`, `Terraform`, `Linux`, `Azure`, `GCP`, `CI/CD`, `Security`, `Monitoring`, `Python`, `Ansible`, `Networking`), estimates `difficulty`, and extracts `duration` from text.

### Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `url` | `string` | Yes | Target web or lab URL (prepends `https://` if missing) |
| `type` | `string` | No | Optional category hint (e.g., `lab` or `web`), used in the cache key |

### Responses

- **`200 OK`**
  ```json
  {
    "success": true,
    "data": {
      "title": "Kubernetes Troubleshooting Lab",
      "description": "...",
      "thumbnail": "https://...",
      "favicon": "https://s2.googleusercontent.com/s2/favicons?domain=killercoda.com&sz=128",
      "platform": "Killercoda",
      "domain": "killercoda.com",
      "author": "",
      "tags": ["Killercoda", "Kubernetes"],
      "difficulty": "Hands-on",
      "duration": "Self-paced",
      "canonicalUrl": "https://killercoda.com/..."
    },
    "cached": true
  }
  ```
  (`cached: true` is included only on cache hits.)
- **`400 Bad Request`**: `{ "error": "url query parameter is required" }`
- **`500 Internal Server Error`**: `{ "error": "<message>" }`

### Frontend Callers

- `src/App.tsx` (enrichment when adding `web` / `lab` / general URLs)

### Example

```bash
curl "http://localhost:3000/api/scrape-meta?url=https://killercoda.com/&type=lab"
```

---

## 4. `GET /api/youtube-meta`

Resolves metadata for either a **YouTube playlist** (when `list=` query param is present) or a **single video/short**:

- **Playlists**: Scrapes `https://www.youtube.com/playlist?list=<pid>` to extract `title`, channel `author`, up to 30 unique `videoId`s (`videoList`), `count`, and uses the first video's `hqdefault.jpg` thumbnail (falling back to `og:image`).
- **Single videos/shorts**: Queries YouTube's oEmbed endpoint (`https://www.youtube.com/oembed`).
- **Missing/placeholder thumbnail fallback**: Uses `https://img.youtube.com/vi/<vid>/hqdefault.jpg` when a `vid` exists, otherwise generates an inline SVG data URI cover card (`generatePlaylistSvgDataUri`).

### Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `url` | `string` | Yes | YouTube video, Shorts, `youtu.be`, or playlist URL |
| `force` | `"true"` | No | Bypass the in-memory cache |

### Responses

- **`200 OK`**
  ```json
  {
    "success": true,
    "data": {
      "title": "Docker & Kubernetes Full Course",
      "author": "Channel Name",
      "thumbnail": "https://img.youtube.com/vi/abc123def45/hqdefault.jpg",
      "pid": "PLxxxxxxxx",
      "vid": "abc123def45",
      "count": "24",
      "videoList": ["abc123def45", "..."]
    }
  }
  ```
  (`pid`, `vid`, `count`, and `videoList` are omitted when unavailable.)
- **`400 Bad Request`**: `{ "error": "Missing url parameter" }`
- **`500 Internal Server Error`**: `{ "error": "<message>" }`

### Frontend Callers

- `src/App.tsx` (adding/enriching YouTube items with `force=true`)
- `src/components/Cards.tsx` (lazy thumbnail backfill for playlists missing real thumbnails)
- `src/components/Modal.tsx` (manual refresh with `force=true`)

### Example

```bash
curl "http://localhost:3000/api/youtube-meta?url=https://www.youtube.com/playlist?list=PLxxxxxx&force=true"
```

---

## Firestore Client Operations

Data persistence goes directly from the browser SDK (`src/firebase.ts`) to Cloud Firestore—there are no Express CRUD endpoints for database records. See [ARCHITECTURE.md](./ARCHITECTURE.md#data-model-firestore) for the 7 collections and [SECURITY.md](./SECURITY.md) for current rule behavior.
