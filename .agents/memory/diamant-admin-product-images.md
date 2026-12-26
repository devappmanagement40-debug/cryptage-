---
name: DIAMANT admin-managed product images
description: Keep catalog product images editable in the administration panel and out of hardcoded source mappings.
---

Catalog images belong to each product record and remain editable in the admin panel; do not map visuals to product IDs or categories in client code. When an admin omits an image, generate a branded SVG on the Plesk server from the product name and its saved accent color. Derive a repeatable varied starting color from each product name, save it in the product record, and expose a color picker plus an automatic-color reset in admin. Keep uploaded images replaceable. Replit preview and Plesk share a database, so do not save generated file URLs from development; generate and persist those files only on the published Plesk server. Homepage “Popular Products” must use the same product card as the catalog, including its image, color, details, and layout.

**Why:** The user now wants products without uploaded images to receive matching automatic artwork, with varied colors that remain editable in the admin panel.

**How to apply:** Keep one shared product visual across the catalog, purchased-product cards, and admin previews. Store generated SVG files beside existing public product uploads so Plesk serves them after builds. If an admin changes a generated product's name or color, regenerate its server asset; custom uploaded images remain untouched.
