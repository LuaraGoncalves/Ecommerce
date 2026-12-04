import { Link } from 'react-router-dom';

const NotFound = () => (
  <main className="mx-auto max-w-xl px-5 py-24 text-center">
    <p className="text-sm uppercase tracking-[0.2em] text-[#81522b]">Erro 404</p>
    <h1 className="mt-3 font-serif text-4xl">Página não encontrada</h1>
    <p className="mt-3 text-[#766a58]">O endereço que você abriu não existe ou foi movido.</p>
    <Link to="/" className="mt-8 inline-block rounded-full bg-[#31573f] px-6 py-3 text-white">Voltar para a loja</Link>
  </main>
);

export default NotFound;
