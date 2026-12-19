import {z} from "zod"

export const registrarSchema = z.object({
    nome: z.string({error: "o nome é obrigatório"}).trim().min(1, "o nome é obrigatório"),
    email: z.email({error: "o email é obrigatório"}).trim().toLowerCase().min(1, "o email é obrigatório"),
    senha: z.string({error: "a senha é obrigatória"}).min(6, "a senha precisa de ao menos 6 caracteres")
})


export const loginSchema = z.object({
    email: z.email({error: "o email é obrigatório"}).trim().toLowerCase().min(1, "o email é obrigatório"),
    senha: z.string({error: "a senha é obrigatória"}).min(1, "a senha é obrigatória")
})


export type RegistrarInput = z.infer<typeof registrarSchema> 
export type LoginInput = z.infer<typeof loginSchema>

















