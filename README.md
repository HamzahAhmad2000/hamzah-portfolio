# Hamzah Ahmad · Graduate portfolio

Issue 01 pairs eight responsive stories with a 20-page comic and a landscape PDF. It includes the graduate application profile, software projects, FACT++ research, security work, certificates, hardware, research proposal and contact details.

## Open the portfolio

Open [the homepage](dist/index.html) from this directory. A copy of the site can be moved anywhere by keeping the contents of `dist/` together. There is no runtime dependency on a server, the original projects, remote fonts or third-party scripts.

Choose **Hobbies** in Projects to see Fitness Redefined and the Arduino builds together. Each panel on the cover links to the relevant project. The [FACT++ publication details](dist/fact.html#publication) include a downloadable [BibTeX citation](dist/assets/FACT-plus-plus.bib).

Choose **Read the comic** for the [page-turn edition](dist/comic.html). Use the buttons, the page selector, the left and right arrow keys, or swipe left and right. The Home and End keys jump to the cover and final page. Double-click a page to zoom, or use the zoom control to pan around the enlarged paper. On a phone, **Read article** opens the same material in a single column. Motion follows the operating system until the reader changes it.

The [PDF](dist/Hamzah_Ahmad_Graduate_Portfolio_2027.pdf) includes contents, bookmarks and internal links. Compatible viewers can play its short wipes in presentation mode. Every page also works as a still page. The file has no automatic page advance or embedded scripts. A local copy opens the PDF in the browser. The hosted version offers it as a download.

The website and PDF include the contact details and completion certificates supplied for this portfolio. Review those details before changing the audience.

## Edit a story

| Source | What to edit |
| --- | --- |
| [Catalog](source/catalog.mjs) | Project summaries, links, order, dates and skills |
| [Stories](source/stories.mjs) and [blocks](source/blocks.mjs) | Shared technical narrative, data tables, screenshots and captions |
| [Homepage](source/home.mjs), [article template](source/reader.mjs) and [marks](source/marks.mjs) | Site navigation, personal introduction, interactive panels and inline icons |
| [Comic reader](source/comic.mjs) | Page selector, mobile captions and article links |
| [Book](source/book.mjs) and [layout](source/book.css) | Page order, cover, contents and typesetting for screen and print |
| [Browser assets](dist/assets/) | Authored CSS and JavaScript, licensed local fonts, illustrations and evidence |

Edit the templates before building. The build overwrites the HTML files and `dist/assets/pages.css`. All other assets in `dist/assets/` are source files. Keep them when updating the site. See [artwork and visual references](ARTWORK.md) for the production notes and [source checks](CONTENT.md) for the evidence behind the figures.

## Rebuild and test

Use Node.js 22 or newer. `npm run build` works without installing dependencies. The browser checks and print build use the locked development dependencies. To use an existing Chrome or Chromium installation, set `CHROME_PATH` to its executable instead of installing Chromium below.

```sh
npm ci
npx playwright-core install chromium
npm run build
```

The PDF build also uses Python 3.12 and the packages pinned in [requirements.txt](requirements.txt). On Linux or macOS run the following from this directory.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
npm run book
npm run check
python3 tools/pack.py
```

The print build checks spacing on all pages, embeds fonts, converts links to internal PDF destinations, and verifies the page count, outline and annotations. It writes its intermediate files under `.build/`. To inspect the actual PDF pages run `python3 tools/proofs.py dist/Hamzah_Ahmad_Graduate_Portfolio_2027.pdf`.

`npm run check` exercises navigation, downloadable content, every gallery image, six interactive examples, motion preferences, a phone viewport with touch events, and the fallback without JavaScript. It also checks 24 site widths, 38 comic viewport sizes and runs the automated axe accessibility checks. For a separate browser compatibility pass use `npx playwright-core install firefox webkit` followed by `npm run check:browsers` on a machine with the required browser libraries.

## Export

[The ZIP builder](tools/pack.py) writes `.build/Hamzah_Ahmad_Portfolio_Website.zip` by default. It verifies that the exported website matches the files in `dist/`, including the complete PDF. Extract the entire archive and open `index.html`. Only the contents of `dist/` belong on a static host.
