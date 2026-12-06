---
name: Production connection startup safety
description: Credential changes can restart the app; verify startup side effects before reconnecting.
---

Updating a database secret or workflow configuration can restart the application automatically. A stopped workflow may start again after an environment change.

**Why:** A previous secret/configuration change restarted the managed workflow, so database initialization can happen earlier than an operator expects.

**How to apply:** Before changing database secrets or restarting, inspect startup migrations, seeding, and scheduled jobs. Verify the active database identity before any production data change.