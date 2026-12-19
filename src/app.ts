import Fastify from "fastify";
import jwt from "@fastify/jwt"
import { errorHandler } from "./middleware/errorHandler";
import { authRoutes } from "./routes/auth.routes";
import { veiculoRoutes } from "./routes/veiculo.routes";
import { abastecimentoRoutes } from "./routes/abastecimento.routes";
import { manutencaoRoutes } from "./routes/manutencao.routes";
import { revisaoRoutes } from "./routes/revisao.routes";

export function buildApp(){
    const app = Fastify({logger: process.env.NODE_ENV !== "test"})

    if(!process.env.JWT_SECRET){
        throw new Error("a jwt secret não está definida no .env")
    }

    app.register(jwt, {secret: process.env.JWT_SECRET})

    app.setErrorHandler(errorHandler)

    app.register(authRoutes, {prefix: "/auth"})
    app.register(veiculoRoutes, { prefix: "/veiculos" })
    app.register(abastecimentoRoutes, { prefix: "/veiculos/:veiculoId/abastecimentos" })
    app.register(manutencaoRoutes, { prefix: "/veiculos/:veiculoId/manutencoes" })
    app.register(revisaoRoutes, { prefix: "/veiculos/:veiculoId/revisoes" })
    

    return app
}