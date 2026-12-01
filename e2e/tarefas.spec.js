import { test, expect } from '@playwright/test';
import {
  coluna,
  excluirTarefa,
  fazerLogin,
  prepararFormularioTarefa,
} from './helpers.js';

test('ciclo de vida de uma tarefa: criar, mover e excluir', async ({ page }) => {
  const nome = `Tarefa E2E ${Date.now()}`;

  await fazerLogin(page);
  await page.getByRole('button', { name: 'Adicionar tarefa em A fazer' }).click();
  await expect(page.getByRole('heading', { name: 'Nova tarefa', exact: true })).toBeVisible();
  await page.getByLabel('Tarefa', { exact: true }).fill(nome);
  await prepararFormularioTarefa(page, nome);
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();

  const tarefaAFazer = coluna(page, 'A fazer').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaAFazer).toBeVisible();

  await page.reload();
  const tarefaPersistida = coluna(page, 'A fazer').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaPersistida).toBeVisible();

  await tarefaPersistida.getByRole('button', { name: 'Concluir', exact: true }).click();
  const tarefaConcluida = coluna(page, 'Concluída').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaConcluida).toBeVisible();

  await excluirTarefa(page, tarefaConcluida, nome);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: nome })).toHaveCount(0);
});
