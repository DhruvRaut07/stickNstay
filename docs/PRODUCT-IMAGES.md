# Product images: where to paste them

The site ships with **no product photos**. Each spot that can show one stays empty (or shows a dashed
placeholder while developing) until you paste an image into the matching folder inside `public/products/`.

Paste the file and refresh the page. (For production, `npm run build` picks up new files; `npm run images`
refreshes the list by hand.)

| Folder | What it fills | How many |
|---|---|---|
| `home/hero/` | The three magnets on the fridge door in the home hero, and the first one also in the "Pick a size" section. Until you paste images, drawn placeholder magnets (type and shapes, not photos) show instead. | 3 |
| `home/cta/` | The two magnets on the little fridge in the "No glue. No nails." tile. Drawn placeholders show until you paste images. | 2 |
| `about/cta/` | The two small pictures in the About page's closing band. | 2 |
| `shared/page-hero/` | The picture at the left and right edge of every inner page's yellow header (Shop, FAQ, Contact). | 2 |
| `shop/covers/` | Category cover tiles on the shop page. Name the file after the category slug: `aesthetic.webp`. | 1 per category |
| `shop/products/` | Product images for the catalog. After pasting, set the product's image path in Admin > Products to `/products/shop/products/<file>`. | any |
| `shared/` | Pictures for empty states. Use these exact names: `empty-cart`, `empty-search`, `no-orders`, `not-found`, `order-placed`. | 5 |

Files in a folder show in name order, so number them to control order (`01-chai.webp`, `02-focus.webp`).
A leading number is dropped from the displayed name.

## Image rules

- **Formats:** webp, png, jpg or avif. Prefer webp or png with a **transparent background** for the die-cut look.
- **Size:** square, about 1000 x 1000 px, under 300 KB each. Other shapes sit inside a square.
- **Names:** lowercase letters, numbers and dashes only (`gta-magnet.webp`). Names starting with `_` or `.` are ignored.

## Notes

- Use the **flat product image** (the magnet alone) in the shop. A lifestyle photo of a fridge looks wrong on the site's own fridge panel.
- `public/sticknstay-sticker-drop-voiceover.mp4` (the home page video) still shows the old designs. Replace it or remove it from the page.
- Logo and icon files and `app/opengraph-image.png` are brand files, not photos, and are kept.

## The original sticker library is back

`public/stickers/` (73 designs in 8 packs, plus `09-pop-culture/gta-vi-fridge-magnet.jpg`) and the six email sticker pictures in `public/email/` were restored. Products in the database that point at `/stickers/<pack>/<name>.webp` show these images again in the shop and cart, and the admin accepts both `/stickers/...` and `/products/...` paths. The login and order emails show the sticker pictures again.

The home, About and other pages still use the drawn placeholder art and the `public/products` slots. The GTA VI image shows Rockstar's logo and art; check you are allowed to sell it before listing it.
