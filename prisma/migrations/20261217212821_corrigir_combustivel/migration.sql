/*
  Warnings:

  - Changed the type of `combustivel` on the `veiculos` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "veiculos" DROP COLUMN "combustivel",
ADD COLUMN     "combustivel" "Combustivel" NOT NULL;
