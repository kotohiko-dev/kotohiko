# The "Coming next" email list

The form on the home page stores an email address and a route in the D1 table
`interest`. Signing in is not required, and the rows are not linked to Kotohiko
accounts, so deleting an account does not remove them.

## Delete an address on request

When someone asks at privacy@kotohiko.com to have their email removed, delete
every route for that address, then check that nothing is left. Read the
address into a variable instead of pasting it into the command, so the shell
never runs anything inside it:

```sh
read -r EMAIL
npx cf d1 query <database-id> --sql \
  "DELETE FROM interest WHERE email = lower(?1)" --params "$EMAIL"
npx cf d1 query <database-id> --sql \
  "SELECT count(*) AS n FROM interest WHERE email = lower(?1)" --params "$EMAIL"
```

Reply to the person once `n` is 0.

## When a route opens

1. Remove the route from `ROUTES` in `src/landing.ts` and deploy, so the form
   stops taking new signups for it.
2. Select the addresses that picked the route.
3. For each address, send one email about the route, and right after it is
   sent, delete that address's row for the route. If sending stops halfway,
   the rows left are the people not yet told. Select again before you resume,
   and never reuse an old list, so removals made in between are respected.
