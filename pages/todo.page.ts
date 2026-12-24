import type { Locator, Page } from '@playwright/test';

export type TodoFilter = 'All' | 'Active' | 'Completed';

export class TodoPage {
  readonly newTodo: Locator;
  readonly todoItems: Locator;
  readonly todoLabels: Locator;
  readonly remainingCount: Locator;

  constructor(private readonly page: Page) {
    this.newTodo = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoLabels = page.getByTestId('todo-title');
    this.remainingCount = page.getByTestId('todo-count');
  }

  async goto(): Promise<void> {
    await this.page.goto('/todomvc/');
  }

  item(title: string): Locator {
    return this.todoItems.filter({
      has: this.page.getByTestId('todo-title').getByText(title, { exact: true }),
    });
  }

  async addTodo(title: string): Promise<void> {
    await this.newTodo.fill(title);
    await this.newTodo.press('Enter');
  }

  async completeTodo(title: string): Promise<void> {
    await this.item(title).getByRole('checkbox').check();
  }

  async deleteTodo(title: string): Promise<void> {
    const item = this.item(title);
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async filterBy(filter: TodoFilter): Promise<void> {
    await this.page.getByRole('link', { name: filter, exact: true }).click();
  }
}
