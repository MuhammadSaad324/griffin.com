# Casa de Dinero

A single-page marketing website for a fictional embedded banking platform. The design is inspired by [griffin.com](https://www.griffin.com/). Casa de Dinero is a demo brand, not a real bank, and is not affiliated with Griffin.

## How to use it

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

You need an internet connection, because Tailwind CSS, the fonts and the photos load from the web.

To run it on a local server instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

### Common changes

| To change | Edit in `index.html` |
| --- | --- |
| Brand name | Find and replace `Casa de Dinero`, `CASA DE`, `DINERO` and `casadedinero`. The hero pattern has pixel letters only for this name, so a new name needs new letters in the `LARGE` and `SMALL` lists |
| Logo | The house drawing in the header, footer and scroll story, and the `rel="icon"` line |
| Menu cards | The `<nav class="nav">` block, and `<nav id="menu">` for phones |
| Customer cards | The `<!-- Customers -->` section |
| Colours, fonts, spacing | The `:root` block at the top of the `<style>` section |
| Text and links | The section with the matching comment, such as `<!-- Hero -->` |
| Account card figures | The `CARDS` list in the `<script>` section |
| Photos | Follow `.claude/skills/website-photos/SKILL.md` |

Page links go to sections of this page. Contact buttons lead to a sample email address, so replace it before going live.

## What it has

- **Menu cards** that open on hover, click or keyboard, and as expandable groups on phones
- **Header** that becomes a compact floating menu on scroll, with a full-screen menu on phones and tablets
- **Hero** with moving £ and $ signs that gather into the name CASA DE DINERO, hold, then scatter
- **Customer logos** that swap over time, each with a quote card on hover or tap
- **Scroll story** in which four layers separate and light up, step by step, as you scroll
- **Use cases** in six expandable items, each with its own account card and photo, plus a switch that wipes between the UI and API views
- **Products** that glow on hover
- **Customer stories, developer section, quick links, call to action and footer**
- Layouts for phone, tablet and desktop
- Keyboard support, and reduced animation for visitors who ask their device for it

All companies, people, quotes and figures are invented. The people in the photos have no link to them.

## Technologies

- HTML in one file, `index.html`
- [Tailwind CSS](https://tailwindcss.com/) from its CDN, plus custom CSS
- Plain JavaScript, with no framework or animation library
- SVG for the icons, logos and layer artwork, and Canvas for the hero pattern and the artwork shown if a photo cannot load
- [Google Fonts](https://fonts.google.com/): Newsreader, Hanken Grotesk and Roboto Mono
- [Unsplash](https://unsplash.com/) for photos. Photographers are credited beside the photos and in the footer

The Tailwind CDN is meant for development. Before a public launch, replace it with a compiled CSS file.

## Publish on Netlify

1. In Netlify, add a new project from an existing Git repository and choose this one.
2. Pick the `main` branch and deploy. `netlify.toml` already holds the settings and publishes only `index.html`.

Every later push to `main` updates the live site. The website needs no Unsplash key, so do not add one to Netlify.

## Working on it with Claude Code

`CLAUDE.md` holds the project rules and lists every supporting file. `.mcp.json` connects the Chrome DevTools server, which needs Node.js and Chrome, and Claude Code asks for approval the first time.

To add or replace photos, ask Claude Code or follow the `website-photos` skill. It needs a free Unsplash access key, which must never be saved in this repository.

## License

Apache 2.0. See `LICENSE`.
