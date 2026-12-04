---
name: DIAMANT Telegram links
description: Admin-configured Telegram support and official channel buttons, plus the old chat archive.
---

Use Telegram instead of the internal member/admin support chat. The floating support button should open the configured Telegram URL and stay hidden until a valid Telegram URL is saved. Keep the existing conversations and attachments as an archive; do not accept new in-app messages or uploads.

At the bottom of the member menu, provide Service client and official Telegram channel actions. Read their URLs and enabled/type settings from Admin > Settings; never hard-code the destinations. Keep the channel action visible when enabled as Telegram even if its URL is missing or invalid, but render it disabled until a valid URL exists. Hide it when disabled or configured for another network.

**Why:** The user chose Telegram as the future support channel and requested both internal chat interfaces be removed without deleting its history.

**How to apply:** Keep the admin support and channel link settings available and wire public buttons to them. A missing channel URL must not hide its menu row or icon; do not make it clickable without a valid destination. Do not delete old support messages or files unless the user separately asks.
