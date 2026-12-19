import type { FastifyInstance } from "fastify";
import {prisma} from '../src/lib/prisma'

if(!process.env.DATABASE_URL?.includes("teste")){
    throw new Error("os testes só rodam em um banco de dados chamado de teste, veja mió os nomes")
}

export async function limparBanco() {
    await prisma.abastecimento.deleteMany()
    await prisma.manutencao.deleteMany()
    await prisma.revisao.deleteMany()
    await prisma.veiculo.deleteMany()
    await prisma.usuario.deleteMany()
}

export async function criarUsuarioELogar(app: FastifyInstance, nome: string, email: string) {
    await app.inject({
        method: "POST",
        url: "/auth/registrar",
        payload: {nome, email, senha: "123456789"},
    })

    const resposta = await app.inject({
        method: 'POST',
        url: "/auth/login",
        payload: {email, senha: "123456789"}
    })

    return { authorization: `Bearer ${resposta.json().token}`}
}