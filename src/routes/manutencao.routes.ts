import type { FastifyInstance } from 'fastify'
import * as manutencaoController from '../controllers/manutencao.controller'
import { autenticar } from '../middleware/autenticar'

export async function manutencaoRoutes(app: FastifyInstance) {
    app.addHook('onRequest', autenticar)

    app.get('/', manutencaoController.listar)
    app.post('/', manutencaoController.criar)
    app.delete('/:manutencaoId', manutencaoController.apagar)
}
