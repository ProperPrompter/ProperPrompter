-- AlterTable
ALTER TABLE "Reaction" ADD COLUMN "tags" TEXT;

-- CreateTable
CREATE TABLE "ReactionCharacter" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reactionId" INTEGER NOT NULL,
    "characterId" INTEGER NOT NULL,
    CONSTRAINT "ReactionCharacter_reactionId_fkey" FOREIGN KEY ("reactionId") REFERENCES "Reaction" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ReactionCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ReactionCharacter_reactionId_characterId_key" ON "ReactionCharacter"("reactionId", "characterId");
