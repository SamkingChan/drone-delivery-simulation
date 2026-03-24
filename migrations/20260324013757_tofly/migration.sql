/*
  Warnings:

  - You are about to drop the `DisasterSimulation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SystemState` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `updatedAt` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "SystemState_key_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "DisasterSimulation";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SystemState";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "SystemConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "weatherType" TEXT NOT NULL DEFAULT 'CLEAR',
    "windStrength" REAL NOT NULL DEFAULT 0.0,
    "dayNightCycle" REAL NOT NULL DEFAULT 12.0
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "patientAddress" TEXT NOT NULL,
    "medicineName" TEXT NOT NULL,
    "targetBuildingIndex" INTEGER NOT NULL DEFAULT 0,
    "targetFloor" INTEGER NOT NULL DEFAULT 1,
    "targetX" REAL NOT NULL DEFAULT 0,
    "targetY" REAL NOT NULL DEFAULT 0,
    "targetZ" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Order" ("createdAt", "id", "medicineName", "patientAddress", "status") SELECT "createdAt", "id", "medicineName", "patientAddress", "status" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
