import {buildApp} from './app'

const app = buildApp()

await app.listen(process.env.PORT ?? 4000)
console.log("acabou a paz")


import {buildApp} from './app'

const app = buildApp()

const porta = Number(process.env.PORT ?? 4000)

await app.listen({port: porta, host: '0.0.0.0'})