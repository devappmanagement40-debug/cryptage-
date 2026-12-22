---
name: DIAMANT product sections
description: Existing storefront section rules and the standalone VIP-offer type.
---

Existing product categories remain Stability, Wellness, and Activity, with French labels Explore, Parcours, and Offres. A separate VIP type is used for standalone VIP offers; it does not replace or rewrite the existing categories. Products belong to exactly one category; legacy products marked “all” belong in Stability. Buying Parcours or Offres requires an active Explore holding, including an active admin-assigned holding. Explore catalog cycles are 150 days. All new user purchases credit gains after each complete 24-hour period from purchase; existing purchases retain their purchase-time schedule, and admin-assigned products retain the legacy category schedule. Offres launch weekly, have limited purchase counts, and may have higher returns subject to their terms; never present returns as guaranteed.

VIP ranks are awarded by personal paid Parcours purchases and standalone VIP offers, following catalog order: the first eligible product awards VIP1 without a prior rank; later products award the next rank, up to VIP7. Standalone VIP offers do not require an active Explore product; Parcours and Offres retain their existing Explore prerequisite. Personal paid USDT purchases count toward each Parcours product’s admin-configured cumulative investment requirement; Explore and Offres do not award VIP. Free and admin-assigned products do not count. Parcours products after the first require the preceding VIP rank and may impose a higher configured minimum. The account progress bar tracks cumulative personal investment against the next Parcours product’s requirement. Customer product cards do not display VIP rank or investment thresholds; explain requirements in the purchase flow and enforce them in server storage. Do not use legacy global `vipNMinInvestmentUsdt` settings for rank awards or Parcours purchase requirements.

Product cards retain catalog order, not VIP-rank order. Newly added products are appended after existing products; equal sort positions use creation order as a stable tie-breaker.

FAQ copy remains admin-editable.

**Why:** The user chose purchasable standalone VIP offers and clarified that the new VIP type is only for those offers. They later changed the payout timing for new user purchases of all types while preserving the terms of existing purchases.

**How to apply:** Keep the existing category values and rules stable. Normalize legacy “all” or missing catalog types to Stability. Enforce the Explore prerequisite for Parcours and Offres only; standalone VIP offers bypass it. Snapshot the daily payout mode only on new user purchases; keep old purchase snapshots and admin-assigned products on their legacy schedule. Count confirmed personal paid USDT purchases toward Parcours investment requirements, excluding free and admin-assigned purchases. Award ranks from paid Parcours or VIP purchases in stable catalog order; later products require the preceding rank plus any stronger configured requirement. Ignore legacy global VIP threshold settings. Keep catalog display order stable between customer and admin views; existing purchases retain their stored terms and rank snapshots.

The Investment catalog remains the default category, and retired legacy categories stay hidden. Placement is a separate, admin-selectable catalog; its products appear only on the Placement shopping page and use the same purchase flow as VIP. Existing products and purchase snapshots must not be reclassified when an admin edits or creates a product.

**Why:** The user later clarified that Placement must be a distinct category of purchasable products, independently configured in admin and displayed like VIP. Earlier removal of legacy category controls still applies to those retired categories.

**How to apply:** Keep legacy product types and VIP settings in data and purchase logic. Let admins select Investment or Placement for each product. Filter customer catalogs by that selection, exclude Placement items from VIP, preserve old purchase snapshots, and retain the existing financial validations and debit order.