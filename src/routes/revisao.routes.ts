import type { FastifyInstance } from 'fastify'
import * as revisaoController from '../controllers/revisao.controller'
import { autenticar } from '../middleware/autenticar'

export async function revisaoRoutes(app: FastifyInstance) {
    app.addHook('onRequest', autenticar)

    app.get('/', revisaoController.listar)
    app.post('/', revisaoController.criar)
    app.post('/:revisaoId/feita', revisaoController.marcarComoFeita)
    app.delete('/:revisaoId', revisaoController.apagar)
}
