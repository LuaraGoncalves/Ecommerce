import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const EMPTY_FILTERS = { search: '', categoryId: '', minPrice: '', maxPrice: '' };
const SORTS = [
  { value: 'name,asc', label: 'Nome (A–Z)' },
  { value: 'price,asc', label: 'Menor preço' },
  { value: 'price,desc', label: 'Maior preço' },
];

const useDebounced = (value, delay = 350) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

const Home = () => {
  const { token, addToCart, cartBusy, notify } = useStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState({ number: 0, totalPages: 0, totalElements: 0 });
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState(SORTS[0].value);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedFilters = useDebounced(filters);

  useEffect(() => {
    api.get('/categories')
      .then((response) => setCategories(response.data))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(async (pageNumber = 0) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/products', {
        params: {
          page: pageNumber,
          size: 8,
          sort,
          search: debouncedFilters.search || undefined,
          categoryId: debouncedFilters.categoryId || undefined,
          minPrice: debouncedFilters.minPrice || undefined,
          maxPrice: debouncedFilters.maxPrice || undefined,
        },
      });
      setProducts(response.data.content || []);
      setPage({
        number: response.data.number,
        totalPages: response.data.totalPages,
        totalElements: response.data.totalElements,
      });
    } catch {
      setProducts([]);
      setError('Não conseguimos carregar os produtos. Confira se a API está rodando.');
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sort]);

  useEffect(() => {
    loadProducts(0);
  }, [loadProducts]);

  const handleAdd = async (product) => {
    if (!token) {
      notify('Faça login para adicionar produtos ao carrinho.', 'error');
      navigate('/login', { state: { from: '/' } });
      return;
    }
    await addToCart(product);
  };

  const goToPage = (index) => {
    loadProducts(index);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearFilters = () => setFilters(EMPTY_FILTERS);
  const hasFilters = Object.values(filters).some(Boolean);
  const inputClass = 'mt-2 w-full rounded-full border border-[#dfd5c2] px-4 py-2 outline-none focus:ring-2 focus:ring-[#31573f]/40';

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
              className="absolute inset-0 h-full w-full object-cover"
              src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1200&q=80"
              alt="Kit de presentes artesanais"
            />
            <div className="absolute bottom-5 right-5 rounded-2xl bg-white/90 p-4 text-[#2f2a22] shadow-lg">
              <p className="text-xs uppercase tracking-[0.2em] text-[#31573f]">Feito à mão</p>
              <p className="font-serif text-2xl">Pequenos lotes</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#dfd5c2] bg-[#efe6d6]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 py-6 text-sm md:grid-cols-4">
          {['Compra simples', 'Pagamento seguro', 'Estoque atualizado', 'Acompanhe seus pedidos'].map((item) => (
            <div key={item} className="rounded-full border border-[#cbbb9f] bg-[#f7f3ea] px-4 py-3 text-center text-[#31573f]">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section id="shop" className="mx-auto grid max-w-7xl scroll-mt-20 gap-8 px-5 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border border-[#dfd5c2] bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">Filtros</h2>
            {hasFilters && (
              <button className="text-sm text-[#81522b] underline-offset-4 hover:underline" onClick={clearFilters}>
                Limpar
              </button>
            )}
          </div>
          <label className="mt-5 block text-sm font-semibold" htmlFor="f-search">Buscar</label>
          <input
            id="f-search"
            className={inputClass}
            placeholder="Nome ou descrição"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          />

          <label className="mt-5 block text-sm font-semibold" htmlFor="f-category">Categoria</label>
          <select id="f-category" className={inputClass} value={filters.categoryId} onChange={(event) => setFilters({ ...filters, categoryId: event.target.value })}>
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold" htmlFor="f-min">Mínimo</label>
              <input id="f-min" className={inputClass} type="number" min="0" placeholder="R$" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-semibold" htmlFor="f-max">Máximo</label>
              <input id="f-max" className={inputClass} type="number" min="0" placeholder="R$" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} />
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#766a58]">{loading ? 'Buscando…' : `${page.totalElements} produto(s)`}</p>
              <h2 className="font-serif text-4xl">Nossos produtos</h2>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-[#766a58]">Ordenar</span>
              <select className="rounded-full border border-[#dfd5c2] bg-white px-4 py-2" value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>

          {error && <div className="mb-5 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm text-[#81522b]">{error}</div>}

          {loading && products.length === 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="animate-pulse overflow-hidden rounded-2xl bg-white">
                  <div className="aspect-square bg-[#efe6d6]" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 rounded bg-[#efe6d6]" />
                    <div className="h-5 w-2/3 rounded bg-[#efe6d6]" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            !error && (
              <div className="rounded-2xl bg-white p-10 text-center">
                <h3 className="font-serif text-2xl">Nenhum produto encontrado</h3>
                <p className="mt-2 text-sm text-[#766a58]">Tente limpar os filtros ou buscar por outro termo.</p>
                <button className="mt-5 rounded-full bg-[#31573f] px-5 py-2 text-sm text-white" onClick={clearFilters}>
                  Limpar filtros
                </button>
              </div>
            )
          ) : (
            <div className={`grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={handleAdd} busy={cartBusy} />
              ))}
            </div>
          )}

          {page.totalPages > 1 && (
            <nav className="mt-8 flex justify-center gap-2" aria-label="Paginação">
              {Array.from({ length: page.totalPages }).map((_, index) => (
                <button
                  key={index}
                  aria-current={index === page.number ? 'page' : undefined}
                  className={`h-10 w-10 rounded-full ${index === page.number ? 'bg-[#31573f] text-white' : 'bg-white text-[#31573f] hover:bg-[#efe6d6]'}`}
                  onClick={() => goToPage(index)}
                >
                  {index + 1}
                </button>
              ))}
            </nav>
          )}
        </section>
      </section>
    </main>
  );
};

export default Home;
