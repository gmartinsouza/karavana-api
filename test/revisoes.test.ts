import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { buildApp } from '../src/app'
import { criarUsuarioELogar, limparBanco } from './helper'

const app = buildApp()

let ana: { authorization: string }
let beto: { authorization: string }
let golDaAna: { id: string }

const gol = {
    marca: 'Volkswagen',
    modelo: 'Gol',
    ano: 2015,
    placa: 'ABC1D23',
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

    const resposta = await app.inject({ method: 'POST', url: '/veiculos', headers: ana, payload: gol })
    golDaAna = resposta.json()
})

function urlDoGol() {
    return `/veiculos/${golDaAna.id}/revisoes`
}

async function criarRevisao(dados: object) {
    return app.inject({ method: 'POST', url: urlDoGol(), headers: ana, payload: dados })
}

async function mudarKmDoGol(kmAtual: number) {
    await app.inject({ method: 'PUT', url: `/veiculos/${golDaAna.id}`, headers: ana, payload: { kmAtual } })
}

describe('POST /veiculos/:veiculoId/revisoes', () => {
    test('sem ultimaKm, usa o km atual do carro', async () => {
        const resposta = await criarRevisao({ nome: 'Troca de óleo', intervaloKm: 10000 })

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().ultimaKm).toBe(50000)
        expect(resposta.json().proximaKm).toBe(60000)
        expect(resposta.json().faltamKm).toBe(10000)
        expect(resposta.json().status).toBe('EM_DIA')
    })

    test('com ultimaKm, usa o valor enviado', async () => {
        const resposta = await criarRevisao({ nome: 'Correia dentada', intervaloKm: 50000, ultimaKm: 0 })

        expect(resposta.json().proximaKm).toBe(50000)
        expect(resposta.json().status).toBe('PROXIMA')
    })

    test('recusa intervalo zero', async () => {
        const resposta = await criarRevisao({ nome: 'Pneus', intervaloKm: 0 })

        expect(resposta.statusCode).toBe(400)
    })

    test('outro usuário não cria revisão no carro', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: urlDoGol(),
            headers: beto,
            payload: { nome: 'Troca de óleo', intervaloKm: 10000 },
        })

        expect(resposta.statusCode).toBe(404)
    })
})

describe('GET /veiculos/:veiculoId/revisoes', () => {
    test('o status muda quando o carro anda', async () => {
        await criarRevisao({ nome: 'Troca de óleo', intervaloKm: 10000 })
        await mudarKmDoGol(61000)

        const resposta = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(resposta.json().revisoes[0].status).toBe('ATRASADA')
        expect(resposta.json().revisoes[0].faltamKm).toBe(-1000)
    })

    test('a mais urgente vem primeiro', async () => {
        await criarRevisao({ nome: 'Pneus', intervaloKm: 40000 })
        await criarRevisao({ nome: 'Troca de óleo', intervaloKm: 10000 })

        const resposta = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(resposta.json().revisoes[0].nome).toBe('Troca de óleo')
        expect(resposta.json().revisoes[1].nome).toBe('Pneus')
    })
})

describe('POST /veiculos/:veiculoId/revisoes/:revisaoId/feita', () => {
    test('marca como feita no km atual e volta a ficar EM_DIA', async () => {
        const revisao = (await criarRevisao({ nome: 'Troca de óleo', intervaloKm: 10000 })).json()
        await mudarKmDoGol(61000)

        const resposta = await app.inject({ method: 'POST', url: `${urlDoGol()}/${revisao.id}/feita`, headers: ana })

        expect(resposta.statusCode).toBe(200)
        expect(resposta.json().ultimaKm).toBe(61000)
        expect(resposta.json().proximaKm).toBe(71000)
        expect(resposta.json().status).toBe('EM_DIA')
    })

    test('revisão que não existe responde 404', async () => {
        const resposta = await app.inject({
            method: 'POST',
            url: `${urlDoGol()}/4538c69e-0521-43fa-9e57-f0e056c0e11d/feita`,
            headers: ana,
        })

        expect(resposta.statusCode).toBe(404)
    })
})

describe('DELETE /veiculos/:veiculoId/revisoes/:revisaoId', () => {
    test('apaga a revisão', async () => {
        const revisao = (await criarRevisao({ nome: 'Troca de óleo', intervaloKm: 10000 })).json()

        const apagar = await app.inject({ method: 'DELETE', url: `${urlDoGol()}/${revisao.id}`, headers: ana })
        const lista = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(apagar.statusCode).toBe(204)
        expect(lista.json().revisoes).toHaveLength(0)
    })
})
