FROM oven/bun:1.4.5-alpine 
# linux com bun na versão 1.4.5

WORKDIR /app 
COPY package.json bun.lock ./
# pasta de trabalho dentro da imagem

RUN bun install --frozen-lockfile 
#instala a versão que está no bun.lock

COPY . . 
# copia o resto do projeto menos o que está no .dockerignore

RUN bunx prisma generate
#gera o cliente do Prisma 

ENV NODE_ENV=production 
# o ambiente é de produção

EXPOSE 4000 
# mostra qual é a porta 

USER bun 
# roda a api com um user comum e não root 

CMD ["sh", "-c", "bunx prisma migrate deploy && bun src/server.ts"]
# ao iniciar, executa a migration e depois inicia a api 
