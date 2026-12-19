import { z } from 'zod'
import { dataSchema } from './comum.schema'

export const criarAbastecimentoSchema = z.object({
    data: dataSchema,
    litros: z.number({ error: "os litros devem ser um número" }).positive("os litros devem ser maiores que zero"),
    precoLitro: z.number({ error: "o preço do litro deve ser um número" }).positive("o preço do litro deve ser maior que zero"),
    km: z.number({ error: "o km deve ser um número" }).int("o km deve ser um número inteiro").min(0, "o km não pode ser negativo"),
    posto: z.string().trim().min(1, "o nome do posto não pode ser vazio").optional(),
})

export const abastecimentoParamsSchema = z.object({
    veiculoId: z.uuid({ error: "id de veículo inválido" }),
    abastecimentoId: z.uuid({ error: "id de abastecimento inválido" }),
})

export type CriarAbastecimentoInput = z.infer<typeof criarAbastecimentoSchema>
