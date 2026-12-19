export class AppError extends Error{
    // cria um novo tipo de erro que herda tudo de error
    statusCode: number

    constructor(message: string, statusCode = 400){
        // 400 é o valor padrão caso não seja informado
        super(message)
        // manda a mensagem de erro para o error "original" ficar com ele 
        this.statusCode = statusCode
        // guarda o status na variável desse erro
    }
}

// o service não pode usar reply.status(404).send()
// o service não sabe nada de http - a cozinha não fala com o cliente
// então o service vai lançar um erro e o gerente (errorHandler) vai entrar em ação
//

// Uso: throw new AppError('tarefa não encontrada', 404) 
