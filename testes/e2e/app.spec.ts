import { expect, test, type Page } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

async function abrir(page: Page, rota = '/') {
  await page.goto(`/#${rota}`);
  await expect(page.locator('.splash')).toHaveCount(0, { timeout: 5000 });
}

async function executarBlocoEstudo(page: Page, q = '10', a = '7') {
  await page.getByRole('link', { name: 'Iniciar com cronômetro: Bloco de estudo' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Bloco de estudo' })).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar sessão' }).click();
  await expect(page.getByRole('heading', { name: 'Sessão em andamento' })).toBeVisible();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByRole('heading', { name: 'Sessão pausada' })).toBeVisible();
  await page.getByRole('button', { name: 'Retomar' }).click();
  await page.getByRole('button', { name: 'Encerrar sessão' }).click();
  await page.getByRole('button', { name: 'Aula', exact: true }).click();
  await page.getByLabel('Questões resolvidas').fill(q);
  await page.getByLabel('Acertos').fill(a);
  await page.getByRole('button', { name: 'Revisar registro' }).click();
  await expect(page.getByText('Após confirmar, este registro não poderá ser alterado nem apagado.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar e salvar' }).click();
  await expect(page).toHaveURL(/#\/$/);
}

test('abre no Dashboard e navega pelas cinco abas', async ({ page }) => {
  await abrir(page);
  await expect(page.getByRole('heading', { level: 1, name: /Gabriel\./ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Progresso do dia' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Suplementação diária' })).toBeVisible();
  await expect(page.getByText('Creatina')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  for (const [aba, titulo] of [['Físico', 'Físico'], ['Intelectual', 'Intelectual'], ['Calendário', 'Calendário'], ['Relatórios', 'Relatórios'], ['Dashboard', /Gabriel\./]]) {
    await nav.getByRole('link', { name: aba }).click();
    await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();
  }
});

test('executa bloco de estudo com cronômetro; registro persiste e não pode ser refeito', async ({ page }) => {
  await abrir(page);
  await executarBlocoEstudo(page);
  await expect(page.locator('.pilar.p-intelectual')).toContainText('1/2');
  await expect(page.locator('.hoje-numero')).toContainText('25');
  await page.reload();
  await expect(page.locator('.splash')).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator('.pilar.p-intelectual')).toContainText('1/2');
  await expect(page.getByRole('button', { name: 'Bloco de estudo: concluída' })).toBeVisible();
  // Abrir o registro salvo: somente leitura
  await page.getByRole('link', { name: 'Bloco de estudo', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Registro salvo' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Iniciar sessão' })).toHaveCount(0);
  await expect(page.getByText('Registros salvos não podem ser alterados.')).toBeVisible();
});

