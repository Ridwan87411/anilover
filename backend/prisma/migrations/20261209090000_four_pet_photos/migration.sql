ALTER TABLE "PetListing"
ADD COLUMN "imageUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "PetListing"
SET "imageUrls" = ARRAY["imageUrl"]
WHERE cardinality("imageUrls") = 0;
