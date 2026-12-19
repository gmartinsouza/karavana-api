import type { FastifyInstance } from 'fastify'
import * as abastecimentoController from '../controllers/abastecimento.controller'
import { autenticar } from '../middleware/autenticar'

export async function abastecimentoRoutes(app: FastifyInstance) {
    app.addHook('onRequest', autenticar)

    app.get('/', abastecimentoController.listar)
    app.post('/', abastecimentoController.criar)
    app.delete('/:abastecimentoId', abastecimentoController.apagar)
}
