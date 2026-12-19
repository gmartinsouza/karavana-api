import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { buildApp } from '../src/app'
import { prisma } from '../src/lib/prisma'
import { limparBanco } from './helper'

const app = buildApp()

beforeAll(async () => {
    await app.ready()
})

afterAll(async () => {
    await app.close()
})

beforeEach(async () => {
    await limparBanco()
})

describe('POST /auth/registrar', () => {
    test('cadastra um usuário e não devolve a senha', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Ana', email: 'ana@email.com', senha: '123456' },
        })

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().nome).toBe('Ana')
        expect(resposta.json().id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
        expect(resposta.json()).not.toHaveProperty('senhaHash')
    })

    test('guarda a senha como hash, nunca a senha de verdade', async () => {
        await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Ana', email: 'ana@email.com', senha: '123456' },
        })

        const usuario = await prisma.usuario.findUnique({ where: { email: 'ana@email.com' } })

        expect(usuario?.senhaHash).not.toBe('123456')
        expect(usuario?.senhaHash).toStartWith('$2')
    })

    test('recusa e-mail repetido, mesmo com letra maiúscula', async () => {
        await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Ana', email: 'ana@email.com', senha: '123456' },
        })

        const resposta = await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Outra Ana', email: 'ANA@Email.com', senha: '123456' },
        })

        expect(resposta.statusCode).toBe(409)
    })

    test('recusa senha com menos de 6 caracteres', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Ana', email: 'ana@email.com', senha: '123' },
        })

        expect(resposta.statusCode).toBe(400)
    })
})

describe('POST /auth/login', () => {
    beforeEach(async () => {
        await app.inject({
            method: 'POST',
            url: '/auth/registrar',
            payload: { nome: 'Ana', email: 'ana@email.com', senha: '123456' },
        })
    })

    test('devolve um token com a senha certa', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: { email: 'ana@email.com', senha: '123456' },
        })

        expect(resposta.statusCode).toBe(200)
        expect(resposta.json().token).toBeString()
    })

    test('dá a mesma resposta para senha errada e e-mail que não existe', async () => {
        const senhaErrada = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: { email: 'ana@email.com', senha: 'errada' },
        })
        const emailInexistente = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: { email: 'ninguem@email.com', senha: 'errada' },
        })

        expect(senhaErrada.statusCode).toBe(401)
        expect(emailInexistente.statusCode).toBe(401)
        expect(senhaErrada.json().mensagem).toBe(emailInexistente.json().mensagem)
    })
})