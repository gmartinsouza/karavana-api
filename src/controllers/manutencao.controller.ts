import type { FastifyReply, FastifyRequest } from 'fastify'
import * as manutencaoService from '../services/manutencao.service'
import { criarManutencaoSchema, manutencaoParamsSchema } from '../schemas/manutencao.schema'
import { veiculoIdParamsSchema } from '../schemas/comum.schema'

export async function listar(request: FastifyRequest) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    return { manutencoes: await manutencaoService.listar(request.user.id, veiculoId) }
}

export async function criar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    const dados = criarManutencaoSchema.parse(request.body)
    const manutencao = await manutencaoService.criar(request.user.id, veiculoId, dados)
    return reply.status(201).send(manutencao)
}

export async function apagar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId, manutencaoId } = manutencaoParamsSchema.parse(request.params)
    await manutencaoService.apagar(request.user.id, veiculoId, manutencaoId)
    return reply.status(204).send()
}
