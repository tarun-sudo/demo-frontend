import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

type SampleItem = {
  id: number;
  name: string;
};

let items: SampleItem[];

function jsonResponse(body: unknown) {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve(body),
  } as Response);
}

beforeEach(() => {
  items = [{ id: 1, name: 'Initial item' }];

  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      const method = init?.method ?? 'GET';

      if (url === '/api/items' && method === 'GET') {
        return jsonResponse(items);
      }

      if (url === '/api/items' && method === 'POST') {
        const body = JSON.parse(init?.body as string) as Pick<SampleItem, 'name'>;
        const createdItem = { id: 2, name: body.name };
        items = [...items, createdItem];
        return jsonResponse(createdItem);
      }

      if (url === '/api/items/1' && method === 'PUT') {
        const body = JSON.parse(init?.body as string) as Pick<SampleItem, 'name'>;
        items = items.map((item) => (item.id === 1 ? { ...item, name: body.name } : item));
        return jsonResponse(items[0]);
      }

      if (url === '/api/items/1' && method === 'DELETE') {
        items = items.filter((item) => item.id !== 1);
        return jsonResponse(undefined);
      }

      return Promise.reject(new Error(`Unhandled request: ${method} ${url}`));
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('lists items returned by the API', async () => {
    render(<App />);

    expect(await screen.findByText('Initial item')).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
  });

  it('creates a new item', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByPlaceholderText('Item name'), 'Created item');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(screen.getByText('Created item')).toBeInTheDocument());
    expect(fetch).toHaveBeenCalledWith(
      '/api/items',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'Created item' }),
      }),
    );
  });

  it('updates a selected item', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Initial item');
    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const editInput = screen.getByLabelText('Edit item 1');
    await user.clear(editInput);
    await user.type(editInput, 'Updated item');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.getByText('Updated item')).toBeInTheDocument());
    expect(fetch).toHaveBeenCalledWith(
      '/api/items/1',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ name: 'Updated item' }),
      }),
    );
  });

  it('deletes a selected item', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Initial item')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('Initial item')).not.toBeInTheDocument());
    expect(fetch).toHaveBeenCalledWith(
      '/api/items/1',
      expect.objectContaining({
        method: 'DELETE',
      }),
    );
  });
});
