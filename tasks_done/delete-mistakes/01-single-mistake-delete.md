## objective

Allow users to delete an individual mistake from the Learning page so it is removed from both the UI and the SQLite database.

## assigned_agent

backend, frontend

## relevant_files

- `src/lib/db.ts`
- `src/app/api/mistakes/route.ts`
- `src/stores/mistakes.ts`
- `src/app/mistakes/page.tsx`
- `src/lib/utils.ts`
- `tests/api.test.ts`
- `e2e/mistakes.spec.ts`

## implementation_steps

1. Add a database helper to delete a single mistake by id and return the deleted record if it existed.
2. Extend the mistakes API `DELETE` handler to support deleting one mistake by id while preserving the existing clear-all behavior.
3. Add Zustand store support for deleting a mistake and updating in-memory stats.
4. Add a delete action in the Learning UI for individual mistakes, including expanded-state cleanup after removal.
5. Add or update API and E2E coverage for deleting one mistake from the UI and database.

## acceptance_criteria

- A user can delete an individual mistake from the Learning page.
- The deleted mistake disappears from the UI without a full page reload.
- The deleted mistake is removed from the `mistakes` table.
- Deleting one mistake updates Learning stats correctly.
- Relevant automated tests cover the new behavior.

## execution_order

1. backend
2. frontend
3. reviewer
4. tester
