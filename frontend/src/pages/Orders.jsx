import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api';
import { formatDate, formatMoney, statusLabel, statusTone } from '../lib/format';

export const OrderCard = ({ order, highlight, children }) => (
  <article className={`rounded-2xl bg-white p-5 shadow-sm ${highlight ? 'ring-2 ring-[#31573f]' : ''}`}>
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe6d6] pb-4">
      <div>
        <h2 className="font-serif text-2xl">Pedido #{order.id}</h2>
        <p className="text-sm text-[#766a58]">
          {formatDate(order.createdAt)}
          {order.customer && <> · {order.customer}</>}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone(order.status)}`}>{statusLabel(order.status)}</span>
        <strong className="text-lg">{formatMoney(order.total)}</strong>
      </div>
    </header>
    <ul className="mt-4 space-y-2 text-sm">
      {order.items.map((item, index) => (
        <li key={`${item.productId}-${index}`} className="flex justify-between gap-4">
          <span>
            <span className="text-[#766a58]">{item.quantity}×</span>{' '}
            {item.productId ? <Link to={`/produto/${item.productId}`} className="hover:text-[#31573f]">{item.productName}</Link> : item.productName}
          </span>
          <span>{formatMoney(item.subtotal)}</span>
        </li>
      ))}
    </ul>
    {children}
  </article>
);

const Orders = () => {
  const location = useLocation();
  const highlight = location.state?.highlight;
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api.get('/orders/me')
      .then((response) => {
        setOrders(response.data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-serif text-4xl">Meus pedidos</h1>
      <p className="mt-2 text-[#766a58]">Acompanhe o status das suas compras.</p>

      <div className="mt-8 space-y-5">
        {status === 'loading' && <p className="text-[#766a58]">Carregando pedidos…</p>}
        {status === 'error' && (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm text-[#81522b]">Não conseguimos carregar seus pedidos agora.</div>
        )}
        {status === 'ready' && orders.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center">
            <h2 className="font-serif text-2xl">Você ainda não fez pedidos</h2>
            <Link to="/" className="mt-6 inline-block rounded-full bg-[#31573f] px-6 py-3 text-white">Começar a comprar</Link>
          </div>
        )}
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} highlight={order.id === highlight} />
        ))}
      </div>
    </main>
  );
};

export default Orders;
