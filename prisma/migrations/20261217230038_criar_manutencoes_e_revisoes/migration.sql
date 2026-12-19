-- CreateEnum
CREATE TYPE "TipoManutencao" AS ENUM ('PECA', 'SERVICO');

-- CreateTable
CREATE TABLE "manutencoes" (
    "id" TEXT NOT NULL,
    "veiculoId" TEXT NOT NULL,
    "tipo" "TipoManutencao" NOT NULL,
    "descricao" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "km" INTEGER NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "oficina" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manutencoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "revisoes" (
    "id" TEXT NOT NULL,
    "veiculoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "intervaloKm" INTEGER NOT NULL,
    "ultimaKm" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "revisoes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "manutencoes" ADD CONSTRAINT "manutencoes_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revisoes" ADD CONSTRAINT "revisoes_veiculoId_fkey" FOREIGN KEY ("veiculoId") REFERENCES "veiculos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
