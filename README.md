# Mão de Vaca SPA

Aplicação React, TypeScript, Vite e Tailwind CSS para gestão de finanças pessoais. Inclui visão geral, lançamentos, recorrências e investimentos.

## Desenvolvimento

Use Node.js 22 e npm.

```sh
npm ci
npm run dev
```

Acesse http://localhost:8443. O Vite encaminha `/api` para `http://localhost:3000`. Use `API_UPSTREAM` para alterar o destino.

```sh
npm test
npm run build
```

## Docker

```sh
cp .env.example .env
docker compose up --build -d
```

A SPA fica em http://localhost:8080. Configure `API_UPSTREAM` para a URL da API acessível pelo contêiner. O servidor Nginx encaminha as chamadas de `/api` mantendo a mesma origem do navegador.

Para subir SPA, API e PostgreSQL juntos, consulte `compose.web.yaml` e o README do repositório Mão de Vaca API.

## Conta e dados

O login utiliza Google, Apple ou Microsoft por meio da API. Sem sessão, a aplicação funciona com dados locais. Após login, os dados são sincronizados com a conta. Os dados locais não são importados automaticamente.

## Organização

- `src/app` gerencia estado e navegação.
- `src/features` reúne componentes por funcionalidade.
- `src/domain` contém modelos e regras financeiras.
- `src/shared` contém componentes e serviços compartilhados.
