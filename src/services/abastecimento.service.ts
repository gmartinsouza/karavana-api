import { AppError } from '../errors/AppError'
import { prisma } from '../lib/prisma'
import type { CriarAbastecimentoInput } from '../schemas/abastecimento.schema'
import { calcularValorTotal } from '../utils/calculos'
import { procurarVeiculoOuFalhar } from './veiculo.service'

export async function listar(usuarioId: string, veiculoId: string) {
    await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    return prisma.abastecimento.findMany({
        where: { veiculoId },
        orderBy: { km: 'desc' },
    })
}

export async function criar(usuarioId: string, veiculoId: string, dados: CriarAbastecimentoInput) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    const ultimo = await prisma.abastecimento.findFirst({
        where: { veiculoId },
        orderBy: { km: 'desc' },
    })

    if (ultimo && dados.km <= ultimo.km) {
        throw new AppError(`o km deve ser maior que o do último abastecimento (${ultimo.km} km)`, 400)
    }

    const valorTotal = calcularValorTotal(dados.litros, dados.precoLitro)

    return prisma.$transaction(async (tx) => {
        const abastecimento = await tx.abastecimento.create({
            data: {
                ...dados,
                data: new Date(dados.data),
                valorTotal,
                veiculoId,
            },
        })

        if (dados.km > veiculo.kmAtual) {
            await tx.veiculo.update({ where: { id: veiculoId }, data: { kmAtual: dados.km } })
        }

        return abastecimento
    })
}

export async function apagar(usuarioId: string, veiculoId: string, abastecimentoId: string) {
    await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    const abastecimento = await prisma.abastecimento.findFirst({ where: { id: abastecimentoId, veiculoId } })
    if (!abastecimento) {
        throw new AppError("abastecimento não encontrado", 404)
    }

    await prisma.abastecimento.delete({ where: { id: abastecimentoId } })
}
