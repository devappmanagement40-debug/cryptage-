---
name: BIT CAPITAL Google account linking
description: Account-linking and signup rules for Google authentication.
---

Google may sign in to an account only after its provider identity has been linked. Never link accounts automatically by email alone; the member must first authenticate to the existing account and then link Google. For a new Google account, ask the member to choose a country after Google verifies the email.

**Why:** the user chose existing-account authentication before linking and country selection after Google authorization.

**How to apply:** preserve these rules in OAuth callbacks and signup changes; only accept verified Google email identities.
