import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, errorMessage } from '../api';
import { onImageError, productImage } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS, formatMoney } from '../lib/format';
import { OrderCard } from './Orders';

const TABS = [
  { id: 'products', label: 'Produtos' },
  { id: 'categories', label: 'Categorias' },
  { id: 'orders', label: 'Pedidos' },
];

const EMPTY_PRODUCT = { name: '', description: '', price: '', imageUrl: '', stockQuantity: '', categoryId: '', active: true };
const inputClass = 'mt-1 w-full rounded-xl border border-[#dfd5c2] bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-[#31573f]/40';
const primaryButton = 'rounded-full bg-[#31573f] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#274633] disabled:bg-stone-300';
const ghostButton = 'rounded-full border border-[#dfd5c2] px-4 py-2 text-sm transition hover:bg-[#efe6d6]';
const REVENUE_STATUSES = ['PAID', 'SHIPPED', 'DELIVERED'];

const Stat = ({ label, value }) => (
  <div className="rounded-2xl bg-white p-5 shadow-sm">
    <p className="text-sm text-[#766a58]">{label}</p>
    <p className="mt-1 font-serif text-3xl">{value}</p>
  </div>
);

const ProductForm = ({ initial, categories, onCancel, onSaved }) => {
  const { notify } = useStore();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isEdit = Boolean(initial.id);

  const set = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm({ ...form, [field]: value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
      stockQuantity: Number(form.stockQuantity),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      active: form.active,
    };
    try {
      if (isEdit) {
        await api.put(`/products/${initial.id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      notify(isEdit ? 'Produto atualizado.' : 'Produto criado.');
      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível salvar o produto.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-[#dfd5c2] bg-[#fbf8f2] p-5">
      <h3 className="font-serif text-2xl">{isEdit ? `Editar: ${initial.name}` : 'Novo produto'}</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold md:col-span-2">Nome
          <input className={inputClass} required maxLength={120} value={form.name} onChange={set('name')} />
        </label>
        <label className="text-sm font-semibold md:col-span-2">Descrição
          <textarea className={`${inputClass} min-h-24`} maxLength={600} value={form.description} onChange={set('description')} />
        </label>
        <label className="text-sm font-semibold">Preço (R$)
          <input className={inputClass} required type="number" min="0.01" step="0.01" value={form.price} onChange={set('price')} />
        </label>
        <label className="text-sm font-semibold">Estoque
          <input className={inputClass} required type="number" min="0" step="1" value={form.stockQuantity} onChange={set('stockQuantity')} />
        </label>
        <label className="text-sm font-semibold">Categoria
          <select className={inputClass} value={form.categoryId} onChange={set('categoryId')}>
            <option value="">Sem categoria</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">URL da imagem
          <input className={inputClass} type="url" maxLength={600} placeholder="https://…" value={form.imageUrl} onChange={set('imageUrl')} />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-[#31573f]" checked={form.active} onChange={set('active')} />
          Visível na loja
        </label>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm text-[#81522b]">{error}</p>}
      <div className="mt-5 flex gap-3">
        <button type="submit" className={primaryButton} disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" className={ghostButton} onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  );
};

const ProductsTab = ({ products, categories, reload }) => {
  const { notify } = useStore();
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? products.filter((product) => product.name.toLowerCase().includes(term)) : products;
  }, [products, query]);

  const toggleActive = async (product) => {
    try {
      if (product.active) {
        await api.delete(`/products/${product.id}`);
        notify(`${product.name} foi ocultado da loja.`);
      } else {
        await api.put(`/products/${product.id}`, {
          name: product.name,
          description: product.description,
          price: product.price,
          imageUrl: product.imageUrl,
          stockQuantity: product.stockQuantity,
          categoryId: product.category?.id ?? null,
          active: true,
        });
        notify(`${product.name} voltou para a loja.`);
      }
      reload();
    } catch (err) {
      notify(errorMessage(err, 'Não foi possível alterar o produto.'), 'error');
    }
  };

  const startEdit = (product) => setEditing({
    id: product.id,
    name: product.name,
    description: product.description || '',
    price: product.price,
    imageUrl: product.imageUrl || '',
    stockQuantity: product.stockQuantity,
    categoryId: product.category?.id || '',
    active: product.active,
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input className="w-full max-w-xs rounded-full border border-[#dfd5c2] bg-white px-4 py-2" placeholder="Buscar produto" value={query} onChange={(event) => setQuery(event.target.value)} />
        {!editing && <button className={primaryButton} onClick={() => setEditing(EMPTY_PRODUCT)}>+ Novo produto</button>}
      </div>

      {editing && (
        <ProductForm
          key={editing.id || 'new'}
          initial={editing}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[#efe6d6] text-xs uppercase tracking-wider text-[#766a58]">
            <tr>
              <th className="p-4">Produto</th>
              <th className="p-4">Categoria</th>
              <th className="p-4 text-right">Preço</th>
              <th className="p-4 text-right">Estoque</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe6d6]">
            {filtered.map((product) => (
              <tr key={product.id} className={product.active ? '' : 'text-[#9a8f7d]'}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={productImage(product.imageUrl)} onError={onImageError} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    <span className="font-medium">{product.name}</span>
                  </div>
                </td>
                <td className="p-4">{product.category?.name || '—'}</td>
                <td className="p-4 text-right">{formatMoney(product.price)}</td>
                <td className={`p-4 text-right ${product.stockQuantity <= 5 ? 'font-semibold text-[#81522b]' : ''}`}>{product.stockQuantity}</td>
                <td className="p-4">
                  <span className={`rounded-full px-3 py-1 text-xs ${product.active ? 'bg-[#e3ecd9] text-[#31573f]' : 'bg-stone-100 text-stone-600'}`}>
                    {product.active ? 'Ativo' : 'Oculto'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button className={ghostButton} onClick={() => startEdit(product)}>Editar</button>
                    <button className={ghostButton} onClick={() => toggleActive(product)}>{product.active ? 'Ocultar' : 'Reativar'}</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-[#766a58]">Nenhum produto encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const CategoriesTab = ({ categories, products, reload }) => {
  const { notify } = useStore();
  const [form, setForm] = useState({ id: null, name: '', description: '' });
  const [busy, setBusy] = useState(false);

  const countByCategory = useMemo(() => products.reduce((acc, product) => {
    const key = product.category?.id;
    if (key) acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {}), [products]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = { name: form.name.trim(), description: form.description.trim() || null };
    try {
      if (form.id) {
        await api.put(`/categories/${form.id}`, payload);
        notify('Categoria atualizada.');
      } else {
        await api.post('/categories', payload);
        notify('Categoria criada.');
      }
      setForm({ id: null, name: '', description: '' });
      reload();
    } catch (err) {
      notify(errorMessage(err, 'Não foi possível salvar a categoria.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <ul className="divide-y divide-[#efe6d6] rounded-2xl bg-white shadow-sm">
        {categories.map((category) => (
          <li key={category.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-medium">{category.name}</p>
              <p className="text-sm text-[#766a58]">{category.description || 'Sem descrição'} · {countByCategory[category.id] || 0} produto(s)</p>
            </div>
            <button className={ghostButton} onClick={() => setForm({ id: category.id, name: category.name, description: category.description || '' })}>Editar</button>
          </li>
        ))}
        {categories.length === 0 && <li className="p-8 text-center text-[#766a58]">Nenhuma categoria cadastrada.</li>}
      </ul>

      <form onSubmit={submit} className="h-fit rounded-2xl border border-[#dfd5c2] bg-[#fbf8f2] p-5">
        <h3 className="font-serif text-2xl">{form.id ? 'Editar categoria' : 'Nova categoria'}</h3>
        <label className="mt-4 block text-sm font-semibold">Nome
          <input className={inputClass} required maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </label>
        <label className="mt-4 block text-sm font-semibold">Descrição
          <input className={inputClass} maxLength={255} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        <div className="mt-5 flex gap-3">
          <button type="submit" className={primaryButton} disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
          {form.id && <button type="button" className={ghostButton} onClick={() => setForm({ id: null, name: '', description: '' })}>Cancelar</button>}
        </div>
      </form>
    </section>
  );
};

const OrdersTab = ({ orders, reload }) => {
  const { notify } = useStore();
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);

  const changeStatus = async (order, status) => {
    if (status === order.status) return;
    if (status === 'CANCELLED' && !window.confirm(`Cancelar o pedido #${order.id}? Os itens voltam para o estoque.`)) return;
    setBusyId(order.id);
    try {
      await api.patch(`/orders/${order.id}/status`, { status });
      notify(`Pedido #${order.id} atualizado.`);
      reload();
    } catch (err) {
      notify(errorMessage(err, 'Não foi possível atualizar o pedido.'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const visible = filter ? orders.filter((order) => order.status === filter) : orders;

  return (
    <section className="space-y-5">
      <label className="flex items-center gap-2 text-sm">
        <span className="text-[#766a58]">Filtrar por status</span>
        <select className="rounded-full border border-[#dfd5c2] bg-white px-4 py-2" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="">Todos</option>
          {Object.entries(ORDER_STATUS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      {visible.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-[#766a58]">Nenhum pedido por aqui.</p>}
      {visible.map((order) => (
        <OrderCard key={order.id} order={order}>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#efe6d6] pt-4 text-sm">
            <span className="text-[#766a58]">Alterar status:</span>
            <select
              className="rounded-full border border-[#dfd5c2] bg-white px-4 py-2 disabled:opacity-50"
              value={order.status}
              disabled={busyId === order.id || order.status === 'CANCELLED'}
              onChange={(event) => changeStatus(order, event.target.value)}
            >
              {['PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].concat(
                ['PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(order.status) ? [] : [order.status],
              ).map((value) => <option key={value} value={value}>{ORDER_STATUS[value]?.label || value}</option>)}
            </select>
          </div>
        </OrderCard>
      ))}
    </section>
  );
};

const Admin = () => {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setError('');
    try {
      const [productsRes, categoriesRes, ordersRes] = await Promise.all([
        api.get('/products', { params: { onlyActive: false, size: 500, sort: 'name,asc' } }),
        api.get('/categories'),
        api.get('/orders'),
      ]);
      setProducts(productsRes.data.content || []);
      setCategories(categoriesRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível carregar os dados do painel.'));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const revenue = orders
    .filter((order) => REVENUE_STATUSES.includes(order.status))
    .reduce((sum, order) => sum + Number(order.total), 0);
  const lowStock = products.filter((product) => product.active && product.stockQuantity <= 5).length;
  const pending = orders.filter((order) => order.status === 'PAID').length;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="font-serif text-4xl">Painel administrativo</h1>
      <p className="mt-2 text-[#766a58]">Gerencie catálogo, categorias e pedidos da loja.</p>

      {error && <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm text-[#81522b]">{error}</div>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Faturamento" value={formatMoney(revenue)} />
        <Stat label="Pedidos" value={orders.length} />
        <Stat label="Aguardando envio" value={pending} />
        <Stat label="Estoque baixo (≤ 5)" value={lowStock} />
      </div>

      <div className="mt-10 flex gap-2 border-b border-[#dfd5c2]" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            className={`-mb-px border-b-2 px-4 py-3 text-sm transition ${tab === item.id ? 'border-[#31573f] font-semibold text-[#31573f]' : 'border-transparent text-[#766a58] hover:text-[#2f2a22]'}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'products' && <ProductsTab products={products} categories={categories} reload={reload} />}
        {tab === 'categories' && <CategoriesTab categories={categories} products={products} reload={reload} />}
        {tab === 'orders' && <OrdersTab orders={orders} reload={reload} />}
      </div>
    </main>
  );
};

export default Admin;
