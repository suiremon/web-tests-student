import { test, expect } from '@playwright/test';
import { RecentlyViewedPage } from '../../pages/recentlyViewedPage.js';

const cardSelector = 'a[href^="/advertisements/"]:not([href="/advertisements/create"])';

async function availablePaths(page, count) {
  await page.goto('/');
  const cards = page.locator(cardSelector);
  await expect(cards.nth(count - 1)).toBeVisible();
  const paths = await cards.evaluateAll(nodes => [...new Set(nodes.map(node => node.getAttribute('href')))]);
  expect(paths.length, 'At least six available advertisements are needed for the limit check').toBeGreaterThanOrEqual(count);
  return paths.slice(0, count);
}

async function viewAndFind(page, history, path) {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const title = await page.getByRole('heading', { level: 1 }).innerText();
  test.info().annotations.push({ type: 'viewed-advertisement', description: `${path}: ${title}` });
  await expect(page.getByRole('heading', { level: 1 }), 'Advertisement must be available before checking history').not.toHaveText(/не найден/i);
  await page.getByRole('link', { name: 'Недавно просмотренные', exact: true }).click();
  await expect(history.heading).toBeVisible();
  const card = page.locator(`a[href="${path}"]`);
  await expect(card).toBeVisible();
  await expect(card).toContainText(title);
  return card;
}

test('пустая история гостя: заглушка и недоступные кнопки', async ({ page }) => {
  const history = new RecentlyViewedPage(page);
  await history.open();
  await expect(history.heading).toBeVisible();
  await expect(page.getByText('Вы ещё не смотрели объявления', { exact: true })).toBeVisible();
  await expect(history.cards).toHaveCount(0);
  await expect(history.clearButton).toBeDisabled();
  await expect(history.sortButton).toBeDisabled();
});

test('просмотр гостем попадает в историю и позволяет вернуться в карточку', async ({ page }) => {
  const history = new RecentlyViewedPage(page);
  const [path] = await availablePaths(page, 1);
  await history.open();
  await expect(page.getByText('Вы ещё не смотрели объявления', { exact: true })).toBeVisible();
  const card = await viewAndFind(page, history, path);
  await expect(history.cards).toHaveCount(1);
  await card.click();
  await expect(page).toHaveURL(url => url.pathname === path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('шестой просмотр вытесняет первый, порядок зависит от просмотра', async ({ page }) => {
  const history = new RecentlyViewedPage(page);
  const paths = await availablePaths(page, 6);
  // Deliberately differ from listing order to avoid confusing creation and view order.
  const visited = [paths[0], paths[2], paths[4], paths[1], paths[3], paths[5]];
  const firstFive = visited.slice(0, 5);
  for (const path of firstFive) {
    await viewAndFind(page, history, path);
  }
  const cardPaths = () => history.cards.evaluateAll(cards => cards.map(card => card.getAttribute('href')));
  await expect.poll(cardPaths).toEqual([...firstFive].reverse());
  await viewAndFind(page, history, visited[5]);
  await expect(history.cards).toHaveCount(5);
  await expect.poll(cardPaths).toEqual(visited.slice(-5).reverse());
  await expect(page.locator(`a[href="${visited[0]}"]`)).toHaveCount(0);
  // Оба направления сортируют одни и те же пять записей по времени просмотра.
  const lastFive = visited.slice(-5);
  for (const [label, expected] of [['Сначала старые', lastFive], ['Сначала новые', [...lastFive].reverse()]]) {
    await history.sortButton.click();
    await expect(history.sortButton).toContainText(label);
    await expect.poll(cardPaths).toEqual(expected);
  }
});

test('очистка гостевой истории без подтверждения оставляет заглушку', async ({ page }) => {
  const history = new RecentlyViewedPage(page);
  const [path] = await availablePaths(page, 1);
  await viewAndFind(page, history, path);
  const dialogs = [];
  page.on('dialog', async dialog => {
    dialogs.push(dialog.type());
    await dialog.dismiss();
  });
  await history.clearButton.click();
  await expect(page.getByText('Вы ещё не смотрели объявления', { exact: true })).toBeVisible();
  expect(dialogs, 'Clearing history must not ask for confirmation').toEqual([]);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(history.cards).toHaveCount(0);
  await page.reload();
  await expect(history.cards).toHaveCount(0);
  await expect(page.getByText('Вы ещё не смотрели объявления', { exact: true })).toBeVisible();
});
