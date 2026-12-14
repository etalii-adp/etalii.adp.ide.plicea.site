# etalii.adp.ide.plicea.site

[![Build](https://github.com/etalii-adp/etalii.adp.ide.plicea.site/actions/workflows/build.yml/badge.svg?branch=develop)](https://github.com/etalii-adp/etalii.adp.ide.plicea.site/actions/workflows/build.yml?query=branch%3Adevelop)

The website of Plicea at [plicea.net](https://plicea.net): Plicea's pages, built from [etalii.adp.ide.plicea](https://github.com/etalii-adp/etalii.adp.ide.plicea), with the documentation and the not-found page of this repository beside them, published on GitHub Pages.

| Address | Page | From |
| --- | --- | --- |
| `/` | the start page | etalii.adp.ide.plicea |
| `/login/`, `/ide/`, `/admin/`, `/projects/`, `/wizard/`, `/collaborate/`, `/offline/` | the pages of Plicea, on the example data in the browser | etalii.adp.ide.plicea |
| `/docs/` | the documentation | `docs/` here |
| any other | the not-found page | `404.html` here |
| `/robots.txt` | lets every crawler in, and names the sitemap | `robots.txt` here |
| `/sitemap.xml` | the pages a search engine should find: the start page and the documentation | `assemble.mjs` |
| `/version.json` | which commits of the two repositories the site was built from | `assemble.mjs` |

## How it is published

The Publish workflow (`.github/workflows/publish.yml`) checks out this repository and `develop` of etalii.adp.ide.plicea, builds Plicea's pages there with `npm ci` and `npm run check`, puts the site together with `node assemble.mjs`, and deploys it to GitHub Pages. It runs on every change to `develop` here, by hand, and every 15 minutes, when it publishes only if Plicea's `develop` moved since the last publication. A run that fails publishes nothing, and the site stays as it was.

`assemble.mjs` refuses to publish when a page the site must answer is missing, when a page of the sitemap has no title, no description or another canonical address than its own, when a file here would replace one of Plicea's, or when a link of the documentation leads nowhere. To try it, clone etalii.adp.ide.plicea into `plicea/` here, run `npm ci` and `npm run check` in it, then `node assemble.mjs`; the site is in `site/`.

The site is specified by etalii.adp's spec [`103-plicea-website`](https://github.com/etalii-adp/etalii.adp/tree/develop/specs/103-plicea-website).
