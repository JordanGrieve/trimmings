-- The staff profile columns of online sessions. The app is offline-only and never
-- wrote them (app/lib/db-session-storage.ts); they left schema.prisma in the release
-- before this one, so no running version selects them any more. We keep no staff
-- names or emails (privacy policy).
ALTER TABLE "Session"
  DROP COLUMN "userId",
  DROP COLUMN "firstName",
  DROP COLUMN "lastName",
  DROP COLUMN "email",
  DROP COLUMN "accountOwner",
  DROP COLUMN "locale",
  DROP COLUMN "collaborator",
  DROP COLUMN "emailVerified";
