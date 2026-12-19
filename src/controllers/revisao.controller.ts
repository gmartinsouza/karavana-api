import type { FastifyReply, FastifyRequest } from 'fastify'
import * as revisaoService from '../services/revisao.service'
import { criarRevisaoSchema, revisaoParamsSchema } from '../schemas/revisao.schema'
import { veiculoIdParamsSchema } from '../schemas/comum.schema'

export async function listar(request: FastifyRequest) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    return { revisoes: await revisaoService.listar(request.user.id, veiculoId) }
}

export async function criar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId } = veiculoIdParamsSchema.parse(request.params)
    const dados = criarRevisaoSchema.parse(request.body)
    const revisao = await revisaoService.criar(request.user.id, veiculoId, dados)
    return reply.status(201).send(revisao)
}

export async function marcarComoFeita(request: FastifyRequest) {
    const { veiculoId, revisaoId } = revisaoParamsSchema.parse(request.params)
    return revisaoService.marcarComoFeita(request.user.id, veiculoId, revisaoId)
}

export async function apagar(request: FastifyRequest, reply: FastifyReply) {
    const { veiculoId, revisaoId } = revisaoParamsSchema.parse(request.params)
    await revisaoService.apagar(request.user.id, veiculoId, revisaoId)
    return reply.status(204).send()
}
