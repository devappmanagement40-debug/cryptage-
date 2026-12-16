---
name: GitHub push redirect
description: Replit's configured GitHub proxy and the repository move notice.
---

The project instructions specify pushing to `devappmanagement40-debug/Deva`. Replit's `origin` is an internal GitHub proxy for that repository. A push to `main` succeeded, while GitHub announced that the repository moved to `https://github.com/devappmanagement40-debug/cryptage-.git`.

**Why:** The move notice suggests the collaborator-visible destination may be stale, but the configured proxy completed the push. Changing the remote or project instructions without confirming the intended destination could send future changes to the wrong repository.

**How to apply:** Use the configured Replit proxy unless the user or project instructions change. Verify the intended destination before updating the remote or `replit.md`.
