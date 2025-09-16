// Clase para formatear visualmente
class ConceptView {
  static renderItem(item, onDelete, onDetail) {
    const li = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = `${item.id}: ${item.title} — ${item.description}`;
    const del = document.createElement('button');
    del.textContent = 'Eliminar';
    del.onclick = () => onDelete(item.id);
    const ver = document.createElement('button');
    ver.textContent = 'Ver detalle';
    ver.onclick = () => onDetail(item.id);
    li.append(text, ver, del);
    return li;
  }
}

async function fetchJSON(url, options = {}) {
  // Solo mandamos Content-Type si hay body (POST); para DELETE/GET no hace falta.
  const headers = options.body ? { 'Content-Type': 'application/json' } : {};
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // Si algún endpoint responde 204, devolvemos null
  return res.status === 204 ? null : res.json();
}


async function loadList() {
  const list = document.getElementById('list');
  list.innerHTML = '';
  try {
    const data = await fetchJSON('/api/concepts');
    if (!data.length) {
      list.innerHTML = '<li>No hay conceptos cargados.</li>';
      return;
    }
    data.forEach(item => {
      const li = ConceptView.renderItem(
        item,
        async (id) => {
          await fetchJSON(`/api/concepts/${id}`, { method: 'DELETE' });
          loadList();
        },
        async (id) => {
          const detail = await fetchJSON(`/api/concepts/${id}`);
          alert(`ID: ${detail.id}\nTítulo: ${detail.title}\nDescripción: ${detail.description}`);
        }
      );
      list.appendChild(li);
    });
  } catch (e) {
    list.innerHTML = `<li>Error: ${e.message}</li>`;
  }
}

document.getElementById('form').addEventListener('submit', async e => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  if (!title || !description) return alert('Completá ambos campos');
  await fetchJSON('/api/concepts', { method: 'POST', body: JSON.stringify({ title, description }) });
  e.target.reset();
  loadList();
});

document.getElementById('btn-refresh').onclick = loadList;
document.getElementById('btn-delete-all').onclick = async () => {
  if (!confirm('¿Eliminar todos los conceptos?')) return;
  await fetchJSON('/api/concepts', { method: 'DELETE' });
  loadList();
};

window.onload = loadList;
