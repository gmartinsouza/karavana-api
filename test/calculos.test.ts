import { describe, expect, test } from 'bun:test'
import { arredondar, calcularStatusRevisao, calcularValorTotal } from '../src/utils/calculos'

describe('arredondar', () => {
    test('arredonda para 2 casas', () => {
        expect(arredondar(10.456)).toBe(10.46)
    })

    test('resolve o problema do 0.1 + 0.2', () => {
        expect(0.1 + 0.2).not.toBe(0.3)
        expect(arredondar(0.1 + 0.2)).toBe(0.3)
    })

    test('aceita outro número de casas', () => {
        expect(arredondar(1.23456, 3)).toBe(1.235)
    })

    test('arredonda o 5 para cima', () => {
        expect(arredondar(1.005)).toBe(1.01)
    })
})

describe('calcularValorTotal', () => {
    test('multiplica litros pelo preço e arredonda', () => {
        expect(calcularValorTotal(40.5, 5.89)).toBe(238.55)
    })

    test('funciona com números redondos', () => {
        expect(calcularValorTotal(10, 6)).toBe(60)
    })
})

describe('calcularStatusRevisao', () => {
    const trocaDeOleo = { intervaloKm: 10_000, ultimaKm: 30_000 }

    test('EM_DIA quando falta bastante', () => {
        expect(calcularStatusRevisao(trocaDeOleo, 35_000)).toEqual({
            proximaKm: 40_000,
            faltamKm: 5_000,
            status: 'EM_DIA',
        })
    })

    test('PROXIMA quando faltam 1000 km ou menos', () => {
        expect(calcularStatusRevisao(trocaDeOleo, 39_000).status).toBe('PROXIMA')
        expect(calcularStatusRevisao(trocaDeOleo, 40_000).status).toBe('PROXIMA')
    })

    test('ainda EM_DIA com 1001 km faltando', () => {
        expect(calcularStatusRevisao(trocaDeOleo, 38_999).status).toBe('EM_DIA')
    })

    test('ATRASADA quando já passou do km', () => {
        const resultado = calcularStatusRevisao(trocaDeOleo, 41_000)

        expect(resultado.status).toBe('ATRASADA')
        expect(resultado.faltamKm).toBe(-1_000)
    })
})
