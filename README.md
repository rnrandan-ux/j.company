# Juri Company

Site institucional em Vue 3 e Vite.

## Desenvolvimento

Requer Node.js conforme o campo `engines` de `package.json`.

```sh
npm ci
npm run dev
```

## Build e prévia

```sh
npm run build
npm run preview
```

O build estático é gerado em `dist/`. A configuração atual considera a hospedagem na raiz do domínio. Configure a hospedagem para encaminhar rotas da aplicação a `index.html`.

## API Express

O backend independente disponibiliza `GET /api/health` para verificar se a API está em execução. Para iniciar em desenvolvimento, instale as dependências próprias do servidor e execute os comandos abaixo na raiz.

```sh
npm ci --prefix server
npm --prefix server run dev
```

Para iniciar sem observação de arquivos, use `npm --prefix server run start`. As configurações de porta, CORS e limites de requisição estão em `server/.env.example` e podem ser copiadas para `server/.env`. O Vite encaminha `/api` para a porta 3001 durante o desenvolvimento.

## Configuração

Copie `server/.env.example` para `server/.env` em desenvolvimento. Configure as seguintes variáveis no backend ou no painel da hospedagem.

| Variável | Finalidade |
| --- | --- |
| `WHATSAPP_NUMBER` | Número institucional brasileiro, 55 + DDD + número, somente dígitos. |

O formulário valida nome, telefone, e-mail, assunto e descrição e abre uma conversa preenchida no WhatsApp. O visitante revisa e envia a mensagem no aplicativo ou WhatsApp Web. `GET /api/contact-config` disponibiliza o número institucional. Não há endpoint de envio de mensagens por e-mail.

Os arquivos `.env` e `.env.*` são ignorados pelo Git, com exceção de `.env.example`. Configure `WHATSAPP_NUMBER` no backend ou no painel da hospedagem.

## Produção

O servidor Express serve o build Vue e a API na mesma origem. A verificação de saúde fica em `/api/health`. O arquivo `render.yaml` descreve um serviço Node no Render, com plano Starter sugerido. A criação do serviço pode gerar custos e depende de autorização e de um repositório conectado.

Para validar localmente o build de produção, execute os comandos abaixo na raiz.

```sh
npm ci --include=dev
npm ci --prefix server
npm run build
npm run test:production
```

Defina `NODE_ENV=production`, `PORT` e `CORS_ORIGINS` no ambiente do processo antes de iniciar `npm --prefix server run start`. Em um serviço Render, a URL padrão é obtida de `RENDER_EXTERNAL_URL`. Para domínio próprio ou origens adicionais, configure `CORS_ORIGINS` com as origens HTTPS completas separadas por vírgulas.

Para a Vercel, importe o projeto com a raiz do repositório. O arquivo `vercel.json` configura Vite, instalação das dependências do servidor e a rota `/about`. As funções em `api/` reutilizam o Express. Configure `WHATSAPP_NUMBER` no painel para cada ambiente e faça novo deploy após alterações.

Em produção na Vercel, o CORS utiliza as URLs fornecidas pela plataforma. Para domínio próprio, configure também `CORS_ORIGINS` com as origens HTTPS completas autorizadas, incluindo as URLs de preview que precisar usar. Consulte a [documentação de Express na Vercel](https://vercel.com/docs/frameworks/backend/express).

`TRUST_PROXY_HOPS` deve corresponder à topologia real do proxy. Na Vercel o padrão é um salto. Confirme a cadeia de encaminhamento na hospedagem antes de confiar nos cabeçalhos de IP.

O limitador da aplicação mantém contadores por instância.

## Verificações

```sh
npm run build
npm run test:contact
npm run test:production
git diff --check
```

O script `npm run lint` aplica correções automaticamente. Para uma inspeção sem alterações, execute `npx --no-install eslint .` com as dependências do projeto instaladas.
