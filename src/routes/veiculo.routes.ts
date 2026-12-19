import type {FastifyInstance} from 'fastify'
import * as veiculoController from '../controllers/veiculo.controller'
import { autenticar } from '../middleware/autenticar'

export async function veiculoRoutes(app: FastifyInstance){
    app.addHook('onRequest', autenticar)

    app.get('/', veiculoController.listar)
    app.get('/:id', veiculoController.buscarPorId)
    app.post('/', veiculoController.criar)
    app.put('/:id', veiculoController.editar)
    app.delete('/:id', veiculoController.apagar)
}