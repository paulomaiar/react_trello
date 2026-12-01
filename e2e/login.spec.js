import { test, expect } from '@playwright/test';
import { coluna, credenciaisE2E, fazerLogin } from './helpers.js';

test.describe('Login', () => {
  test('login válido abre o painel de tarefas', async ({ page }) => {
    await fazerLogin(page);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      coluna(page, 'A fazer').getByRole('heading', { name: 'A fazer' })
    ).toBeVisible();
  });

  test('CT-07: senha incorreta exibe erro e mantém a tela de login', async ({ page }) => {
    const { email, senha } = credenciaisE2E();

    await page.goto('/login');
    await page.getByPlaceholder('Usuário').fill(email);
    await page.getByPlaceholder('Senha').fill(`${senha}-incorreta`);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();

    await expect(page.locator('.login-erro')).toBeVisible();
    await expect(page.locator('.login-erro')).toContainText('Credenciais inválidas');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('CT-08: a raiz redireciona para login sem sessão', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByPlaceholder('Usuário')).toBeVisible();
  });
});
