import { z } from 'zod'

export const criarRevisaoSchema = z.object({
    nome: z.string({ error: "o nome é obrigatório" }).trim().min(1, "o nome é obrigatório"),
    intervaloKm: z.number({ error: "o intervalo deve ser um número" }).int("o intervalo deve ser um número inteiro").positive("o intervalo deve ser maior que zero"),
    ultimaKm: z.number({ error: "o km da última revisão deve ser um número" }).int("o km deve ser um número inteiro").min(0, "o km não pode ser negativo").optional(),
})

export const revisaoParamsSchema = z.object({
    veiculoId: z.uuid({ error: "id de veículo inválido" }),
    revisaoId: z.uuid({ error: "id de revisão inválido" }),
})

export type CriarRevisaoInput = z.infer<typeof criarRevisaoSchema>
