---
name: DIAMANT admin-managed product images
description: Products without a custom image get the foil-pack look of Starter/Advanced/Elite, tinted with an editable color.
---

A product without an uploaded image shows the BIT CAPITAL 3D foil pack (same artwork as Starter), tinted in the browser with the product's editable color and labelled with its name. Custom uploads and the existing Starter/Advanced/Elite images stay unchanged.

**Why:** The user rejected two substitutes (flat vector artwork, then phone/car photos) and showed glossy collectible card packs in several colors as the intended look.

**How to apply:** Keep the pack as the only default on every product view. Render it client-side so no server-specific files are written to the database that Replit and Plesk share.
