---
name: mesotecto-backend
description: Padrões do back-end do Mesotecto (NestJS 10 + Prisma 5 + PostgreSQL 16). Use ao criar ou alterar módulos, rotas, DTOs, tabelas, migrações, autenticação ou a sincronização com o USGS em backend/ — cobre HTTP e REST, Swagger, padrão de tabelas tbl_NNN, OWASP Top 10, proteção de dados, validação, segredos e JWT.
---

# Skill de back-end – Mesotecto

API REST em NestJS 10 + TypeScript, com Prisma 5 sobre PostgreSQL 16, publicada no Render.
Prefixo global `/api`, documentação Swagger em `/api/docs`. Importa os sismos do feed GeoJSON do USGS
a cada 5 minutos e gera notificações para os alertas dos usuários.

Antes de escrever código, leia o módulo existente mais parecido (ex.: `src/alertas/`) e siga o mesmo padrão.
Nomes de classes, métodos, campos e rotas ficam em português, como no resto do projeto.

## 1. Estrutura de um módulo NestJS

Cada assunto tem sua pasta em `src/` com:

| Arquivo | Papel |
| --- | --- |
| `<assunto>.module.ts` | Declara controller e service; registrado em `src/app.module.ts` |
| `<assunto>.controller.ts` | Só HTTP: rota, guards, DTO de entrada, decorators do Swagger |
| `<assunto>.service.ts` | Regra de negócio e acesso ao banco via `PrismaService` |
| `<assunto>.dto.ts` | Entrada validada com `class-validator` + `@ApiProperty` |

Módulos atuais: `auth`, `sismos`, `regioes`, `alertas`, `favoritos`, `notificacoes`, `sincronizacao`,
`health`. Código compartilhado (guards, decorators, geo) fica em `src/common/`.

- Controller não acessa o Prisma direto; chama o service.
- Configuração vem do `ConfigService` (`@nestjs/config`), nunca de valores fixos no código.
- Tarefas agendadas usam `@Cron` do `@nestjs/schedule` (ver `sincronizacao.service.ts`); um job não pode
  rodar duas vezes ao mesmo tempo (flag `emExecucao`).

## 2. HTTP e REST

- Rotas no plural e em português: `GET /api/sismos`, `GET /api/sismos/:id`, `POST /api/alertas`,
  `PATCH /api/alertas/:id/alternar`, `DELETE /api/favoritos/:sismoId`.
- Métodos: `GET` lê, `POST` cria, `PATCH` altera parte, `DELETE` remove. `GET` nunca altera dados.
- Status codes: 200 leitura/alteração, 201 criação (padrão do `@Post`), 204 remoção (`@HttpCode(204)`),
  400 entrada inválida (ValidationPipe), 401 sem token ou token inválido, 403 perfil sem permissão,
  404 não encontrado, 409 conflito (ex.: e-mail já cadastrado), 429 excesso de requisições.
- Use as exceções do Nest (`NotFoundException`, `ConflictException`, `UnauthorizedException`…) em vez de
  montar respostas de erro à mão; nunca deixe uma situação prevista virar 500.
- IDs de rota com `ParseIntPipe`. Listas grandes são paginadas (`pagina`, `limite` com máximo de 500).
- Headers: segurança pelo Helmet (`main.ts`); autenticação por `Authorization: Bearer <token>`.
- Cookies: a API não usa cookie de sessão. Se algum dia usar, exija `HttpOnly`, `Secure`, `SameSite`
  e proteção CSRF.
- CORS: só as origens de `CORS_ORIGIN` (lista separada por vírgula). Nunca `origin: '*'` em produção.
- Atrás do proxy do Render, `app.set('trust proxy', 1)` mantém o IP real para o rate limit.

## 3. Documentação Swagger

- Todo controller tem `@ApiTags('<assunto>')`; rotas protegidas têm `@ApiBearerAuth()`.
- Todo campo de DTO tem `@ApiProperty` ou `@ApiPropertyOptional`, com `example` e `description`
  quando o significado não é óbvio.
- Depois de mudar rotas, confira em `http://localhost:3000/api/docs` se aparecem e funcionam.

## 4. Banco de dados: Prisma, migrações e padrão de tabelas

- O modelo fica só em `prisma/schema.prisma`. Model e campos em camelCase no código; no banco, nomes
  em snake_case via `@map`.
- **Padrão da disciplina: `tbl` + número de 3 dígitos + nome no plural**, via `@@map`:
  `tbl_001_usuarios`, `tbl_002_sismos`, `tbl_003_regioes`, `tbl_004_alertas`, `tbl_005_favoritos`,
  `tbl_006_notificacoes`, `tbl_007_sincronizacoes`. Tabela nova recebe o próximo número (`tbl_008_...`).
