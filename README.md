# Mesotecto – Monitor de Terremotos e Atividade Sísmica

<img src="frontend/public/logo-completo.png" alt="Logo do Mesotecto" width="320" />

> A pasta e os identificadores internos (banco `sismowatch`, container `sismowatch-db`) mantêm o nome
> antigo do projeto para não quebrar o ambiente já configurado. O nome exibido ao usuário é **Mesotecto**.

**No ar:** site em https://mesotecto.vercel.app · API em https://mesotecto-api.onrender.com/api ([Swagger](https://mesotecto-api.onrender.com/api/docs))

Trabalho de Desenvolvimento Web. Este projeto é uma SPA em **React + Vite** com uma API em **NestJS + Prisma + PostgreSQL**.
Os dados vêm do [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php).
A arquitetura completa está em `../Documento de Arquitetura - Mesotecto_v1.docx`.

```
sismowatch/
├── docker-compose.yml        # PostgreSQL de desenvolvimento
├── frontend/                 # React + Vite (porta 5173)
│   ├── db.json               # dados de EXEMPLO para o json-server (fase 1)
│   └── src/
│       ├── pages/            # páginas (rotas)
│       ├── ui/components/    # componentes reutilizáveis
│       ├── ui/partials/      # Layout (cabeçalho, <Outlet/>, rodapé)
│       ├── ui/styles/        # CSS global e tema
│       └── data/             # @types, hooks, services, utils
└── backend/                  # NestJS (porta 3000)
    ├── prisma/schema.prisma  # tabelas tbl_001_usuarios ... tbl_007_sincronizacoes
    └── src/                  # módulos: auth, sismos, regioes, alertas, favoritos,
                              #          notificacoes, sincronizacao, health
```

## Pré-requisitos
- **Node.js 20 LTS** ou mais novo: https://nodejs.org
- **Git**: https://git-scm.com
- **Docker Desktop** (para o banco): https://www.docker.com/products/docker-desktop. Também dá para instalar o PostgreSQL direto, sem Docker.

## Fase 1: só o front-end, com a API simulada (json-server)
```powershell
cd frontend
copy .env.example .env
npm install
npm run api:mock      # terminal 1: API simulada em http://localhost:3001
npm run dev           # terminal 2: app em http://localhost:5173
```
Na fase 1 o login é simulado (qualquer e-mail/senha) e os sismos do `db.json` são **fictícios**.

## Fase 2: API real (NestJS + PostgreSQL)
```powershell
docker compose up -d                 # na pasta sismowatch/
cd backend
copy .env.example .env               # troque JWT_SECRET e ADMIN_SENHA
npm install
npx prisma migrate dev --name inicial
npx prisma db seed                   # regiões + usuário admin
npm run start:dev                    # API em http://localhost:3000/api
```
- Swagger: http://localhost:3000/api/docs
- A sincronização com o USGS roda **a cada 5 minutos**. Para popular o banco na hora, faça login como admin no Swagger e chame `POST /api/sincronizacoes/carga-inicial` (importa os sismos M2.5+ dos últimos 30 dias).

Depois, no `frontend/.env`:
```
VITE_API_URL=http://localhost:3000/api
VITE_USE_MOCK=false
```

### Dia a dia: subir tudo com um comando
Depois da primeira configuração, rode na pasta que contém `sismowatch`:
```powershell
powershell -ExecutionPolicy Bypass -File ".\sismowatch\iniciar.ps1"
```
O script recarrega o PATH (terminais abertos antes de instalar Node/Docker não enxergam `npm`/`docker`),
abre o Docker Desktop se precisar, sobe o banco e abre a API e o site em janelas próprias.

## Produção (Render + Vercel)
- **API + PostgreSQL no Render:** criados pelo [`render.yaml`](render.yaml) (New → Blueprint). Migração e seed rodam no build;
  ao iniciar, a API importa do USGS o período em que ficou parada (o plano gratuito hiberna após 15 min sem acesso,
  e o primeiro acesso depois disso leva cerca de 50 s).
- **Site na Vercel:** projeto com *Root Directory* `frontend` e as variáveis `VITE_API_URL=https://mesotecto-api.onrender.com/api`
  e `VITE_USE_MOCK=false`. As rotas da SPA são resolvidas pelo [`frontend/vercel.json`](frontend/vercel.json).
- **Deploy automático:** todo push na branch `main` publica de novo a API e o site; o GitHub Actions roda build e testes.
- **Limite do plano gratuito:** o PostgreSQL gratuito do Render expira após 30 dias.

## Testes
```powershell
cd backend;  npm test     # Jest
cd frontend; npm test     # Vitest
```

## Skills de IA
O projeto tem duas skills de desenvolvimento orientado a IA, carregadas automaticamente por assistentes
compatíveis (como o Claude Code) ao trabalhar neste repositório:

| Skill | Arquivo | Cobre |
| --- | --- | --- |
| `mesotecto-frontend` | [`.claude/skills/mesotecto-frontend/SKILL.md`](.claude/skills/mesotecto-frontend/SKILL.md) | Arquitetura em camadas, acessibilidade (WCAG), performance, Mobile First, design de interface, OWASP, segredos, JWT e testes |
| `mesotecto-backend` | [`.claude/skills/mesotecto-backend/SKILL.md`](.claude/skills/mesotecto-backend/SKILL.md) | NestJS, HTTP/REST, Swagger, Prisma e migrações, padrão `tbl_NNN_nome`, OWASP, proteção de dados, segredos e JWT |

A seção 11 do documento de arquitetura explica cada regra.

## Próximos passos sugeridos
- [ ] Testes E2E com Playwright (fluxo: login → criar alerta → ver notificação)
- [ ] Cache das consultas na API (@nestjs/cache-manager)
- [x] GitHub Actions (build e testes)
- [x] Deploy: front na Vercel, API + Postgres no Render
- [ ] Envio de alertas por e-mail (fase 2 do documento)
- [x] Skills de IA para front-end e back-end (pedido da aula)
