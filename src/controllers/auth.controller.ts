import type { FastifyReply, FastifyRequest } from "fastify";
import * as authService from '../services/auth.service'
import { loginSchema, registrarSchema } from "../schemas/auth.schema";



export async function registrar(request: FastifyRequest, reply: FastifyReply){
    const dados = registrarSchema.parse(request.body)
    const usuario = await authService.registrar(dados)
    return reply.status(201).send(usuario)
}

export async function login(request: FastifyRequest, reply: FastifyReply){
    const dados = loginSchema.parse(request.body)
    const usuario = await authService.login(dados)
    const token = await reply.jwtSign({id: usuario.id}, {expiresIn: '1d'})
    // faz o crachá e carimba com o jwt secret 

    return {token, usuario}
}

/** a resposta do login fica assim 
 * {
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": { "id": "71bf62d0-1d93-48f3-8df1-52eeda038267", "nome": "Ana", "email": "ana@email.com" }
}
 */