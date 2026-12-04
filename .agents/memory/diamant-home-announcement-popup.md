---
name: BIT CAPITAL home announcement retirement
description: The home announcement popup is retired from the app and admin UI.
---

Do not reintroduce the home announcement popup on the member home or in Admin > Settings / Admin > Content. Permanently remove its legacy setting rows from the app database and never seed them again; do not change unrelated settings or financial data.

**Why:** the user explicitly asked to remove the popup and its saved settings permanently.

**How to apply:** keep the popup unrendered and unavailable for editing, and delete only its dedicated legacy setting keys. Preserve unrelated dialogs, notifications, support messages, and financial records.
