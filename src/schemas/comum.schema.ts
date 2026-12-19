import { z } from 'zod'

function hoje() {
    const agora = new Date()
    const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000)
    return local.toISOString().slice(0, 10)
}

export const dataSchema = z.iso
    .date({ error: "a data deve estar no formato AAAA-MM-DD" })
    .refine((data) => data <= hoje(), "a data não pode estar no futuro")

export const veiculoIdParamsSchema = z.object({
    veiculoId: z.uuid({ error: "id de veículo inválido" }),
})
