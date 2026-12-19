import {z} from "zod"
/*
RESUMO DO .pipe: 




*/


// essa parte do código é mais sensível pq os campos tem uma espedificidade muito única que exige 
// um entendimento maior de como o zod funciona

const PLACA_REGEX =  /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/ // simplesmente tive que pedir ajuda 

const anoMaximo = new Date().getFullYear() + 1 // tive que pedir ajuda 

const placaSchema = z
    .string({error: "" })
    .transform((placa) => placa.toUpperCase().replace(/[\s-]/g, ''))
    .pipe(z.string().regex(PLACA_REGEX, "formato da placa inválido"))
    



export const criarVeiculoSchema = z.object({
    marca: z.string({error: "a marca é necessária"}).trim().min(1, "a marca é necessária"),
    modelo: z.string({error: " o modelo do carro é necessário"}).trim().min(1, "o modelo do carro é necessário"),
    ano: z.number({error: "o ano deve ser um número"}).int("o ano deve ser um número")
        .min(1950, "é um carro ou um fóssil?").max(anoMaximo, "ainda não estamos no filme de volta para o futuro"),
    
    combustivel: z.enum(['GASOLINA','ETANOL','DIESEL','FLEX'], {error: "o combustivel deve ser gasolina, etanol ou diesel"}),
    kmAtual: z.int({error: "a kilometragem dever ser um número"}).min(0, "a kilometragem deve ser maior que ou igual a 0"),
    placa: placaSchema

})

export const veiculoParamsSchema = z.object({
    id: z.uuid({error: "o id deve estar no formato uuid"})
})



export const editarVeiculoSchema = criarVeiculoSchema
    .partial()
    .refine((dados) => Object.keys(dados).length > 0 , "envie pelo menos um campo para ser alterado")
// essa parte é bem legal de se pensar como funciona



export type CriarVeiculoInput = z.infer<typeof criarVeiculoSchema>
export type EditarVeiculoInput = z.infer<typeof editarVeiculoSchema>