-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Sponsored" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "brand" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "tweetUrl" TEXT,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "retweets" INTEGER NOT NULL DEFAULT 0,
    "replies" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Sponsored" ("brand", "createdAt", "description", "id", "imageUrl", "likes", "replies", "retweets", "title", "tweetUrl", "updatedAt") SELECT "brand", "createdAt", "description", "id", "imageUrl", "likes", "replies", "retweets", "title", "tweetUrl", "updatedAt" FROM "Sponsored";
DROP TABLE "Sponsored";
ALTER TABLE "new_Sponsored" RENAME TO "Sponsored";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
