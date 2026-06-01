import { useEffect, useState } from 'react';

type SampleItem = {
  id: number;
  name: string;
};

export default function App() {
  const [items, setItems] = useState<SampleItem[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');

  async function loadItems() {
    const response = await fetch('/api/items');
    setItems(await response.json());
  }

  async function createItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    setName('');
    await loadItems();
  }

  function startEdit(item: SampleItem) {
    setEditingId(item.id);
    setEditingName(item.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingName('');
  }

  async function updateItem(id: number) {
    if (!editingName.trim()) {
      return;
    }

    await fetch(`/api/items/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editingName }),
    });

    cancelEdit();
    await loadItems();
  }

  async function deleteItem(id: number) {
    await fetch(`/api/items/${id}`, {
      method: 'DELETE',
    });

    if (editingId === id) {
      cancelEdit();
    }

    await loadItems();
  }

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <main className="app-shell">
      <section className="panel">
        <h1>Sample Items</h1>

        <form className="item-form" onSubmit={createItem}>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Item name"
          />
          <button type="submit">Add</button>
        </form>

        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id}>
              <span className="item-id">#{item.id}</span>

              {editingId === item.id ? (
                <input
                  className="edit-input"
                  value={editingName}
                  onChange={(event) => setEditingName(event.target.value)}
                  aria-label={`Edit item ${item.id}`}
                />
              ) : (
                <strong>{item.name}</strong>
              )}

              <div className="item-actions">
                {editingId === item.id ? (
                  <>
                    <button type="button" className="save-button" onClick={() => updateItem(item.id)}>
                      Save
                    </button>
                    <button type="button" className="secondary-button" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" className="secondary-button" onClick={() => startEdit(item)}>
                    Edit
                  </button>
                )}

                <button type="button" className="danger-button" onClick={() => deleteItem(item.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
