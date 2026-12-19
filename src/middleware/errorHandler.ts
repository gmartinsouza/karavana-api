// HAHAHAHAHA EU SOU O GERENTE E EU MANDO NESSE SISTEMA 

import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import {ZodError} from 'zod'
import { AppError } from "../errors/AppError";

export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply){
    if(error instanceof AppError){
        return reply.status(error.statusCode).send({mensagem: error.message})
    }

    if(error instanceof ZodError){
        return reply.status(400).send({mensagem: error.issues[0]?.message})
        
    }

    if(error.statusCode && error.statusCode < 500){
        return reply.status(error.statusCode).send({mensagem: error.message})
    }

    request.log.error(error)
    return reply.status(500).send({mensagem: "erro interno do server"})
}

// PRECISO ENTENDER MELHOR O QUE ESSA PASTA É E COMO ELA FUNCIONA