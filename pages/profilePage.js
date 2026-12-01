import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.emailRow = page.getByText('Email:', { exact: true }).locator('..');
  }
}
