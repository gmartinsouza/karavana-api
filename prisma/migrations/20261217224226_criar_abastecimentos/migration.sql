-- CreateTable
CREATE TABLE "abastecimentos" (
    "id" TEXT NOT NULL,
    "veiculoId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "litros" DECIMAL(7,3) NOT NULL,
    "precoLitro" DECIMAL(6,3) NOT NULL,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "km" INTEGER NOT NULL,
    "posto" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "abastecimentos_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "abastecimentos" ADD CONSTRAINT "abastecimentos_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