test('corrida com duração manual e resultados digitados (A1, B2)', async ({ page }) => {
  await abrir(page);
  await page.getByRole('link', { name: 'Iniciar com cronômetro: [FICTÍCIO] Corrida contínua' }).click();
  await page.getByRole('button', { name: 'Esqueci o cronômetro' }).click();
  await page.getByLabel('Duração da sessão (minutos)').fill('45');
  await page.getByLabel('Distância (km)').fill('5,1');
  await page.getByLabel('Tempo da corrida').fill('27:42');
  await page.getByRole('button', { name: 'Revisar registro' }).click();
  await expect(page.getByRole('cell', { name: '5:26/km' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar e salvar' }).click();
  await expect(page.locator('.pilar.p-fisico')).toContainText('1/2');
});

test('check rápido: marca a missão pelo círculo, com confirmação definitiva', async ({ page }) => {
  await abrir(page);
  await page.getByRole('button', { name: 'Marcar como cumprida: Bloco de estudo' }).first().click();
  await expect(page.getByText('não pode ser desfeita')).toBeVisible();
  await page.getByRole('button', { name: 'Missão cumprida' }).click();
  await expect(page.getByText('Escolha o que foi este bloco.')).toBeVisible();
  await page.getByRole('button', { name: 'Revisão', exact: true }).click();
  await page.getByLabel('Questões').fill('12');
  await page.getByLabel('Acertos').fill('9');
  await page.getByRole('button', { name: 'Missão cumprida' }).click();
  await expect(page.getByRole('button', { name: 'Bloco de estudo: concluída' })).toBeVisible();
  await expect(page.locator('.pilar.p-intelectual')).toContainText('1/2');
  await expect(page.locator('.hoje-numero')).toContainText('25');
  // musculação: registra exatamente como planejado
  await page.getByRole('button', { name: 'Marcar como cumprida: [FICTÍCIO] Musculação — peito' }).click();
  await expect(page.getByText('exatamente como planejadas')).toBeVisible();
  await page.getByRole('button', { name: 'Missão cumprida' }).click();
  await expect(page.locator('.pilar.p-fisico')).toContainText('1/2');
  await expect(page.locator('.horizonte .tocha.acesa')).toHaveCount(2);
});

test('valor fora do comum gera alerta na revisão', async ({ page }) => {
  await abrir(page);
  await page.getByRole('link', { name: 'Iniciar com cronômetro: [FICTÍCIO] Corrida contínua' }).click();
  await page.getByRole('button', { name: 'Esqueci o cronômetro' }).click();
  await page.getByLabel('Duração da sessão (minutos)').fill('40');
  await page.getByLabel('Distância (km)').fill('50');
  await page.getByLabel('Tempo da corrida').fill('3:00:00');
  await page.getByRole('button', { name: 'Revisar registro' }).click();
  await expect(page.getByText(/Distância bem acima do planejado/)).toBeVisible();
});

test('atividade futura: só consulta, sem execução', async ({ page }) => {
  await abrir(page, '/calendario');
  const amanha = await page.evaluate(() => {
    const d = new Date(Date.now() + 86_400_000);
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d);
  });
  await page.goto(`/#/dia/${amanha}`);
  await page.getByRole('link', { name: /Corrida/ }).first().click();
  await expect(page.getByText(/Consulta antecipada/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Iniciar sessão' })).toHaveCount(0);
  // Acesso direto à rota de missão também é bloqueado
  await page.goto(`/#/missao/${encodeURIComponent(`${amanha}#corrida`)}`);
  await expect(page.getByText('A execução só é liberada no dia programado.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Iniciar sessão' })).toHaveCount(0);
});

test('relógio do tablet adiantado: aviso e registro bloqueado (D3)', async ({ page }) => {
  await page.clock.install({ time: Date.now() + 3 * 86_400_000 });
  await abrir(page);
  await expect(page.getByText(/O relógio do tablet difere da hora real/)).toBeVisible();
  // "Hoje" continua sendo a data real (hora do servidor)
  await expect(page.getByRole('button', { name: 'Marcar como cumprida: Bloco de estudo' }).first()).toBeDisabled();
  await page.getByRole('link', { name: 'Iniciar com cronômetro: Bloco de estudo' }).first().click();
  await expect(page.getByRole('button', { name: 'Iniciar sessão' })).toBeDisabled();
});

test('sem conexão: consulta livre, registro bloqueado', async ({ page, context }) => {
  await abrir(page);
  await context.setOffline(true);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByText('Sem conexão para confirmar a hora.')).toBeVisible();
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Calendário' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Calendário' })).toBeVisible();
  await context.setOffline(false);
});

