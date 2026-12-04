import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { onImageError, productImage } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';

const onlyDigits = (value) => value.replace(/\D/g, '').slice(0, 19);
const groupCard = (digits) => digits.replace(/(\d{4})(?=\d)/g, '$1 ');

const Cart = () => {
  const { token, cart, setCart, cartBusy, updateQuantity, removeItem, notify } = useStore();
  const navigate = useNavigate();
  const [checkout, setCheckout] = useState({ cardHolder: '', cardNumber: '' });
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  if (!token) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">Seu carrinho</h1>
        <p className="mt-3 text-[#766a58]">Entre na sua conta para montar o carrinho e finalizar a compra.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/login" state={{ from: '/carrinho' }} className="rounded-full bg-[#31573f] px-6 py-3 text-white">Entrar</Link>
          <Link to="/register" className="rounded-full border border-[#31573f] px-6 py-3 text-[#31573f]">Criar conta</Link>
        </div>
      </main>
    );
  }

  const items = cart?.items || [];
  const cardDigits = onlyDigits(checkout.cardNumber);
  const canPay = items.length > 0 && checkout.cardHolder.trim().length >= 3 && cardDigits.length >= 13;

  const finishOrder = async (event) => {
    event.preventDefault();
    setCheckoutBusy(true);
    setCheckoutError('');
    try {
      const response = await api.post('/orders/checkout', { cardHolder: checkout.cardHolder.trim(), cardNumber: cardDigits });
      setCart({ ...cart, items: [], total: 0 });
      setCheckout({ cardHolder: '', cardNumber: '' });
      notify(`Pedido #${response.data.id} confirmado! Pagamento aprovado.`);
      navigate('/pedidos', { state: { highlight: response.data.id } });
    } catch (err) {
      setCheckoutError(errorMessage(err, 'Não foi possível finalizar a compra.'));
    } finally {
      setCheckoutBusy(false);
    }
  };

  if (!cart) {
    return <main className="mx-auto max-w-6xl px-5 py-16 text-center text-[#766a58]">Carregando carrinho…</main>;
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">Seu carrinho está vazio</h1>
        <p className="mt-3 text-[#766a58]">Que tal escolher uma vela ou um kit de presente?</p>
        <Link to="/" className="mt-8 inline-block rounded-full bg-[#31573f] px-6 py-3 text-white">Ver produtos</Link>
      </main>
    );
  }

  const inputClass = 'mt-2 w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2 focus:ring-[#31573f]/40';

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="font-serif text-4xl">Carrinho</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <section className="divide-y divide-[#efe6d6] rounded-2xl bg-white p-5 shadow-sm">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
              <Link to={`/produto/${item.productId}`} className="shrink-0">
                <img src={productImage(item.imageUrl)} onError={onImageError} alt={item.productName} className="h-20 w-20 rounded-xl object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/produto/${item.productId}`} className="font-serif text-lg hover:text-[#31573f]">{item.productName}</Link>
                <p className="text-sm text-[#766a58]">{formatMoney(item.unitPrice)} cada</p>
                <button className="mt-1 text-sm text-[#81522b] underline-offset-4 hover:underline disabled:text-stone-300" disabled={cartBusy} onClick={() => removeItem(item.id)}>
                  Remover
                </button>
              </div>
              <div className="flex items-center rounded-full border border-[#dfd5c2]">
                <button className="h-9 w-9 disabled:text-stone-300" aria-label={`Diminuir ${item.productName}`} disabled={cartBusy || item.quantity <= 1} onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                <button className="h-9 w-9 disabled:text-stone-300" aria-label={`Aumentar ${item.productName}`} disabled={cartBusy} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <strong className="w-24 text-right">{formatMoney(item.subtotal)}</strong>
            </div>
          ))}
        </section>

        <aside className="h-fit rounded-2xl border border-[#dfd5c2] bg-white p-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl">Pagamento</h2>
          <div className="mt-4 flex justify-between border-b border-[#dfd5c2] pb-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatMoney(cart.total)}</span>
          </div>

          <form onSubmit={finishOrder}>
            <label className="mt-5 block text-sm font-semibold" htmlFor="card-holder">Nome no cartão</label>
            <input id="card-holder" autoComplete="cc-name" className={inputClass} placeholder="Nome completo" value={checkout.cardHolder} onChange={(event) => setCheckout({ ...checkout, cardHolder: event.target.value })} />
            <label className="mt-4 block text-sm font-semibold" htmlFor="card-number">Número do cartão</label>
            <input id="card-number" inputMode="numeric" autoComplete="cc-number" className={inputClass} placeholder="4242 4242 4242 4242" value={groupCard(cardDigits)} onChange={(event) => setCheckout({ ...checkout, cardNumber: event.target.value })} />
            <p className="mt-3 text-xs text-[#766a58]">Ambiente de demonstração: cartões terminados em 0000 são recusados.</p>

            {checkoutError && <div role="alert" className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-[#81522b]">{checkoutError}</div>}

            <button type="submit" className="mt-5 w-full rounded-full bg-[#31573f] px-5 py-3 font-semibold text-white transition hover:bg-[#274633] disabled:bg-stone-300" disabled={checkoutBusy || cartBusy || !canPay}>
              {checkoutBusy ? 'Finalizando…' : `Pagar ${formatMoney(cart.total)}`}
            </button>
          </form>
          <Link to="/" className="mt-4 block text-center text-sm text-[#31573f] underline-offset-4 hover:underline">Continuar comprando</Link>
        </aside>
      </div>
    </main>
  );
};

export default Cart;
