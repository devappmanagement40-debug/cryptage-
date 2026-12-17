---
name: BIT CAPITAL Google account linking
description: Account-linking and signup rules for Google authentication.
---

Google may sign in to an account only after its provider identity has been linked. Never link accounts automatically by email alone; the member must first authenticate to the existing account and then link Google. For a new Google signup, create the account directly after Google verifies the email, using the configured default country without asking the member to select one.

**Why:** the user chose existing-account authentication before linking and later asked for automatic Google signup using the app’s default country.

**How to apply:** preserve these rules in OAuth callbacks and signup changes; only accept verified Google email identities and use `DEFAULT_AUTH_COUNTRY_CODE` for new Google accounts.
