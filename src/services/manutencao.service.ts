import { AppError } from '../errors/AppError'
import { prisma } from '../lib/prisma'
import type { CriarManutencaoInput } from '../schemas/manutencao.schema'
import { procurarVeiculoOuFalhar } from './veiculo.service'

export async function listar(usuarioId: string, veiculoId: string) {
    await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    return prisma.manutencao.findMany({
        where: { veiculoId },
        orderBy: { data: 'desc' },
    })
}

export async function criar(usuarioId: string, veiculoId: string, dados: CriarManutencaoInput) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    return prisma.$transaction(async (tx) => {
        const manutencao = await tx.manutencao.create({
            data: {
                ...dados,
                data: new Date(dados.data),
                veiculoId,
            },
        })

        if (dados.km > veiculo.kmAtual) {
            await tx.veiculo.update({ where: { id: veiculoId }, data: { kmAtual: dados.km } })
        }

        return manutencao
    })
}

export async function apagar(usuarioId: string, veiculoId: string, manutencaoId: string) {
    await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    const manutencao = await prisma.manutencao.findFirst({ where: { id: manutencaoId, veiculoId } })
    if (!manutencao) {
        throw new AppError("manutenção não encontrada", 404)
    }

    await prisma.manutencao.delete({ where: { id: manutencaoId } })
}
