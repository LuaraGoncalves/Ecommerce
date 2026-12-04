import { Link } from 'react-router-dom';
import { formatMoney } from '../lib/format';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80';

export const productImage = (url) => url || FALLBACK_IMAGE;

// Se a URL cadastrada estiver quebrada, mostra a imagem padrão.
export const onImageError = (event) => {
  if (event.currentTarget.src !== FALLBACK_IMAGE) {
    event.currentTarget.src = FALLBACK_IMAGE;
  }
};

const ProductCard = ({ product, onAdd, busy }) => {
  const soldOut = product.stockQuantity === 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/produto/${product.id}`} className="relative block aspect-square overflow-hidden bg-[#efe6d6]">
        <img
          src={productImage(product.imageUrl)}
          onError={onImageError}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs text-white ${soldOut ? 'bg-stone-500' : 'bg-[#31573f]'}`}>
          {soldOut ? 'Esgotado' : product.stockQuantity <= 5 ? `Últimas ${product.stockQuantity} unidades` : `${product.stockQuantity} em estoque`}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#766a58]">{product.category?.name || 'Produto'}</p>
        <Link to={`/produto/${product.id}`} className="mt-1 min-h-12 font-serif text-xl hover:text-[#31573f]">
          {product.name}
        </Link>
        <p className="mt-2 line-clamp-2 text-sm text-[#766a58]">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <strong>{formatMoney(product.price)}</strong>
          <button
            className="rounded-full bg-[#81522b] px-4 py-2 text-sm text-white transition hover:bg-[#6b4423] disabled:bg-stone-300"
            disabled={busy || soldOut}
            onClick={() => onAdd(product)}
          >
            {soldOut ? 'Esgotado' : 'Adicionar'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
