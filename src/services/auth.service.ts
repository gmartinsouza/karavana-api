import bcrypt from 'bcryptjs'

import { AppError } from '../errors/AppError'
import { prisma } from '../lib/prisma'
import type { LoginInput, RegistrarInput } from '../schemas/auth.schema'

export async function registrar(dados: RegistrarInput){
    const jaExiste = await prisma.usuario.findUnique({where: {email: dados.email}})

    if(jaExiste){
        throw new AppError("já existe um usuário com esse email",409)
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10)
    // o 10 é o custo para criar o hash
    // já grava o usuário com o seu hash 

    const usuario = await prisma.usuario.create({
        data: {nome: dados.nome, email: dados.email, senhaHash}
    })


    return {id: usuario.id, nome: usuario.nome, email: usuario.email}

}



export async function login(dados: LoginInput){
    const usuarioLogin = await prisma.usuario.findUnique({where: {email: dados.email}})
    if(!usuarioLogin){
        throw new AppError("Email ou senha incorretos",401)
    }

    const senhaCerta = await bcrypt.compare(dados.senha, usuarioLogin.senhaHash)
    if(!senhaCerta){
        throw new AppError("Email ou senha incorretos",401)
    }

    return {id: usuarioLogin.id, nome: usuarioLogin.nome, email: usuarioLogin.email}

}

