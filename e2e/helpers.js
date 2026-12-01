import { expect } from '@playwright/test';

export function credenciaisE2E() {
  const { E2E_EMAIL, E2E_SENHA } = process.env;

  if (
    !E2E_EMAIL ||
    !E2E_SENHA ||
    E2E_EMAIL === 'seu-email@exemplo.com' ||
    E2E_SENHA === 'sua-senha'
  ) {
    throw new Error('Preencha E2E_EMAIL e E2E_SENHA em e2e/.env antes de executar os testes.');
  }

  return { email: E2E_EMAIL, senha: E2E_SENHA };
}

export async function fazerLogin(page) {
  const { email, senha } = credenciaisE2E();

  await page.goto('/login');
  await page.getByPlaceholder('Usuário').fill(email);
  await page.getByPlaceholder('Senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(coluna(page, 'A fazer')).toBeVisible();
}

export function coluna(page, titulo) {
  return page.locator('.coluna').filter({
    has: page.getByRole('heading', { name: titulo }),
  });
}

export async function prepararFormularioTarefa(page, identificador) {
  const projeto = page.getByLabel('Projeto', { exact: true });
  const tipoProjeto = await projeto.evaluate((elemento) => elemento.tagName);

  if (tipoProjeto === 'SELECT') {
    const valorProjeto = await projeto.locator('option').evaluateAll((opcoes) => (
      opcoes.find((opcao) => opcao.value)?.value || ''
    ));

    if (valorProjeto) {
      await projeto.selectOption(valorProjeto);
    } else {
      await page.getByRole('button', { name: '+ Novo Projeto' }).click();
      await page.getByPlaceholder('Nome do novo projeto').fill(`Projeto E2E ${identificador}`);
    }
  } else {
    await projeto.fill(`Projeto E2E ${identificador}`);
  }

  const prioridade = page.getByLabel('Prioridade', { exact: true });
  const valorPrioridade = await prioridade.locator('option').evaluateAll((opcoes) => (
    opcoes.find((opcao) => opcao.value)?.value || ''
  ));

  if (!valorPrioridade) {
    throw new Error('A API não carregou opções válidas para Prioridade.');
  }

  await prioridade.selectOption(valorPrioridade);
}

export async function excluirTarefa(page, card, nome) {
  const confirmacao = page.waitForEvent('dialog').then(async (dialog) => {
    expect(dialog.message()).toBe('Tem certeza que deseja excluir esta tarefa?');
    await dialog.accept();
  });
  await card.getByRole('button', { name: 'Excluir', exact: true }).click();
  await confirmacao;

  await expect(
    page.getByRole('listitem').filter({ hasText: nome })
  ).toHaveCount(0);
}
