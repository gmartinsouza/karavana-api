import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { buildApp } from '../src/app'
import { criarUsuarioELogar, limparBanco } from './helper'

const app = buildApp()

let ana: { authorization: string }
let beto: { authorization: string }

const gol = {
    marca: 'Volkswagen',
    modelo: 'Gol',
    ano: 2015,
    placa: 'abc-1d23',
    combustivel: 'FLEX',
    kmAtual: 50000,
}

beforeAll(async () => {
    await app.ready()
})

afterAll(async () => {
    await app.close()
})

beforeEach(async () => {
    await limparBanco()
    ana = await criarUsuarioELogar(app, 'Ana', 'ana@email.com')
    beto = await criarUsuarioELogar(app, 'Beto', 'beto@email.com')
})

async function criarVeiculo(dono: { authorization: string }, dados: object = gol) {
    const resposta = await app.inject({ method: 'POST', url: '/veiculos', headers: dono, payload: dados })
    return resposta.json()
}

describe('POST /veiculos', () => {
    test('sem token responde 401', async () => {
        const resposta = await app.inject({ method: 'POST', url: '/veiculos', payload: gol })

        expect(resposta.statusCode).toBe(401)
    })

    test('cadastra um veículo e arruma a placa', async () => {
        const resposta = await app.inject({ method: 'POST', url: '/veiculos', headers: ana, payload: gol })

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().placa).toBe('ABC1D23')
        expect(resposta.json().modelo).toBe('Gol')
    })

    test('recusa a mesma placa duas vezes, mesmo escrita diferente', async () => {
        await criarVeiculo(ana)

        const resposta = await app.inject({
            method: 'POST',
            url: '/veiculos',
            headers: ana,
            payload: { ...gol, placa: 'ABC1D23' },
        })

        expect(resposta.statusCode).toBe(409)
    })

    test('outro usuário pode cadastrar a mesma placa', async () => {
        await criarVeiculo(ana)

        const resposta = await app.inject({ method: 'POST', url: '/veiculos', headers: beto, payload: gol })

        expect(resposta.statusCode).toBe(201)
    })
})

describe('GET /veiculos', () => {
    test('cada um vê só os seus veículos', async () => {
        await criarVeiculo(ana)
        await criarVeiculo(ana, { ...gol, placa: 'XYZ9876' })
        await criarVeiculo(beto)

        const resposta = await app.inject({ method: 'GET', url: '/veiculos', headers: ana })

        expect(resposta.json().veiculos).toHaveLength(2)
    })

    test('id que não é UUID responde 400', async () => {
        const resposta = await app.inject({ method: 'GET', url: '/veiculos/123', headers: ana })

        expect(resposta.statusCode).toBe(400)
    })

    test('o veículo de outro usuário responde 404', async () => {
        const daAna = await criarVeiculo(ana)

        const buscar = await app.inject({ method: 'GET', url: `/veiculos/${daAna.id}`, headers: beto })
        const editar = await app.inject({
            method: 'PUT',
            url: `/veiculos/${daAna.id}`,
            headers: beto,
            payload: { modelo: 'Hackeado' },
        })
        const apagar = await app.inject({ method: 'DELETE', url: `/veiculos/${daAna.id}`, headers: beto })

        expect(buscar.statusCode).toBe(404)
        expect(editar.statusCode).toBe(404)
        expect(apagar.statusCode).toBe(404)
    })
})

describe('PUT /veiculos/:id', () => {
    test('o km pode aumentar', async () => {
        const veiculo = await criarVeiculo(ana)

        const resposta = await app.inject({
            method: 'PUT',
            url: `/veiculos/${veiculo.id}`,
            headers: ana,
            payload: { kmAtual: 51000 },
        })

        expect(resposta.statusCode).toBe(200)
        expect(resposta.json().kmAtual).toBe(51000)
    })

    test('o km não pode diminuir', async () => {
        const veiculo = await criarVeiculo(ana)

        const resposta = await app.inject({
            method: 'PUT',
            url: `/veiculos/${veiculo.id}`,
            headers: ana,
            payload: { kmAtual: 49000 },
        })

        expect(resposta.statusCode).toBe(400)
    })

    test('pode reenviar a própria placa sem dar conflito', async () => {
        const veiculo = await criarVeiculo(ana)

        const resposta = await app.inject({
            method: 'PUT',
            url: `/veiculos/${veiculo.id}`,
            headers: ana,
            payload: { placa: 'ABC1D23', modelo: 'Gol G6' },
        })

        expect(resposta.statusCode).toBe(200)
    })
})

describe('DELETE /veiculos/:id', () => {
    test('apaga o veículo', async () => {
        const veiculo = await criarVeiculo(ana)

        const apagar = await app.inject({ method: 'DELETE', url: `/veiculos/${veiculo.id}`, headers: ana })
        const buscar = await app.inject({ method: 'GET', url: `/veiculos/${veiculo.id}`, headers: ana })

        expect(apagar.statusCode).toBe(204)
        expect(buscar.statusCode).toBe(404)
    })
})
