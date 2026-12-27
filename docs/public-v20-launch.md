# Public V20 · Share-ready launch metadata

Published December 27, 2026 at 06:29:36 UTC: [The Rounds](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/). Hosted source commit `3e41ac1379a4f211c0e2e00258849fbd6beae602`, parent verified public V19 `e9ed77d464fc755dcc8b03b99bd8545efdbf56bb`.

## Why and what changed

Visitors should recognize the project before opening the immersive experience or a recruiter shares it. V20 adds a canonical public URL, accurate page title and description, a large Open Graph/Twitter preview, an original simple favicon, and a public crawl declaration. It is metadata-only launch polish: **60/60 prior non-HTML static artifacts are byte-identical**, including the actual public gameplay JavaScript, CSS, artwork and audio. The historic repository root remains a separate independently reproducible edition.

![Actual-canvas-derived public share card](screenshots/v19-social-launch-card.jpg)

The 1200 × 630 composition is based on the [actual V19 native hospital arrival canvas](screenshots/v19-native-arrival.png), not a new conceptual scene or substituted gameplay screenshot. The exact JPEG is now publicly served at [the live social preview image](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/rounds-social.jpg). Social platforms may cache prior metadata or images; HTTP verification does not guarantee immediate refresh in every share preview. No custom domain is represented as live.

## Reproduction pattern

Apply the following original metadata to the corresponding authorized public V19 HTML head. Preserve its body, restrictive CSP and no-referrer declaration; retain the exact existing dependency lock and runtime assets. The canonical URL and image refer only to the currently deployed public platform site. Use the actual title, description and descriptive image alt text instead of empty marketing metadata.

```html
<title>The Rounds | Rex Belgarde, MD</title>
<meta name="description" content="Explore Rex Belgarde’s interactive clinical product portfolio, with case studies in evidence-first AI, care workflows, and product development. Take the Quick Tour or explore the 3D campus.">
<link rel="canonical" href="https://the-rounds-portfolio.rexbelgarde.chatgpt.site/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="The Rounds | Rex Belgarde, MD">
<meta property="og:description" content="Explore Rex Belgarde’s interactive clinical product portfolio, with case studies in evidence-first AI, care workflows, and product development. Take the Quick Tour or explore the 3D campus.">
<meta property="og:url" content="https://the-rounds-portfolio.rexbelgarde.chatgpt.site/">
<meta property="og:site_name" content="The Rounds">
<meta property="og:image" content="https://the-rounds-portfolio.rexbelgarde.chatgpt.site/rounds-social.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Rounds interactive portfolio. Actual 3D gameplay canvas showing a clinician facing a warmly lit hospital entrance beside the Project Library, with Rex Belgarde, MD title.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="The Rounds | Rex Belgarde, MD">
<meta name="twitter:description" content="Explore Rex Belgarde’s interactive clinical product portfolio, with case studies in evidence-first AI, care workflows, and product development. Take the Quick Tour or explore the 3D campus.">
<meta name="twitter:image" content="https://the-rounds-portfolio.rexbelgarde.chatgpt.site/rounds-social.jpg">
<meta name="twitter:image:alt" content="The Rounds interactive portfolio. Actual 3D gameplay canvas showing a clinician facing a warmly lit hospital entrance beside the Project Library, with Rex Belgarde, MD title.">
```

Copy the exact archived JPEG to the public static root as `rounds-social.jpg`. It contains JFIF metadata only, no EXIF; the [source gameplay canvas](screenshots/v19-native-arrival.png) has SHA-256 `e5aca8f5ac1de6169b2575d131fab40b75c4fc7739d372a7ebd4e091ea529f4c`. The original vector favicon uses the existing portfolio colors and simple geometric cross, no external asset. The exact `favicon.svg` is this single line followed by a newline:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#101d28"/><rect x="5" y="5" width="54" height="54" rx="10" fill="none" stroke="#56858b" stroke-width="2"/><path fill="#e8c18d" d="M27 15h10v12h12v10H37v12H27V37H15V27h12z"/></svg>
```

The exact `robots.txt` uses LF newlines, including the trailing newline:

```text
User-agent: *
Allow: /
```

A crawl declaration is not an access-control mechanism. Only the verified public site is linked; existing restricted audiences and direct asset controls are preserved.

## Exact verified release

| File or gate | Bytes / SHA-256 |
| --- | --- |
| [Social JPEG](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/rounds-social.jpg) | 202,253 B · `d2e41f719f946c289b7f6b2226ff3dac98e2bbf517c967f4c85ee0f6965bf26d` |
| [Favicon](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/favicon.svg) | 283 B · `a8bb6d5bc21c7384d9dd06c64bd8dbc0d137883ac5b0e3c6a99c99890277a380` |
| [Robots](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/robots.txt) | 23 B · `16ceb5ee3e0dc13aa9adf31a3ebbe45a1d965b8c2b9f72eaf84e5911e140ed95` |
| Built source HTML | `cade9dd28a5a8a9d2623a695d4392e787afe6a6332b4edd431b040d32be3f6c1` |
| Existing unchanged gameplay JS | `0e843db50c51ed84b7e4951b780356876542249cba46e451e822921bf1311d5e` |
| Static output | 64 files, 251,217,020 B (+204,456 B versus V19) |
| Prior non-HTML static artifacts | 60/60 exact hashes unchanged |

Fresh public build and full retained 59-script baseline passed, with the updated narrow parity guard explicitly re-run. Verify the 57 original rendered art/audio hashes separately from the three launch files: build manifest allowlist must reject unapproved files/URLs; compare exact sizes/hashes; validate JPEG SOF 1200 × 630/no EXIF, favicon MIME, robots bytes, canonical and Open Graph/Twitter tags. Actual anonymous public HTTPS returned 200 for the root and all launch files with correct media types and exact bytes; the hosting layer adds its own Cloudflare challenge script to the served HTML, so the built HTML fingerprint above is not asserted as the raw served response hash. The actual public metadata, CSP/no-referrer, and unchanged gameplay JS were independently verified. Independent security review passed; separate restricted root/direct media requests returned 401/no-store. No private identifiers or links are included.

This is a source-reproduction reference for launch metadata, not a complete redistribution of the hosted V20 runtime or the earlier art. [V19 exact source subset, verification and asset boundary](public-v19-campus-release.md) remains applicable.
