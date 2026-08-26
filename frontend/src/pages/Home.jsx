import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const Home = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState({ number: 0, totalPages: 0, totalElements: 0 });
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', categoryId: '', minPrice: '', maxPrice: '' });
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartBusy, setCartBusy] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [checkout, setCheckout] = useState({ cardHolder: '', cardNumber: '' });

  const cartTotal = useMemo(() => cart?.total || 0, [cart]);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts(0);
  }, [filters]);

  useEffect(() => {
    if (token) {
      loadCart();
    } else {
      setCart(null);
    }
  }, [token]);

  const loadCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (err) {
      setError('Não conseguimos carregar as categorias agora.');
    }
  };

  const loadProducts = async (pageNumber = page.number) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/products', {
        params: {
          page: pageNumber,
          size: 8,
          search: filters.search || undefined,
          categoryId: filters.categoryId || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
        },
      });
      setProducts(response.data.content || []);
      setPage({
        number: response.data.number,
        totalPages: response.data.totalPages,
        totalElements: response.data.totalElements,
      });
    } catch (err) {
      setProducts([]);
      setError('Não conseguimos carregar os produtos. Confira se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const loadCart = async () => {
    try {
      const response = await api.get('/cart');
      setCart(response.data);
    } catch (err) {
      setMessage('Não conseguimos abrir seu carrinho agora.');
    }
  };

  const addToCart = async (product) => {
    if (!token) {
      setMessage('Faça login para adicionar produtos ao carrinho.');
      return;
    }
    setCartBusy(true);
    try {
      const response = await api.post('/cart/items', { productId: product.id, quantity: 1 });
      setCart(response.data);
      setMessage(`${product.name} foi adicionado ao carrinho.`);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Não foi possível adicionar o produto.');
    } finally {
      setCartBusy(false);
    }
  };

  const removeFromCart = async (itemId) => {
    setCartBusy(true);
    try {
      const response = await api.delete(`/cart/items/${itemId}`);
      setCart(response.data);
    } catch (err) {
      setMessage('Não foi possível remover o item.');
    } finally {
      setCartBusy(false);
    }
  };

  const finishOrder = async () => {
    if (!cart?.items?.length) {
      setMessage('Seu carrinho está vazio.');
      return;
    }
    setCheckoutBusy(true);
    try {
      const response = await api.post('/orders/checkout', checkout);
      setCart({ id: cart.id, items: [], total: 0 });
      setMessage(`Pedido #${response.data.id} confirmado. Pagamento aprovado no simulador.`);
      loadProducts(page.number);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Não foi possível finalizar a compra.');
    } finally {
      setCheckoutBusy(false);
    }
  };

  const clearFilters = () => {
    setFilters({ search: '', categoryId: '', minPrice: '', maxPrice: '' });
  };

  return (
    <main>
      <section className="bg-[#81522b] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-[1fr_0.9fr] md:py-16">
          <div className="flex flex-col justify-center">
            <h1 className="max-w-xl font-serif text-5xl leading-tight md:text-6xl">
              Cuidado artesanal para sua rotina.
            </h1>
            <p className="mt-5 max-w-lg text-[#f4ead8]">
              Escolha velas, aromatizadores e kits de autocuidado com uma compra simples, clara e com estoque atualizado na hora.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#shop" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#81522b]">
                Ver produtos
              </a>
              {!token && (
                <Link to="/register" className="rounded-full border border-white/70 px-6 py-3 text-sm font-semibold">
                  Criar conta
                </Link>
              )}
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[28px] bg-[#f1e0c1]">
            <img
              className="h-full w-full object-cover"
              src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1200&q=80"
              alt="Produtos para presente"
            />
            <div className="absolute bottom-5 right-5 rounded-2xl bg-white/90 p-4 text-[#2f2a22] shadow-lg">
              <p className="text-xs uppercase tracking-[0.2em] text-[#31573f]">Pagamento simulado</p>
              <p className="font-serif text-2xl">Estoque seguro</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#dfd5c2] bg-[#efe6d6]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-6 text-sm md:grid-cols-4">
          {['Compra simples', 'Pagamento simulado', 'Estoque atualizado', 'Pedido confirmado'].map((item) => (
            <div key={item} className="rounded-full border border-[#cbbb9f] bg-[#f7f3ea] px-4 py-3 text-center text-[#31573f]">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section id="shop" className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[240px_1fr_330px]">
        <aside className="h-fit rounded-2xl border border-[#dfd5c2] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Filtros</h2>
            <button className="text-sm text-[#81522b] underline-offset-4 hover:underline" onClick={clearFilters}>
              Limpar
            </button>
          </div>
          <label className="mt-5 block text-sm font-semibold">Buscar</label>
          <input
            className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2"
            placeholder="Nome ou descrição"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          />

          <label className="mt-5 block text-sm font-semibold">Categoria</label>
          <select className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2" value={filters.categoryId} onChange={(event) => setFilters({ ...filters, categoryId: event.target.value })}>
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold">Mínimo</label>
              <input className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2" type="number" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-semibold">Máximo</label>
              <input className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2" type="number" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} />
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#766a58]">Mostrando {page.totalElements} resultado(s)</p>
              <h2 className="font-serif text-4xl">Nossos produtos</h2>
            </div>
            <button className="rounded-full border border-[#31573f] px-5 py-2 text-sm text-[#31573f]" onClick={() => loadProducts(page.number)}>
              Atualizar
            </button>
          </div>

          {message && <div className="mb-5 rounded-2xl bg-[#31573f] px-5 py-3 text-sm text-white">{message}</div>}
          {error && <div className="mb-5 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm text-[#81522b]">{error}</div>}

          {loading ? (
            <div className="rounded-2xl bg-white p-10 text-center text-[#766a58]">Carregando produtos...</div>
          ) : (
            products.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center">
                <h3 className="font-serif text-2xl">Nenhum produto encontrado</h3>
                <p className="mt-2 text-sm text-[#766a58]">Tente limpar os filtros ou buscar por outro termo.</p>
                <button className="mt-5 rounded-full bg-[#31573f] px-5 py-2 text-sm text-white" onClick={clearFilters}>
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {products.map((product) => (
                <article key={product.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                  <div className="relative aspect-square bg-[#efe6d6]">
                    <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#31573f] px-3 py-1 text-xs text-white">
                      {product.stockQuantity} em estoque
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#766a58]">{product.category?.name || 'Produto'}</p>
                    <h3 className="mt-1 min-h-12 font-serif text-xl">{product.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[#766a58]">{product.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <strong>{money.format(product.price)}</strong>
                      <button
                        className="rounded-full bg-[#81522b] px-4 py-2 text-sm text-white disabled:bg-stone-300"
                        disabled={cartBusy || product.stockQuantity === 0}
                        onClick={() => addToCart(product)}
                      >
                        {product.stockQuantity === 0 ? 'Esgotado' : 'Adicionar'}
                      </button>
                    </div>
                  </div>
                  </article>
                ))}
              </div>
            )
          )}

          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: page.totalPages || 1 }).map((_, index) => (
              <button
                key={index}
                className={`h-10 w-10 rounded-full ${index === page.number ? 'bg-[#31573f] text-white' : 'bg-white text-[#31573f]'}`}
                onClick={() => loadProducts(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </section>

        <aside className="h-fit rounded-2xl border border-[#dfd5c2] bg-white p-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl">Carrinho</h2>
          {!token ? (
            <p className="mt-4 text-sm text-[#766a58]">Faça login para criar um carrinho e finalizar a compra.</p>
          ) : (
            <>
              <div className="mt-5 space-y-4">
                {cart?.items?.length ? cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3 border-b border-[#efe6d6] pb-4">
                    <img src={item.imageUrl} alt={item.productName} className="h-16 w-16 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-[#766a58]">{item.quantity} x {money.format(item.unitPrice)}</p>
                    </div>
                    <button className="text-sm text-[#81522b] disabled:text-stone-300" disabled={cartBusy} onClick={() => removeFromCart(item.id)}>Remover</button>
                  </div>
                )) : <p className="text-sm text-[#766a58]">Seu carrinho está vazio.</p>}
              </div>

              <div className="mt-5 flex justify-between border-t border-[#dfd5c2] pt-5 font-semibold">
                <span>Total</span>
                <span>{money.format(cartTotal)}</span>
              </div>

              <label className="mt-5 block text-sm font-semibold">Nome no cartão</label>
              <input className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2" placeholder="Nome completo" value={checkout.cardHolder} onChange={(event) => setCheckout({ ...checkout, cardHolder: event.target.value })} />
              <label className="mt-4 block text-sm font-semibold">Número do cartão</label>
              <input className="mt-2 w-full rounded-full border px-4 py-2 outline-none focus:ring-2" placeholder="4242 4242 4242 4242" value={checkout.cardNumber} onChange={(event) => setCheckout({ ...checkout, cardNumber: event.target.value })} />
              <p className="mt-3 text-xs text-[#766a58]">Use um cartão terminado em 0000 para testar pagamento recusado.</p>
              <button className="mt-5 w-full rounded-full bg-[#31573f] px-5 py-3 text-white disabled:bg-stone-300" disabled={checkoutBusy || !cart?.items?.length || !checkout.cardHolder || !checkout.cardNumber} onClick={finishOrder}>
                {checkoutBusy ? 'Finalizando...' : 'Finalizar compra'}
              </button>
            </>
          )}
        </aside>
      </section>
    </main>
  );
};

export default Home;

