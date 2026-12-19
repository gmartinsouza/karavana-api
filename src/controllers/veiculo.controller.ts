import * as veiculoService from '../services/veiculo.service'
import type { FastifyRequest, FastifyReply } from 'fastify'

import { criarVeiculoSchema,editarVeiculoSchema, veiculoParamsSchema } from '../schemas/veiculo.schema'


export async function listar(request: FastifyRequest){
    return{
        veiculos: await veiculoService.listarVeiculos(request.user.id)
    }
}

export async function buscarPorId(request: FastifyRequest){
    const {id} =  veiculoParamsSchema.parse(request.params)
    return veiculoService.buscarVeiculoPorId(request.user.id, id)
}

export async function criar(request: FastifyRequest, reply: FastifyReply){
    const dados = criarVeiculoSchema.parse(request.body)
    const veiculo = await veiculoService.criarVeiculo(request.user.id, dados)
    return reply.status(201).send(veiculo)
}

export async function editar(request: FastifyRequest, reply: FastifyReply){
    const {id} = veiculoParamsSchema.parse(request.params)
    const dados = editarVeiculoSchema.parse(request.body)
    return veiculoService.editar(request.user.id, id, dados)
}

export async function apagar(request: FastifyRequest, reply: FastifyReply){
    const {id} = veiculoParamsSchema.parse(request.params)
    await veiculoService.apagar(request.user.id, id)
    return reply.status(204).send()
}

