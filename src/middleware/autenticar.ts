// SEGURANÇA DA PORTA

import type { FastifyRequest } from "fastify";
import { AppError } from "../errors/AppError";
import {prisma} from '../lib/prisma'

export async function autenticar(request: FastifyRequest){
    try{
        await request.jwtVerify()
    }catch{
        throw new AppError("token ausente ou expirado",401)
    }

    const usuario = await prisma.usuario.findUnique({where: {id: request.user.id}})
    if(!usuario){
        throw new AppError("sua sessão não é mais valida, tente fazer login novamenre", 401)
    }
}