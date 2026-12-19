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

const abastecimento = {
    data: '2026-12-01',
    litros: 40.5,
    precoLitro: 5.89,
    km: 50400,
    posto: 'Posto Central',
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
    return `/veiculos/${golDaAna.id}/abastecimentos`
}

async function abastecer(dados: object = abastecimento) {
    return app.inject({ method: 'POST', url: urlDoGol(), headers: ana, payload: dados })
}

describe('POST /veiculos/:veiculoId/abastecimentos', () => {
    test('sem token responde 401', async () => {
        const resposta = await app.inject({ method: 'POST', url: urlDoGol(), payload: abastecimento })

        expect(resposta.statusCode).toBe(401)
    })

    test('registra e calcula o valor total', async () => {
        const resposta = await abastecer()

        expect(resposta.statusCode).toBe(201)
        expect(resposta.json().valorTotal).toBe('238.55')
        expect(resposta.json().litros).toBe('40.5')
    })

    test('ignora o valorTotal que vem do cliente', async () => {
        const resposta = await abastecer({ ...abastecimento, valorTotal: 1 })

        expect(resposta.json().valorTotal).toBe('238.55')
    })

    test('atualiza o km do veículo', async () => {
        await abastecer()

        const veiculo = await app.inject({ method: 'GET', url: `/veiculos/${golDaAna.id}`, headers: ana })

        expect(veiculo.json().kmAtual).toBe(50400)
    })

    test('recusa km menor ou igual ao do último abastecimento', async () => {
        await abastecer()

        const resposta = await abastecer({ ...abastecimento, km: 50400 })

        expect(resposta.statusCode).toBe(400)
    })

    test('recusa data no futuro', async () => {
        const resposta = await abastecer({ ...abastecimento, data: '2099-01-01' })

        expect(resposta.statusCode).toBe(400)
    })

    test('recusa litros zero', async () => {
        const resposta = await abastecer({ ...abastecimento, litros: 0 })

        expect(resposta.statusCode).toBe(400)
    })

    test('não deixa abastecer o carro de outro usuário', async () => {
        const resposta = await app.inject({ method: 'POST', url: urlDoGol(), headers: beto, payload: abastecimento })

        expect(resposta.statusCode).toBe(404)
    })
})

describe('GET /veiculos/:veiculoId/abastecimentos', () => {
    test('lista do km maior para o menor', async () => {
        await abastecer()
        await abastecer({ ...abastecimento, km: 50800 })

        const resposta = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(resposta.json().abastecimentos).toHaveLength(2)
        expect(resposta.json().abastecimentos[0].km).toBe(50800)
    })

    test('outro usuário não vê os abastecimentos', async () => {
        const resposta = await app.inject({ method: 'GET', url: urlDoGol(), headers: beto })

        expect(resposta.statusCode).toBe(404)
    })
})

describe('DELETE /veiculos/:veiculoId/abastecimentos/:abastecimentoId', () => {
    test('apaga o abastecimento', async () => {
        const criado = (await abastecer()).json()

        const apagar = await app.inject({ method: 'DELETE', url: `${urlDoGol()}/${criado.id}`, headers: ana })
        const lista = await app.inject({ method: 'GET', url: urlDoGol(), headers: ana })

        expect(apagar.statusCode).toBe(204)
        expect(lista.json().abastecimentos).toHaveLength(0)
    })

    test('apagar o veículo apaga os abastecimentos dele', async () => {
        await abastecer()

        const apagar = await app.inject({ method: 'DELETE', url: `/veiculos/${golDaAna.id}`, headers: ana })

        expect(apagar.statusCode).toBe(204)
    })
})
