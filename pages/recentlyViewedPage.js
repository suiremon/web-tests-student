import { BasePage } from './basePage.js';

export class RecentlyViewedPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Недавно просмотренные', exact: true });
    this.clearButton = page.locator('[data-marker="recently-viewed-clear-button"]');
    this.sortButton = page.locator('[data-marker="recently-viewed-sort-button"]');
    this.cards = page.locator('a[href^="/advertisements/"]:not([href="/advertisements/create"])');
  }

  async open() {
    await super.open('/recently-viewed');
  }
}
