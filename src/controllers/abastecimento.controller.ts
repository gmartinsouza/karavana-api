import type { FastifyReply, FastifyRequest } from 'fastify'
import * as abastecimentoService from '../services/abastecimento.service'
import { abastecimentoParamsSchema, criarAbastecimentoSchema } from '../schemas/abastecimento.schema'
import { veiculoIdParamsSchema } from '../schemas/comum.schema'

export async function listar(request: FastifyRequest) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    return { abastecimentos: await abastecimentoService.listar(request.user.id, veiculoId) }
}

export async function criar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    const dados = criarAbastecimentoSchema.parse(request.body)
    const abastecimento = await abastecimentoService.criar(request.user.id, veiculoId, dados)
    return reply.status(201).send(abastecimento)
}

export async function apagar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId, abastecimentoId } = abastecimentoParamsSchema.parse(request.params)
    await abastecimentoService.apagar(request.user.id, veiculoId, abastecimentoId)
    return reply.status(204).send()
}
