import { describe, expect, test } from 'bun:test'
import { criarVeiculoSchema, editarVeiculoSchema, veiculoParamsSchema } from '../src/schemas/veiculo.schema'

const gol = {
    marca: 'Volkswagen',
    modelo: 'Gol',
    ano: 2015,
    placa: 'abc-1d23',
    combustivel: 'FLEX',
    kmAtual: 50000,
}

describe('criarVeiculoSchema', () => {
    test('aceita um veículo válido e arruma a placa', () => {
        const resultado = criarVeiculoSchema.safeParse(gol)

        expect(resultado.success).toBe(true)
        expect(resultado.data?.placa).toBe('ABC1D23')
    })

    test('aceita a placa no formato antigo', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, placa: 'abc 1234' }).success).toBe(true)
    })

    test('recusa placa em formato errado', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, placa: '1234-ABC' }).success).toBe(false)
    })

    test('recusa combustível fora da lista', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, combustivel: 'ALCOOL' }).success).toBe(false)
    })

    test('recusa ano antes de 1950', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, ano: 1949 }).success).toBe(false)
    })

    test('recusa km negativo', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, kmAtual: -1 }).success).toBe(false)
    })

    test('recusa marca vazia', () => {
        expect(criarVeiculoSchema.safeParse({ ...gol, marca: '   ' }).success).toBe(false)
    })
})

describe('editarVeiculoSchema', () => {
    test('aceita um campo só', () => {
        expect(editarVeiculoSchema.safeParse({ kmAtual: 51000 }).success).toBe(true)
    })

    test('recusa objeto vazio', () => {
        expect(editarVeiculoSchema.safeParse({}).success).toBe(false)
    })

    test('também arruma a placa', () => {
        expect(editarVeiculoSchema.safeParse({ placa: 'xyz-9876' }).data?.placa).toBe('XYZ9876')
    })
})

describe('veiculoParamsSchema', () => {
    test('aceita um UUID', () => {
        expect(veiculoParamsSchema.safeParse({ id: '4538c69e-0521-43fa-9e57-f0e056c0e11d' }).success).toBe(true)
    })

    test('recusa um número', () => {
        expect(veiculoParamsSchema.safeParse({ id: '123' }).success).toBe(false)
    })
})
