// import type {FastifyInstance} from 'fastify'

// import * as authController from '../controllers/auth.controller'

// export async function authRoutes(app: FastifyInstance){
//     app.post('/registrar', authController.registrar)
//     app.post('/login', authController.login)
// }












import type {FastifyInstance} from 'fastify'
import * as authController from '../controllers/auth.controller'

export async function authRoutes(app: FastifyInstance){
    app.post('/registrar', authController.registrar)
    app.post('/login', authController.login)
}