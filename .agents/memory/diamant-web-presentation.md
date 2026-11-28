---
name: DIAMANT web presentation
description: Approved browser presentation and boundaries for PWA changes.
---

Treat the Axiom app as mobile-first: keep its five-tab bottom navigation fixed across member screens, except Team details, Coupons exchange/history, Change password, and Financial records, which intentionally hide the bar to match their supplied references. Use a viewport-locked scroll frame so page headers remain anchored while content scrolls inside the screen. Preserve the Products page's internal list scroll and other flow-specific scroll areas. Do not re-add the removed red floating chat shortcut or retired game shortcuts.

**Why:** The user chose the Products page's full-screen layout and internal scrolling behavior for routed screens, with stable headers; they also explicitly requested the bottom navigation and removal of the red chat and wheel floaters. The supplied Team details, Coupons, Change password, and Financial records references explicitly omit bottom navigation.

**How to apply:** Keep page scrolling inside the viewport frame, anchor each page's top header, and preserve the member navigation's fixed bottom placement with safe-area support. Do not render that bar on Team details, Coupons exchange/history, Change password, or Financial records. Keep the Products page header and category tabs stationary while only its product list scrolls. Avoid fixed-background effects, scroll-time card transforms, or heavy backdrop filters on scrolling pages. Preserve existing page palettes and payment-flow scroll behavior.

## Stable deposit interactions

Keep the deposit page visually stationary when buttons are tapped; do not scale or translate its controls during press animations. Keep only the bottom clearance needed for the fixed navigation and safe area; avoid stacked excess padding after the final deposit section.

**Why:** the user explicitly said the deposit page should not move or bounce when tapped and later asked to reduce the large blank space at its bottom.

**How to apply:** Scope no-transform press behavior to deposit-page buttons so other app interactions remain unchanged. Account for the app shell's PWA navigation reserve before adding page-level bottom padding.

## International deposit palette

Keep the international deposit screens aligned with the supplied compact mobile reference and DIAMANT's navy, blue, and violet palette. Do not recolor these screens green.

**Why:** The user explicitly corrected the green treatment; the reference and existing DIAMANT interface use dark navy/blue surfaces and violet accents.

**How to apply:** Preserve the deposit steps and payment behavior while styling the method list and payment details with the navy-to-blue surfaces, white text, blue copy accent, and violet primary action.

## Member dashboard and secondary menu

The member homepage follows the user's supplied mobile-dashboard direction, adapted to Axiom and limited to existing balances, team/referral statistics, and the personal invitation link. Keep the four referral levels and existing account actions. Move company presentation, video, partner information, and member browsing out of the dashboard and into the existing account menu. Do not add unsupported structures or fabricated member activity, customer identities, or global totals.

**Why:** The user replaced the previous home-page direction with a dashboard reference and explicitly chose to put secondary content in the existing menu. The old feed contained sample activity rather than verified live events.

**How to apply:** Use only the app's established account, team, and referral data; preserve the existing navigation, support entry, admin-managed banner, and all supported translations. Do not add new business features or invent metrics.

## Horizontal navigation palette

Keep the member bottom navigation background at `linear-gradient(110deg, rgba(11, 18, 53, .98), rgba(35, 25, 82, .98))`.

**Why:** The user asked to restore this original horizontal navigation color after a brighter violet/navy treatment was applied.

**How to apply:** Preserve both gradient stops when updating the member bottom navigation; adjust icons or labels separately without changing its background.

## Homepage banner and administration

The homepage banner and the account ("Moi") banner are separate admin-managed image lists. Admins can add, replace, reorder, and remove images in each list independently. The homepage defaults to the four supplied mining photos; the account banner keeps its existing team photos by default.

**Why:** The user wants both banners editable from administration without changes to one affecting the other, and clarified that the mining photos belong only on the homepage.

**How to apply:** Keep independent settings for the two lists, preserve each banner's own fallback images, and treat an explicitly saved empty list as hidden rather than restoring defaults.

## Account-banner photo sourcing

The DIAMANT profile carousel uses the user's real team photos; do not reintroduce the previously generated 3D diamond posters there unless the user asks. Preserve supplied photos as photographs and keep their original files unchanged.

**Why:** The user explicitly changed the profile-carousel direction to use the real uploaded team images and remove the 3D posters.

**How to apply:** Use optimized copies for the profile carousel, retain the source uploads, and preserve each photo's natural aspect ratio so people or groups are not cropped. Keep the account banner controls separate from the homepage banner controls.

## Profile VIP card

Keep the card's next-level amount tied to the configured price of the next active VIP product; do not hardcode the screenshot's example amount. Keep its white bar as a full decorative line, not a numerical progress claim.

**Why:** The VIP threshold is controlled by the product catalog and can change, while the screenshot's 3000 is only an example of the desired text and style. VIP is based on discrete product levels, so the card has no continuous progress value to show.

**How to apply:** Match the visible copy and visual treatment, but calculate the amount from the next product's configured price and keep the current VIP label dynamic.

## Floating support tap handling

For draggable fixed support buttons, pointer-up should only finish the drag. Navigate from the completed click and suppress clicks after a drag; do not navigate before a mobile tap has fully completed.

**Why:** Navigating during pointer-up can let the phone's synthesized click land on a help-page card beneath the floating button, sending the user into a deposit report instead of the help center.

**How to apply:** Use pointer events only to move or cancel the drag, then handle click versus drag separately. Verify with touch emulation at a phone viewport that a tap opens the help center and dragging does not navigate.

## Public service page removal

The public customer-service landing page and top-right customer-service shortcuts on member-page headers are retired. Keep language controls and use the configured Telegram link for the floating support button; hide it until a valid Telegram link is configured. Retire the in-app member chat and admin inbox, disable new in-app messages and uploads, and preserve existing conversations and attachments.

**Why:** The user first removed the public Service page and top-right shortcut, then chose Telegram instead of the in-app support service and asked to remove both member and admin chat interfaces while keeping the history.

**How to apply:** Keep the support-link settings available for the Telegram URL and target selection. Do not restore the in-app chat or delete its stored conversations or files unless the user separately requests it.