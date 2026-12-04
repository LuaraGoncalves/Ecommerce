export const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatMoney = (value) => money.format(Number(value || 0));

export const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
    : '';

export const ORDER_STATUS = {
  CREATED: { label: 'Criado', tone: 'bg-stone-100 text-stone-700' },
  PAID: { label: 'Pago', tone: 'bg-[#e3ecd9] text-[#31573f]' },
  SHIPPED: { label: 'Enviado', tone: 'bg-sky-100 text-sky-800' },
  DELIVERED: { label: 'Entregue', tone: 'bg-[#31573f] text-white' },
  PAYMENT_FAILED: { label: 'Pagamento recusado', tone: 'bg-orange-100 text-[#81522b]' },
  CANCELLED: { label: 'Cancelado', tone: 'bg-red-100 text-red-800' },
};

export const statusLabel = (status) => ORDER_STATUS[status]?.label || status;
export const statusTone = (status) => ORDER_STATUS[status]?.tone || 'bg-stone-100 text-stone-700';
