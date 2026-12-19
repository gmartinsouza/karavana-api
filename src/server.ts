import {buildApp} from './app'

const app = buildApp()


const porta = Number(process.env.PORT ?? 4000)
//ve se tem alguma porta definida no env, se não tiver ele defini como 400 automatiamente 

await app.listen({port:porta, host: '0.0.0.0'})
// faz com que a Api aceite conexões de fora do container 
console.log("acabou a paz")


