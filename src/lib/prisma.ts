import {PrismaPg} from '@prisma/adapter-pg'
import {PrismaClient} from '../generated/prisma/client'

const adapter = new PrismaPg({connectionString: process.env.DATABASE_URL})

export const prisma = new PrismaClient({adapter})

// o db:generate criou o molde do Prisma -> que é a classe PrismaClient
// contudo e entretando esse molde não está conectado a nehuma coisa 
// é necessário criar o prisma de verdade e qual banco ele deve utilizar 
