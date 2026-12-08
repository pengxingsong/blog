-- CreateEnum
CREATE TYPE "MenuScope" AS ENUM ('front', 'admin');

-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN "scope" "MenuScope" NOT NULL DEFAULT 'front';

-- CreateIndex
CREATE INDEX "MenuItem_scope_idx" ON "MenuItem"("scope");