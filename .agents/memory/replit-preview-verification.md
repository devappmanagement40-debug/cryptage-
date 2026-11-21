---
name: Replit preview verification
description: Avoid false confirmation when the local app renders but the Replit development URL is unavailable.
---

When diagnosing a black or stale Replit preview, test the exact current `REPLIT_DEV_DOMAIN` URL from outside the local preview, including the page and its JavaScript entry. A local browser screenshot alone does not prove the user's link is healthy. Inspect the `Start application` logs for Node heap exhaustion; restarting only restores service temporarily if the process still reaches its memory limit. Prefer checking the current assigned dev-domain value over reusing a URL copied from an older screenshot.

**Why:** The app rendered locally while its external preview returned 502 after the Node process exhausted its 4 GB heap. The earlier unprefixed host also returned 404, so local rendering and an old link gave misleading signals.

**How to apply:** Verify the current external page and module requests return 200, check the workflow remains running, and treat an anonymous `/api/auth/me` 401 as expected only when the public login page visibly renders.