test('backup, restauração em app vazio e recusa de arquivo adulterado', async ({ page, browser }, info) => {
  await abrir(page);
  await executarBlocoEstudo(page, '20', '15');
  await abrir(page, '/relatorios/dados');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Gerar backup' }).click()]);
  mkdirSync('test-results/bkp', { recursive: true });
  const caminho = `test-results/bkp/${info.project.name}-backup.json`;
  await dl.saveAs(caminho);
  expect(dl.suggestedFilename()).toMatch(/^htk-backup-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(page.getByText(/Backup gerado com 1 registro/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Escolher arquivo de backup' })).toBeDisabled();

  // Arquivo adulterado
  const adulterado = JSON.parse(readFileSync(caminho, 'utf8'));
  adulterado.registros[0].resultado.acertos = 20;
  const caminhoAdult = `test-results/bkp/${info.project.name}-adulterado.json`;
  writeFileSync(caminhoAdult, JSON.stringify(adulterado));

  const ctx2 = await browser.newContext({ baseURL: info.project.use.baseURL, timezoneId: 'America/Sao_Paulo' });
  const p2 = await ctx2.newPage();
  await p2.goto('/#/relatorios/dados');
  await expect(p2.getByText(/Íntegro\. 0 registros/)).toBeVisible();
  await p2.locator('input[type=file]').setInputFiles(caminhoAdult);
  await p2.getByRole('button', { name: 'Restaurar', exact: true }).click();
  await expect(p2.getByText(/alterado ou está corrompido/)).toBeVisible();

  await p2.locator('input[type=file]').setInputFiles(caminho);
  await p2.getByRole('button', { name: 'Restaurar', exact: true }).click();
  await expect(p2.getByText('Backup restaurado: 1 registro.')).toBeVisible();
  await expect(p2.getByText(/Íntegro\./)).toBeVisible();
  await ctx2.close();
});

test('relatórios: AAR, mês, evolução, histórico', async ({ page }) => {
  await abrir(page);
  await executarBlocoEstudo(page);
  await abrir(page, '/relatorios/dia');
  await expect(page.getByText('conclusão do dia')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Concluído \(1\)/ })).toBeVisible();
  await page.getByRole('link', { name: 'Mês' }).click();
  await expect(page.getByRole('heading', { name: 'Metas do mês' })).toBeVisible();
  await expect(page.getByText('[FICTÍCIO] horas no mês')).toBeVisible();
  await page.getByRole('link', { name: 'Evolução' }).click();
  await expect(page.getByText('Missões cumpridas (%)')).toBeVisible();
  await page.getByRole('link', { name: 'Histórico' }).click();
  await expect(page.getByRole('cell', { name: /\(hoje\)/ })).toBeVisible();
});

test('capturas de tela para revisão', async ({ browser }, info) => {
  const vp = info.project.use.viewport!;
  const ctx = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: vp, deviceScaleFactor: 2, timezoneId: 'America/Sao_Paulo', hasTouch: true });
  const page = await ctx.newPage();
  await abrir(page);
  await executarBlocoEstudo(page);
  mkdirSync('docs/capturas', { recursive: true });
  const nome = info.project.name;
  await page.screenshot({ path: `docs/capturas/${nome}-dashboard.png`, fullPage: true });
  await page.getByRole('link', { name: 'Iniciar com cronômetro: [FICTÍCIO] Corrida contínua' }).click();
  await page.getByRole('button', { name: 'Iniciar sessão' }).click();
  await page.waitForTimeout(2100);
  await page.screenshot({ path: `docs/capturas/${nome}-missao.png`, fullPage: true });
  await page.getByRole('button', { name: 'Encerrar sessão' }).click();
  await page.getByLabel('Distância (km)').fill('5,1');
  await page.getByLabel('Tempo da corrida').fill('27:42');
  await page.getByRole('button', { name: 'Revisar registro' }).click();
  await page.screenshot({ path: `docs/capturas/${nome}-revisao.png`, fullPage: true });
  await abrir(page, '/calendario');
  await page.screenshot({ path: `docs/capturas/${nome}-calendario.png`, fullPage: true });
  await abrir(page, '/intelectual');
  await page.screenshot({ path: `docs/capturas/${nome}-intelectual.png`, fullPage: true });
  await abrir(page, '/relatorios/dia');
  await page.screenshot({ path: `docs/capturas/${nome}-relatorio.png`, fullPage: true });
  await ctx.close();
});