- Toda tabela tem `id` autoincremento. Registros criados por usuários ou importados têm `criado_em`;
  os que mudam depois têm também `atualizado_em` (`@updatedAt`).
- Chaves estrangeiras com `onDelete: Cascade` quando o filho não faz sentido sem o pai (dados do usuário).
- Unicidade garantida pelo banco (`@unique`, `@@unique`), não só pelo código: ex. `usgsId` em sismos e
  `@@unique([alertaId, sismoId])` em notificações.
- Mudou o schema → `npx prisma migrate dev --name <descricao>` e faça commit da pasta `prisma/migrations`.
  Nunca edite uma migração já aplicada. Em produção o build roda `prisma migrate deploy`.
- Dados iniciais em `prisma/seed.ts`, sempre com `upsert` para poder rodar de novo sem duplicar.
- Importação de fontes externas usa `upsert` pela chave natural (ex.: código do USGS).

## 5. Segurança (OWASP Top 10)

- **Injeção (SQL):** só Prisma Client com objetos de consulta. `$queryRawUnsafe` é proibido; se precisar
  de SQL cru, use `$queryRaw` com template (parâmetros escapados).
- **Validação de entrada:** todo `@Body()` e `@Query()` usa um DTO com `class-validator`. O
  `ValidationPipe` global tem `whitelist` + `forbidNonWhitelisted` + `transform`: campos não declarados
  são recusados. Coloque limites (`@Min`, `@Max`, `@MaxLength`) em tudo.
- **Controle de acesso:** rota de usuário usa `@UseGuards(JwtAuthGuard)` e o `@UsuarioAtual()`; toda
  consulta filtra pelo `usuarioId` do token, nunca por um id vindo do corpo. Rota de administração usa
  `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Perfis(Perfil.ADMIN)`.
- **XSS:** a API devolve JSON, nunca HTML montado com dados do usuário.
- **Força bruta e abuso:** `ThrottlerGuard` global, 100 requisições por minuto por IP.
- **Mensagens de erro:** login responde "E-mail ou senha inválidos" nos dois casos (não revela quais
  e-mails existem). Não devolva stack trace nem detalhes do banco.
- **Dependências:** mantenha os pacotes atualizados e rode `npm audit` antes de entregar.

## 6. Proteção de dados

- Senha só com hash `bcryptjs` (custo 10) no campo `senha_hash`; nunca devolva `senhaHash` em resposta
  (ver `semSenha()` em `auth.service.ts`) nem registre senhas em log.
- E-mail normalizado em minúsculas antes de salvar e de buscar.
- Excluir a conta remove alertas, favoritos e notificações em cascata (LGPD).
- HTTPS em produção (o Render só serve HTTPS).

## 7. Gestão de segredos

- Segredos (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_SENHA`) só em variáveis de ambiente. O `.env` está no
  `.gitignore`; cada variável nova é documentada em `.env.example` com valor de exemplo.
- Leia com `config.getOrThrow()` quando a API não pode subir sem o valor.
- Em produção, o `render.yaml` gera o `JWT_SECRET` (`generateValue`) e marca como `sync: false` o que é
  digitado no painel. Nunca escreva segredo real no `render.yaml`, em testes ou no README.

## 8. JWT e comunicação com o front-end

- Login e cadastro devolvem `{ token, usuario }`; o payload do token é `{ sub, email, perfil }`,
  assinado com `JWT_SECRET` e validade `JWT_EXPIRES_IN` (padrão 1h).
- `JwtStrategy.validate` confere no banco se o usuário ainda existe: conta excluída recebe 401, não 500,
  e o perfil vem sempre do banco.
- O front trata qualquer 401 como sessão encerrada; portanto use 401 só para autenticação e 403 para
  falta de permissão.
- Respostas em JSON com campos em camelCase, iguais aos tipos de `frontend/src/data/@types`. Mudou o
  formato de uma resposta → atualize o tipo e o serviço correspondentes no front.

## 9. Testes e entrega

- Testes com Jest em `*.spec.ts` ao lado do arquivo (ex.: `src/common/geo.spec.ts`). Regra de negócio pura
  (geo, filtros, regras de alerta) sempre ganha teste.
- Rode antes de commitar: `npm run build` e `npm test`.
- Todo push na `main` roda o GitHub Actions e publica no Render (migração + seed no build).

## Checklist antes de entregar

- [ ] Módulo com controller fino, service com a regra e DTO validado
- [ ] Rota documentada no Swagger, com o status code certo
- [ ] Tabela nova no padrão `tbl_NNN_nome`, com migração commitada
- [ ] Dados filtrados pelo usuário do token; rota admin com `RolesGuard`
- [ ] Nenhum segredo no código; variável nova em `.env.example`
- [ ] `npm run build` e `npm test` passando
