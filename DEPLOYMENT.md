# Türkçe Plus launch checklist

## Before the first production deploy

1. Create a managed PostgreSQL database and keep a separate database for preview deployments.
2. Add `DATABASE_URL` to the matching Vercel environment. Use the provider's production connection string and keep it out of Git, logs, and client-side variables.
3. Confirm the deployment branch points to `Masouma96/turkce-plus` and use `npm ci` for install, `npm run build` for build, and the default Next.js output for deployment.
4. Apply committed Prisma migrations to the production database with `npx prisma migrate deploy` from a trusted release environment before sending traffic.
5. For a brand-new database only, run `npm run db:seed` once after migrations. The seed checks that A1 through C2 each have a published path with playable required lessons. Do not run it as a routine content deployment without reviewing the seed changes first.
6. Run `npm run typecheck` and `npm run lint` before promoting the deployment.

## After deployment

- Open the home page in Dari/Persian and English, then check RTL and LTR layouts on a narrow phone and desktop viewport.
- Verify account registration, sign in, sign out, lesson exercise saves, and progress sync from a guest session.
- Finish one lesson and confirm its vocabulary appears in review. Review an item with Again, Good, and Easy and confirm its next-review date changes.
- Check a published path at A1, A2, B1, B2, C1, and C2. Verify lesson audio, the alphabet practice controls, and both games.
- Review Vercel logs for database connection failures and confirm the production database is not shared with previews.

## Environment and secrets

The current application reads `DATABASE_URL`. Password hashes and session tokens are generated with Node.js crypto; there is no separate `AUTH_SECRET` setting today. Never copy a local `.env` into Vercel or commit a real database URL. The placeholder format is in `.env.example`.
