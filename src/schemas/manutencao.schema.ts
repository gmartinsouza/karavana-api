import { z } from 'zod'
import { dataSchema } from './comum.schema'

export const criarManutencaoSchema = z.object({
    tipo: z.enum(['PECA', 'SERVICO'], { error: "o tipo deve ser PECA ou SERVICO" }),
    descricao: z.string({ error: "a descrição é obrigatória" }).trim().min(1, "a descrição é obrigatória"),
    data: dataSchema,
    km: z.number({ error: "o km deve ser um número" }).int("o km deve ser um número inteiro").min(0, "o km não pode ser negativo"),
    valor: z.number({ error: "o valor deve ser um número" }).min(0, "o valor não pode ser negativo"),
    oficina: z.string().trim().min(1, "o nome da oficina não pode ser vazio").optional(),
})

export const manutencaoParamsSchema = z.object({
    veiculoId: z.uuid({ error: "id de veículo inválido" }),
    manutencaoId: z.uuid({ error: "id de manutenção inválido" }),
})

export type CriarManutencaoInput = z.infer<typeof criarManutencaoSchema>
