# Deploy gratuito com Render e Neon

Esta configuração usa dois Web Services Docker no Render e PostgreSQL no Neon. Os planos gratuitos têm limites e podem suspender serviços. Consulte [Render Free](https://render.com/docs/free) e [Neon Free](https://neon.com/docs/introduction/plans).

## 1. Banco

Crie um projeto no [Neon](https://console.neon.tech/) e copie a connection string PostgreSQL com TLS (`sslmode=require`). Guarde-a como segredo. A API executa as migrations ao iniciar.

## 2. API

No [Render](https://dashboard.render.com/), crie um Web Service com o repositório Mao-de-Vaca-api, branch main, runtime Docker e instância Free. Configure:

- `NODE_ENV=production`
- `PORT=3000`
- `DATABASE_URL` com a URL do Neon
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` com as credenciais OAuth
- `PUBLIC_ORIGIN` com a URL HTTPS do SPA, sem barra final

Use `/api/v1/health` como health check. Anote a URL HTTPS da API.

## 3. SPA

Crie outro Web Service Docker Free com Mao-de-Vaca-spa, branch main. Configure `API_UPSTREAM` com a URL HTTPS da API, sem barra final. O Nginx encaminha `/api/` para a API. Use `/health` como health check.

Após obter a URL do SPA, atualize `PUBLIC_ORIGIN` na API e faça redeploy. O navegador acessa a API pela origem do SPA.

## 4. Google OAuth

No Google Cloud Console, abra as credenciais OAuth do tipo aplicativo da Web. Adicione como URI de redirecionamento autorizado:

`https://URL-DO-SPA/api/v1/auth/google/callback`

Configure a tela de consentimento e os usuários de teste se o aplicativo estiver em modo de teste. Use credenciais novas se o segredo anterior tiver sido exposto.

## 5. Verificação

Abra o SPA, entre com Google e crie um lançamento. Recarregue a página para confirmar a persistência. Nunca versione `.env`, URLs com senha ou segredos OAuth.

O Render Free pode suspender serviços após 15 minutos sem tráfego e levar cerca de um minuto para reativá-los. O Neon também pode suspender o compute por inatividade. Monitore as cotas e mantenha backups dos dados financeiros.
