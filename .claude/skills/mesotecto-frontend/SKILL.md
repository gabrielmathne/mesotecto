---
name: mesotecto-frontend
description: Padrões do front-end do Mesotecto (React 18 + Vite + TypeScript). Use ao criar ou alterar telas, componentes, hooks, serviços ou estilos em frontend/src — cobre arquitetura em camadas, acessibilidade (WCAG), performance, Mobile First, design de interface, segurança (OWASP, JWT, segredos) e testes.
---

# Skill de front-end – Mesotecto

SPA em React 18 + TypeScript, empacotada pelo Vite 5 e publicada na Vercel. Consome a API NestJS
(`VITE_API_URL`) e mostra terremotos do USGS em mapa, lista e gráficos, em português.

Antes de escrever código, leia o arquivo vizinho mais parecido com o que vai fazer e siga o mesmo padrão.
Nomes de arquivos, funções e variáveis ficam em português, como no resto do projeto.

## 1. Arquitetura em camadas

| Pasta | O que vai nela | Exemplo |
| --- | --- | --- |
| `src/pages/` | Uma tela por rota; junta componentes e hooks | `MapaPage.tsx`, `ContaPage.tsx` |
| `src/ui/components/` | Componentes reutilizáveis, sem chamada direta à API | `TabelaSismos.tsx`, `FiltrosSismos.tsx` |
| `src/ui/partials/` | Estrutura comum: cabeçalho, `<Outlet />`, rodapé | `Layout.tsx` |
| `src/ui/styles/` | Tema global (variáveis CSS) | `global.css` |
| `src/data/@types/` | Tipos que espelham as respostas da API | `Sismo`, `Alerta`, `Usuario` |
| `src/data/services/` | Única camada que fala HTTP | `api.ts`, `sismos.service.ts`, `conta.service.ts` |
| `src/data/hooks/` | Estado e efeitos reutilizáveis | `useAuth.tsx`, `useRequisicao.ts` |
| `src/data/utils/` | Funções puras, testáveis | `traducao.ts`, `sismos.ts` |

Regras:
- Rotas novas entram em `src/App.tsx`, dentro da rota pai `<Layout />`. Rota que exige login usa `<RotaPrivada>`.
- Componente de `ui/` recebe dados por props; quem busca dados é a página, via serviço + `useRequisicao`.
- Nunca chame `fetch` fora de `src/data/services/api.ts`. Novo endpoint = nova função em um `*.service.ts`
  que chama `request<T>()`.
- Estado global só pela Context API (`useAuth`). Não adicione Redux ou similar para estado local.
- `USE_MOCK` (`VITE_USE_MOCK=true`) mantém a fase 1 com json-server funcionando; ao criar um serviço,
  trate as diferenças do mock como os serviços existentes fazem.

## 2. Comunicação com o back-end e JWT

- `api.ts` envia `Authorization: Bearer <token>` quando há sessão; o token fica em `sessionStorage`
  (some ao fechar a aba) e vale 1 hora.
- Resposta 401 com token: `api.ts` limpa a sessão e dispara `EVENTO_SESSAO_EXPIRADA`; o `useAuth` escuta e
  desloga. Não trate 401 em cada tela.
- Mensagens de erro mostradas ao usuário vêm de `ApiError.message`, já em português.
- Requisições canceláveis: passe o `signal` do `useRequisicao` até o `request()`; o hook aborta a anterior
  quando o filtro muda.

## 3. Acessibilidade (WCAG 2.1 AA)

- HTML semântico primeiro: `<main>`, `<nav>`, `<section aria-labelledby>`, `<table>` com `<caption>`,
  `<button>` para ações e `<a>`/`<NavLink>` para navegação. Nada de `div` clicável.
- Todo campo de formulário tem `<label>` ligado; textos de ajuda via `aria-describedby`.
- Foco visível sempre: não remova o `:focus-visible` de `global.css`. O link "Pular para o conteúdo" do
  `Layout` deve continuar funcionando.
- Mensagens dinâmicas: carregando = `role="status"` + `aria-live="polite"`; erro = `role="alert"`.
  Use os componentes de `ui/components/Estados.tsx` em vez de criar novos.
