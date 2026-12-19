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

const trocaDeOleo = {
    tipo: 'SERVICO',
    descricao: 'Troca de óleo',
    data: '2026-12-01',
    km: 50500,
    valor: 289.9,
    oficina: 'Oficina do Zé',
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
    return `/veiculos/${golDaAna.id}/manutencoes`
}

async function registrar(dados: object = trocaDeOleo) {
    return app.inject({ method: 'POST', url: urlDoGol(), headers: ana, payload: dados })
}

describe('POST /veiculos/:veiculoId/manutencoes', () => {
    test('registra a manutenção', async () => {
        const resposta = await registrar()

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().tipo).toBe('SERVICO')
        expect(resposta.json().valor).toBe('289.9')
    })

    test('sobe o km do veículo', async () => {
        await registrar()

        const veiculo = await app.inject({ method: 'GET', url: `/veiculos/${golDaAna.id}`, headers: ana })

        expect(veiculo.json().kmAtual).toBe(50500)
    })

    test('não baixa o km do veículo', async () => {
        await registrar({ ...trocaDeOleo, km: 30000 })

        const veiculo = await app.inject({ method: 'GET', url: `/veiculos/${golDaAna.id}`, headers: ana })

        expect(veiculo.json().kmAtual).toBe(50000)
    })

    test('recusa tipo fora da lista', async () => {
        const resposta = await registrar({ ...trocaDeOleo, tipo: 'LAVAGEM' })

        expect(resposta.statusCode).toBe(400)
    })

    test('não deixa registrar no carro de outro usuário', async () => {
        const resposta = await app.inject({ method: 'POST', url: urlDoGol(), headers: beto, payload: trocaDeOleo })

        expect(resposta.statusCode).toBe(404)
    })
})

describe('GET e DELETE', () => {
    test('lista as manutenções', async () => {
        await registrar()

        const resposta = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(resposta.json().manutencoes).toHaveLength(1)
    })

    test('apaga a manutenção', async () => {
        const criada = (await registrar()).json()

        const apagar = await app.inject({ method: 'DELETE', url: `${urlDoGol()}/${criada.id}`, headers: ana })
        const lista = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(apagar.statusCode).toBe(204)
        expect(lista.json().manutencoes).toHaveLength(0)
    })
})
