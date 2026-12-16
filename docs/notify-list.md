# The "Coming next" email list

The form on the home page stores an email address and a route in the D1 table
`interest`. Signing in is not required, and the rows are not linked to Kotohiko
accounts, so deleting an account does not remove them.

When Turnstile is set up, the form must pass its bot check first. Each signup gets a confirmation email through Resend. Opening the link sets
`confirmed_at`. Rows that are not confirmed within 7 days are deleted by the
daily cron, and only confirmed rows count in `/api/status` or get the email
about a route.

## Delete an address on request

When someone asks at privacy@kotohiko.com to have their email removed, delete
every route for that address, then check that nothing is left. Read the
address into a variable instead of pasting it into the command, so the shell
never runs anything inside it:

```sh
read -r EMAIL
EMAIL=$(node -p 'process.argv[1].trim().toLowerCase()' -- "$EMAIL")
npx cf d1 query <database-id> --sql \
  "DELETE FROM interest WHERE email = ?1" --params="$EMAIL"
npx cf d1 query <database-id> --sql \
  "SELECT count(*) AS n FROM interest WHERE email = ?1" --params="$EMAIL"
```

The `node` line lowercases the address the same way the form does, including
letters outside ASCII, which SQLite's `lower()` leaves alone. Keep `=` in
`--params=`, so an address that starts with `-` is not read as an option.

Reply to the person once `n` is 0.

## When a route opens

Sending is not built yet. It will be code, not manual steps, and it must:

- Stop taking signups for the route before it starts, by removing it from
  `ROUTES` in `src/landing.ts` and deploying.
- Send only to rows with `confirmed_at` set.
- Check that each address's row still exists right before sending to it, so a
  removal made after the list was read is respected.
- Send each email with an idempotency key made from the address and the route,
  so a retry after a crash does not send a second email. Resend keeps
  idempotency keys for 24 hours, so finish a retry within a day.
- Delete the row as soon as its email is accepted.
