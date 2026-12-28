---
name: website-photos
description: Find free, high-quality photos on Unsplash and add them to the website with the right size, alt text and credit. Use when a page needs a new photo, a photo must be replaced, or a placeholder image should become a real one.
---

# Add real photos to the website

The script `scripts/unsplash.mjs` searches Unsplash and records the photos in use. It needs Node 22 or later and no packages. Run it from the project root.

## The access key

- Never put the key in a file, in the page or in chat.
- **Claude Code on the web:** save it in the cloud environment's settings, under Network secrets, for host `api.unsplash.com`, header `Authorization`, prefix `Client-ID`. It is added to requests automatically. The environment must also allow `images.unsplash.com`.
- **Your own computer:** set the environment variable `UNSPLASH_ACCESS_KEY`.

## Request limit

A free demo account allows 50 requests an hour. A new search uses 1 and a new pick uses 1. Repeated searches come from the cache and use none. The script shows what is left and stops at 5. Visitors to the website use none, because the page holds fixed image addresses.

## Steps

1. **Search** with a few plain words. Use `portrait` for the tall panels, `landscape` for customer stories and `squarish` for portraits.
   ```bash
   node .claude/skills/website-photos/scripts/unsplash.mjs search "mountain lake sunset" --orientation portrait
   ```
2. **Look** at the contact sheet the script names. Open it in a browser and screenshot it. Never choose from descriptions alone.
3. **Choose** with these rules:
   - It suits a dark page, and its centre can sit behind a card.
   - No logos or brand names in view.
   - No recognisable faces beside a customer name or quote. Our companies are invented, so a real face would look like a real endorsement. Use silhouettes, hands or views from above.
4. **Pick** it. This tells Unsplash the photo is in use, which they require, and saves its details in `photos.json`.
   ```bash
   node .claude/skills/website-photos/scripts/unsplash.mjs pick PHOTO_ID --use "lake" --alt "Orange peaks reflected in a still lake"
   ```
5. **Place** it in `index.html`:
   - Use the printed image address and keep its `ixid` part. Load it from Unsplash; do not copy the file into the project.
   - Change `w` and `h` to fit, and offer 2 or 3 sizes in `srcset`. Copy the pattern of a nearby photo.
   - Set `width`, `height`, `alt` and `loading="lazy"`.
   - Put the credit next to the photo, and add it to "Photo credits" in the footer. Small portraits need only the footer entry.
6. **Check** the page at 1440px and 390px wide. Text over the photo must be readable.

To stop using a photo, remove it from the page and the footer, then run `drop PHOTO_ID`.
