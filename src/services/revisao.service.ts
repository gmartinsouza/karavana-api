import { AppError } from '../errors/AppError'
import { prisma } from '../lib/prisma'
import type { CriarRevisaoInput } from '../schemas/revisao.schema'
import { calcularStatusRevisao } from '../utils/calculos'
import { procurarVeiculoOuFalhar } from './veiculo.service'
import type { Revisao } from '../generated/prisma/client'

function comStatus(revisao: Revisao, kmAtual: number) {
    return { ...revisao, ...calcularStatusRevisao(revisao, kmAtual) }
}

async function procurarRevisaoOuFalhar(veiculoId: string, revisaoId: string) {
    const revisao = await prisma.revisao.findFirst({ where: { id: revisaoId, veiculoId } })
    if (!revisao) {
        throw new AppError("revisão não encontrada", 404)
    }
    return revisao
}

export async function listar(usuarioId: string, veiculoId: string) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, veiculoId)
    const revisoes = await prisma.revisao.findMany({ where: { veiculoId } })

    return revisoes
        .map((revisao) => comStatus(revisao, veiculo.kmAtual))
        .sort((a, b) => a.faltamKm - b.faltamKm)
}

export async function criar(usuarioId: string, veiculoId: string, dados: CriarRevisaoInput) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, veiculoId)

    const revisao = await prisma.revisao.create({
        data: {
            nome: dados.nome,
            intervaloKm: dados.intervaloKm,
            ultimaKm: dados.ultimaKm ?? veiculo.kmAtual,
            veiculoId,
        },
    })

    return comStatus(revisao, veiculo.kmAtual)
}

export async function marcarComoFeita(usuarioId: string, veiculoId: string, revisaoId: string) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, veiculoId)
    await procurarRevisaoOuFalhar(veiculoId, revisaoId)

    const revisao = await prisma.revisao.update({
        where: { id: revisaoId },
        data: { ultimaKm: veiculo.kmAtual },
    })

    return comStatus(revisao, veiculo.kmAtual)
}

export async function apagar(usuarioId: string, veiculoId: string, revisaoId: string) {
    await procurarVeiculoOuFalhar(usuarioId, veiculoId)
    await procurarRevisaoOuFalhar(veiculoId, revisaoId)

    await prisma.revisao.delete({ where: { id: revisaoId } })
}
