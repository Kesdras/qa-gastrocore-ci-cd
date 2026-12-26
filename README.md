# qa-gastrocore-ci-cd

A esteira executa em `push` e `pull_request` na `main`, além de disparo manual (`workflow_dispatch`) com seleção de navegador contra `https://lab.gastrocore.cesic.com.br`. Aplica `timeout-minutes`, `concurrency` para cancelar execuções obsoletas, retries em CI, `forbidOnly` e coleta de `screenshot`/`trace` em falhas. Ao final, publica o `playwright-report` com `if: always()` e retenção de 7 dias para auditoria rápida.

## Execução local
1. Crie um `.env` na raiz com `BASE_URL`, `CHEF_EMAIL` e `CHEF_PASSWORD` (não versionado).
2. Instale dependências e browsers: `npm ci && npx playwright install --with-deps`.
3. Rode a suíte: `npx playwright test`.

## Variáveis e Secrets (CI)
- `BASE_URL` (opcional, fallback para `https://lab.gastrocore.cesic.com.br`)
- `CHEF_EMAIL` (Secret)
- `CHEF_PASSWORD` (Secret)