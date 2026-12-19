// ensinando ao typeScript o que tem no crachá jwt 

import '@fastify/jwt'

declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: {id: string} // oq coloca no chachá na hora do login
        user: {id: string} //oq se le do cracha depois com request.user
    }
}

// 0 .d é pq é um arquivo só de declaração 
// agora o crachá carrega o uuid
// token de exoemplo : {"id":"71bf62d0-1d93-48f3-8df1-52eeda038267","iat":1797366205,"exp":1797452605}