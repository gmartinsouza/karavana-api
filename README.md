# Karavana API

[![CI](https://github.com/gmartinsouza/karavana-api/actions/workflows/ci.yml/badge.svg)](https://github.com/gmartinsouza/karavana-api/actions/workflows/ci.yml)

API REST para controlar os gastos e a manutenção de veículos. Cada usuário cadastra os seus carros e registra abastecimentos, manutenções e revisões. A API calcula o valor de cada abastecimento, mantém o km do carro atualizado e avisa quando uma revisão está próxima ou atrasada.

## Tecnologias

- **[Bun](https://bun.com)** e **TypeScript**: execução, testes e checagem de tipos
- **[Fastify](https://fastify.dev)**: servidor HTTP
- **[PostgreSQL](https://www.postgresql.org)** e **[Prisma](https://www.prisma.io)**: banco de dados, migrations e consultas
- **[Zod](https://zod.dev)**: validação dos dados de entrada
- **JWT** e **bcrypt**: autenticação e hash de senhas

## Arquitetura

```mermaid
flowchart LR
    Cliente -->|HTTP + JWT| Rotas
    Rotas --> Controllers
    Controllers -->|dados validados pelo Zod| Services
    Services -->|Prisma| Banco[(PostgreSQL)]
```

| Pasta | Responsabilidade |
|---|---|
| `src/routes` | define os endereços e exige o login |
| `src/controllers` | valida a entrada e monta a resposta HTTP |
| `src/services` | regras de negócio e acesso ao banco |
| `src/schemas` | formatos de entrada, em Zod |
| `src/middleware` | autenticação e tratamento de erros |
| `src/utils` | cálculos puros, sem banco nem HTTP |
| `prisma` | modelo do banco e migrations |
| `test` | testes automatizados |

## Como rodar

Você precisa do [Bun](https://bun.com/docs/installation) e do [Docker](https://docs.docker.com/get-docker/), usado aqui para subir o PostgreSQL.

**1. Instale as dependências e gere o cliente do Prisma:**

```bash
bun install
bun run db:generate
```

**2. Suba o PostgreSQL**, trocando `SENHA` por uma senha sua:

```bash
docker run -d --name karavana-postgres -e POSTGRES_PASSWORD=SENHA -e POSTGRES_DB=karavana -p 5432:5432 postgres:17-alpine
```

**3. Crie o `.env`** a partir do exemplo:

```bash
cp .env.example .env
```

Preencha os dois valores. Com o banco do passo anterior, o usuário é `postgres`:

```env
DATABASE_URL="postgresql://postgres:SENHA@localhost:5432/karavana"
JWT_SECRET="um-texto-grande-e-secreto"
```

**4. Crie as tabelas e ligue a API:**

```bash
bun run db:migrate
bun run dev
```

A API fica em `http://localhost:4000`.

## Rotas

As rotas de veículos, abastecimentos, manutenções e revisões exigem o cabeçalho `Authorization: Bearer <token>`. O token vem do login e vale por 1 dia.

| Método | Rota | O que faz |
|---|---|---|
| `POST` | `/auth/registrar` | cadastra um usuário |
| `POST` | `/auth/login` | devolve o token |
| `GET` | `/veiculos` | lista os veículos do usuário |
| `GET` | `/veiculos/:id` | busca um veículo |
| `POST` | `/veiculos` | cadastra um veículo |
| `PUT` | `/veiculos/:id` | edita um ou mais campos |
| `DELETE` | `/veiculos/:id` | apaga o veículo e todos os registros dele |
| `GET` | `/veiculos/:veiculoId/abastecimentos` | lista os abastecimentos |
| `POST` | `/veiculos/:veiculoId/abastecimentos` | registra um abastecimento |
| `DELETE` | `/veiculos/:veiculoId/abastecimentos/:abastecimentoId` | apaga um abastecimento |
| `GET` | `/veiculos/:veiculoId/manutencoes` | lista as manutenções |
| `POST` | `/veiculos/:veiculoId/manutencoes` | registra uma manutenção |
| `DELETE` | `/veiculos/:veiculoId/manutencoes/:manutencaoId` | apaga uma manutenção |
| `GET` | `/veiculos/:veiculoId/revisoes` | lista as revisões, da mais urgente para a menos urgente |
| `POST` | `/veiculos/:veiculoId/revisoes` | cadastra uma revisão periódica |
| `POST` | `/veiculos/:veiculoId/revisoes/:revisaoId/feita` | marca a revisão como feita no km atual |
| `DELETE` | `/veiculos/:veiculoId/revisoes/:revisaoId` | apaga uma revisão |

### Exemplos de corpo

`POST /auth/registrar`

```json
{ "nome": "Ana", "email": "ana@email.com", "senha": "uma-senha-forte" }
```

`POST /veiculos`

```json
{
  "marca": "Volkswagen",
  "modelo": "Gol",
  "ano": 2015,
  "placa": "ABC1D23",
  "combustivel": "FLEX",
  "kmAtual": 50000
}
```

`POST /veiculos/:veiculoId/abastecimentos` (`posto` é opcional)

```json
{ "data": "2026-12-01", "litros": 40.5, "precoLitro": 5.899, "km": 50400, "posto": "Posto Central" }
```

`POST /veiculos/:veiculoId/manutencoes` (`tipo` é `PECA` ou `SERVICO`; `oficina` é opcional)

```json
{ "tipo": "PECA", "descricao": "Bateria nova", "data": "2026-12-05", "km": 50500, "valor": 450 }
```

`POST /veiculos/:veiculoId/revisoes` (sem `ultimaKm`, a contagem começa no km atual do carro)

```json
{ "nome": "Troca de óleo", "intervaloKm": 10000, "ultimaKm": 41000 }
```

A resposta da revisão já traz a situação dela:

```json
{ "proximaKm": 51000, "faltamKm": 500, "status": "PROXIMA" }
```

### Erros

Todo erro tem o mesmo formato:

```json
{ "mensagem": "Email ou senha incorretos" }
```

| Status | Quando |
|---|---|
| `400` | dados inválidos ou regra do km desrespeitada |
| `401` | token ausente ou expirado, ou login incorreto |
| `404` | o registro não existe ou é de outro usuário |
| `409` | email ou placa já cadastrados |

## Regras e decisões

- **O valor total é calculado pelo servidor.** O cliente envia litros e preço, e a API multiplica e arredonda. Os valores são guardados como `Decimal`, e não como ponto flutuante, e por isso aparecem como texto no JSON.
- **Registro e km mudam juntos.** Abastecimentos e manutenções usam uma transação: ou o registro é salvo e o km do carro é atualizado, ou nada muda.
- **O km não anda para trás.** Editar um carro com km menor é recusado, e cada abastecimento precisa ter km maior que o do anterior.
- **O status da revisão não é guardado no banco.** Ele depende do km atual, então é calculado a cada resposta: `EM_DIA`, `PROXIMA` (faltam 1.000 km ou menos) ou `ATRASADA`.
- **Registros de outros usuários respondem 404, e não 403**, para não revelar que existem.
- **O login usa a mesma mensagem** para email inexistente e senha errada, para não confirmar quais emails têm conta.
- **A placa é única por usuário**, garantida pelo código e por um índice no banco. `abc-1d23` e `ABC1D23` contam como a mesma placa.
- **Os ids são UUID**, para não serem previsíveis.

## Testes

Os testes usam um banco separado, porque apagam os dados a cada execução. Por segurança, eles se recusam a rodar se a `DATABASE_URL` não tiver `teste`.

**1. Crie o banco de testes:**

```bash
docker exec karavana-postgres createdb -U postgres karavana_teste
```

**2. Crie o arquivo `.env.test`:**

```env
DATABASE_URL="postgresql://postgres:SENHA@localhost:5432/karavana_teste"
JWT_SECRET="um-texto-qualquer-para-os-testes"
```

**3. Crie as tabelas e rode:**

```bash
bun run db:test:migrate
bun run test
```

Para conferir os tipos:

```bash
bun run typecheck
```
