# Moderation page

`/admin/moderation` lists what people reported in the app. It uses the site's admin sign-in and the service key;
no app account can read or write any of it.

- **Database:** migrations `065_report_moderation.sql` and `066_account_enforcement.sql` in the app repo (`report_cases`,
  `close_report()`, `lift_action()`). They must be live first.
- **Alert:** the database calls `POST /api/reports/notify` every five minutes while there are reports nobody was told of.
  The route emails admin@bumpsetcut.com and marks them. A failed email is tried again.
- **Closing a report** closes every open report of the same thing: no violation, handled another way, or deleted.
  Deleting removes the files first, then the post, comment or message, and records the reason. It can't be undone.
- **The account:** with either of the last two, someone can be warned, suspended (1, 7 or 30 days) or banned. The usual order is
  warning, 7 days, 30 days, ban; threats, sexual content and anything endangering a child can go straight to a ban. The app tells
  them the reason, never who reported. The database enforces it.
- **Appeals** come to support@bumpsetcut.com within 30 days. "Take back" undoes a warning, suspension or ban, not a
  deletion. If the banned account is gone, use the address the person appeals from.
- **Only the owner's own files** are ever opened or deleted (`ownFile()` in `lib/reports.ts`), because the addresses on a post
  come from the app of whoever posted it.
- **Server actions** are public endpoints: each admin action starts with `requireAdmin()` (`lib/admin.ts`), because the
  middleware alone does not protect it.
- **Illegal content:** don't delete it before it is reported to the authorities.
