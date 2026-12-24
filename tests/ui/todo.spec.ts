import { test, expect } from '../../fixtures/ui.fixture';
import type { TodoFilter } from '../../pages/todo.page';
import { todos } from '../../test-data/todos';

test.describe('TodoMVC', () => {
  test('adds a todo and updates the remaining count', async ({ todoPage }) => {
    await todoPage.addTodo(todos.first);

    await expect(todoPage.todoLabels).toHaveText([todos.first]);
    await expect(todoPage.item(todos.first).getByRole('checkbox')).not.toBeChecked();
    await expect(todoPage.remainingCount).toHaveText('1 item left');
    await expect(todoPage.newTodo).toBeEmpty();
  });

  test('completes a todo and preserves the other active item', async ({ todoPage }) => {
    await todoPage.addTodo(todos.first);
    await todoPage.addTodo(todos.second);

    await todoPage.completeTodo(todos.first);

    await expect(todoPage.item(todos.first).getByRole('checkbox')).toBeChecked();
    await expect(todoPage.item(todos.first)).toHaveClass(/completed/);
    await expect(todoPage.item(todos.second).getByRole('checkbox')).not.toBeChecked();
    await expect(todoPage.todoLabels).toHaveText([todos.first, todos.second]);
    await expect(todoPage.remainingCount).toHaveText('1 item left');
  });

  test('deletes only the selected todo', async ({ todoPage }) => {
    await todoPage.addTodo(todos.first);
    await todoPage.addTodo(todos.second);

    await todoPage.deleteTodo(todos.first);

    await expect(todoPage.item(todos.first)).toHaveCount(0);
    await expect(todoPage.todoLabels).toHaveText([todos.second]);
    await expect(todoPage.remainingCount).toHaveText('1 item left');
  });

  const filterScenarios: { filter: TodoFilter; expectedTitle: string }[] = [
    { filter: 'Active', expectedTitle: todos.second },
    { filter: 'Completed', expectedTitle: todos.first },
  ];

  for (const { filter, expectedTitle } of filterScenarios) {
    test(`shows only ${filter.toLowerCase()} todos and restores all items`, async ({
      todoPage,
    }) => {
      await todoPage.addTodo(todos.first);
      await todoPage.addTodo(todos.second);
      await todoPage.completeTodo(todos.first);

      await todoPage.filterBy(filter);

      await expect(todoPage.todoLabels).toHaveText([expectedTitle]);
      await expect(todoPage.remainingCount).toHaveText('1 item left');

      await todoPage.filterBy('All');

      await expect(todoPage.todoLabels).toHaveText([todos.first, todos.second]);
    });
  }

  test('does not create a todo from whitespace-only input', async ({ todoPage }) => {
    await todoPage.addTodo('   ');
    // A valid todo anchors the check: positive assertions wait for the list to update.
    await todoPage.addTodo(todos.first);

    await expect(todoPage.todoLabels).toHaveText([todos.first]);
    await expect(todoPage.todoLabels.filter({ hasText: /^\s*$/ })).toHaveCount(0);
    await expect(todoPage.remainingCount).toHaveText('1 item left');
  });
});
