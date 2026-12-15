-- AlterTable
ALTER TABLE "MembershipApplication" ADD COLUMN     "contactConsent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "directoryConsent" BOOLEAN NOT NULL DEFAULT false;
