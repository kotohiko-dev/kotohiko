# The "Coming next" email list

The form on the home page stores an email address and a route in the D1 table
`interest`. Signing in is not required, and the rows are not linked to Kotohiko
accounts, so deleting an account does not remove them.

## Delete an address on request

When someone asks at privacy@kotohiko.com to have their email removed, delete
every route for that address, then check that nothing is left:

```sh
npx cf d1 query <database-id> --sql \
  "DELETE FROM interest WHERE email = ?1" --params "someone@example.com"
npx cf d1 query <database-id> --sql \
  "SELECT count(*) AS n FROM interest WHERE email = ?1" --params "someone@example.com"
```

Addresses are stored in lowercase, so lowercase the address first. Reply to the
person once `n` is 0.

## When a route opens

1. Select the addresses that picked the route.
2. Send one email about the route through Cloudflare, as the Privacy Policy says.
3. Delete the rows for that route.
