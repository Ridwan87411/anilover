ALTER TABLE "User"
ADD COLUMN "canBuy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "canSell" BOOLEAN NOT NULL DEFAULT false;

UPDATE "User" SET "canBuy" = true WHERE "role" = 'BUYER';
UPDATE "User" SET "canSell" = true WHERE "role" = 'SELLER';