- Cor nunca é a única informação: status vem com ícone e texto; ícones decorativos com `aria-hidden="true"`.
- Contraste mínimo 4,5:1 para texto. Use as variáveis do tema (`--tinta`, `--tinta-suave`, `--marca`,
  `--erro`), que já foram calibradas sobre o fundo `--papel`.
- Respeite `prefers-reduced-motion` (ver `global.css` e a animação dos gráficos em `EstatisticasPage.tsx`).
- Texto oculto só para leitor de tela: classe `visualmente-oculto`.
- Botão de alternância usa `aria-pressed`; menu expansível usa `aria-expanded` + `aria-controls`.

## 4. Mobile First e layout

- CSS Modules (`Componente.module.css`) por componente; estilo global só em `global.css`.
- Escreva o estilo base para celular e amplie com `@media (min-width: 768px)` (ou 900px nos filtros).
- Áreas de toque com pelo menos 44 × 44 px. Tabelas largas devem continuar legíveis abaixo de 600 px
  (ver `TabelaSismos.module.css`).

## 5. Design de interface (evitar layout genérico)

Identidade editorial do Mesotecto:
- Títulos em serifada (Newsreader), interface em IBM Plex Sans; números com `tabular-nums` (classe `numero`).
- Fundo creme `--papel`, texto grafite, divisórias finas `--linha`.
- Uma única cor de destaque, o vermelho da logo (`--marca`), reservada para ações, links e seleção.
  Erro usa o vinho `--erro`, diferente da marca.
- Sem sombras pesadas, gradientes ou cartões coloridos; hierarquia por tipografia e espaço.
- Textos da interface em português claro e direto, com acentos.

## 6. Performance

- Evite cascata de requisições: dispare em paralelo (`Promise.all`) o que não depende um do outro.
- Não busque de novo o que não mudou: `useRequisicao` só refaz a busca quando as dependências mudam;
  o mapa atualiza a cada 5 min, no ritmo da sincronização do servidor.
- Filtre e pagine na API, não no navegador.
- Importe só o que usa das bibliotecas (ex.: componentes do Recharts por nome) para manter o bundle pequeno.
- Componentes pesados (mapa, gráficos) não devem re-renderizar a cada tecla; mantenha estado do
  formulário local ao componente de filtro.

## 7. Segurança (OWASP Top 10 no front)

- XSS: renderize dados sempre via JSX (escapado). É proibido `dangerouslySetInnerHTML` e montar HTML
  com strings. Links externos com `target="_blank"` levam `rel="noreferrer"`.
- CSRF: a API usa token no cabeçalho, não cookie de sessão; não troque isso por cookie sem proteção CSRF.
- Segredos: o front não guarda segredo nenhum. Tudo em `import.meta.env.VITE_*` vai para o navegador,
  então só URLs públicas entram aí. `.env` nunca vai para o Git; documente variáveis em `.env.example`.
- Validação de entrada no formulário é para usabilidade (`required`, `min`, `max`, `type="email"`);
  a validação que vale é a da API.
- HTTPS em produção (Vercel e Render já servem só HTTPS).

## 8. Testes e versionamento

- Testes unitários com Vitest ao lado do arquivo: `traducao.ts` → `traducao.test.ts`. Funções puras de
  `data/utils` sempre ganham teste; ao mudar a tradução de locais, acrescente o caso na tabela de testes.
- Rode antes de commitar: `npm run build` (inclui `tsc --noEmit`) e `npx vitest run`.
- E2E (próximo passo do projeto): Playwright cobrindo login → criar alerta → ver notificação.
- Commits pequenos, mensagem em português no imperativo. Todo push na `main` roda o GitHub Actions
  e publica na Vercel; não faça push com build ou teste quebrado.

## Checklist antes de entregar

- [ ] Segue a camada certa (página / componente / serviço / hook / utilitário)
- [ ] Navegável só com teclado, com foco visível e rótulos em todos os campos
- [ ] Funciona em 375 px de largura
- [ ] Sem `fetch` fora de `api.ts`, sem `dangerouslySetInnerHTML`, sem segredo no front
- [ ] `npm run build` e `npx vitest run` passando
