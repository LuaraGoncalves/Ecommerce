import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { onImageError, productImage } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, addToCart, cartBusy, notify } = useStore();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    api.get(`/products/${id}`)
      .then((response) => {
        if (!active) return;
        setProduct(response.data);
        setQuantity(1);
        setStatus('ready');
      })
      .catch((err) => active && setStatus(err.response?.status === 404 ? 'missing' : 'error'));
    return () => {
      active = false;
    };
  }, [id]);

  if (status === 'loading') {
    return <main className="mx-auto max-w-6xl px-5 py-16 text-center text-[#766a58]">Carregando produto…</main>;
  }

  if (status !== 'ready' || !product || !product.active) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">{status === 'error' ? 'Não foi possível carregar' : 'Produto indisponível'}</h1>
        <p className="mt-3 text-[#766a58]">
          {status === 'error' ? 'Confira se a API está rodando e tente de novo.' : 'Este produto não existe ou saiu do catálogo.'}
        </p>
        <Link to="/" className="mt-8 inline-block rounded-full bg-[#31573f] px-6 py-3 text-white">Voltar para a loja</Link>
      </main>
    );
  }

  const soldOut = product.stockQuantity === 0;

  const handleAdd = async () => {
    if (!token) {
      notify('Faça login para adicionar produtos ao carrinho.', 'error');
      navigate('/login', { state: { from: `/produto/${product.id}` } });
      return;
    }
    await addToCart(product, quantity);
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-6 text-sm text-[#766a58]" aria-label="Trilha">
        <Link to="/" className="hover:text-[#31573f]">Loja</Link>
        <span className="mx-2">/</span>
        <span>{product.category?.name || 'Produto'}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-[28px] bg-[#efe6d6]">
          <img src={productImage(product.imageUrl)} onError={onImageError} alt={product.name} className="aspect-square h-full w-full object-cover" />
        </div>

        <section className="flex flex-col">
          <p className="text-xs uppercase tracking-[0.2em] text-[#766a58]">{product.category?.name || 'Produto'}</p>
          <h1 className="mt-2 font-serif text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-semibold text-[#31573f]">{formatMoney(product.price)}</p>
          <p className="mt-6 leading-relaxed text-[#5c5244]">{product.description || 'Sem descrição.'}</p>

          <p className={`mt-6 text-sm ${soldOut ? 'text-[#81522b]' : 'text-[#31573f]'}`}>
            {soldOut ? 'Esgotado no momento.' : `${product.stockQuantity} unidade(s) disponível(is).`}
          </p>

          {!soldOut && (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-[#dfd5c2] bg-white">
                <button className="h-11 w-11 text-lg disabled:text-stone-300" aria-label="Diminuir quantidade" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{quantity}</span>
                <button className="h-11 w-11 text-lg disabled:text-stone-300" aria-label="Aumentar quantidade" disabled={quantity >= product.stockQuantity} onClick={() => setQuantity(quantity + 1)}>+</button>
              </div>
              <button
                className="flex-1 rounded-full bg-[#81522b] px-6 py-3 font-semibold text-white transition hover:bg-[#6b4423] disabled:bg-stone-300"
                disabled={cartBusy}
                onClick={handleAdd}
              >
                {cartBusy ? 'Adicionando…' : 'Adicionar ao carrinho'}
              </button>
            </div>
          )}

          <Link to="/carrinho" className="mt-4 text-sm text-[#31573f] underline-offset-4 hover:underline">Ver carrinho</Link>
        </section>
      </div>
    </main>
  );
};

export default ProductDetail;
