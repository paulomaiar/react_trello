import { test, expect } from '@playwright/test';
import {
  coluna,
  excluirTarefa,
  fazerLogin,
  prepararFormularioTarefa,
} from './helpers.js';

test('CT-02: texto vazio mostra o erro da API e mantém o modal aberto', async ({ page }) => {
  const identificador = Date.now();

  await fazerLogin(page);
  await page.getByRole('button', { name: 'Adicionar tarefa em A fazer' }).click();
  await expect(page.getByRole('heading', { name: 'Nova tarefa', exact: true })).toBeVisible();
  await prepararFormularioTarefa(page, identificador);
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();

  await expect(page.getByText("O campo 'texto' é obrigatório", { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nova tarefa', exact: true })).toBeVisible();
});

test('Logout: Sair encerra a sessão e protege a rota raiz', async ({ page }) => {
  await fazerLogin(page);

  await page.getByRole('link', { name: 'Sair', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByPlaceholder('Usuário')).toBeVisible();

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
});

test('Desafio: concluir, reabrir, persistir e excluir tarefa', async ({ page }) => {
  const nome = `Tarefa E2E desafio ${Date.now()}`;

  await fazerLogin(page);
  await page.getByRole('button', { name: 'Adicionar tarefa em A fazer' }).click();
  await page.getByLabel('Tarefa', { exact: true }).fill(nome);
  await prepararFormularioTarefa(page, nome);
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();

  const tarefaAFazer = coluna(page, 'A fazer').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaAFazer).toBeVisible();

  await tarefaAFazer.getByRole('button', { name: 'Concluir', exact: true }).click();
  const tarefaConcluida = coluna(page, 'Concluída').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaConcluida).toBeVisible();

  await tarefaConcluida.getByRole('button', { name: 'Reabrir', exact: true }).click();
  const tarefaReaberta = coluna(page, 'A fazer').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaReaberta).toBeVisible();

  await page.reload();
  const tarefaPersistida = coluna(page, 'A fazer').getByRole('listitem').filter({
    hasText: nome,
  });
  await expect(tarefaPersistida).toBeVisible();

  await excluirTarefa(page, tarefaPersistida, nome);
});
