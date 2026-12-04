import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useStore } from '../context/StoreContext';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useStore();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', formData);
      login(response.data);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Usuário ou senha inválidos.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-2">
      <section className="hidden overflow-hidden rounded-3xl bg-[#81522b] text-white md:block">
        <img
          className="h-80 w-full object-cover opacity-90"
          src="https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80"
          alt="Velas artesanais"
        />
        <div className="p-8">
          <h1 className="font-serif text-4xl">Bem-vindo de volta</h1>
          <p className="mt-3 text-[#f4ead8]">Entre para ver seu carrinho, finalizar compras e acompanhar seus pedidos.</p>
        </div>
      </section>

      <section className="rounded-3xl border border-[#dfd5c2] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#31573f]">Cera & Tela</p>
        <h2 className="mt-3 font-serif text-4xl">Entrar na conta</h2>
        <p className="mt-2 text-sm text-[#766a58]">Use seu usuário e senha para continuar sua compra.</p>

        {error && <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-[#81522b]">{error}</div>}

        <form className="mt-6" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-semibold text-[#2f2a22]" htmlFor="username">
            Usuário
          </label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2"
            placeholder="Digite seu usuário"
            required
          />
        </div>
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-[#2f2a22]" htmlFor="password">
            Senha
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2"
            placeholder="Digite sua senha"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#31573f] py-3 font-semibold text-white transition hover:bg-[#274633] disabled:bg-stone-300"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <p className="mt-5 text-center text-sm text-[#766a58]">
          Ainda não tem conta? <Link className="font-semibold text-[#31573f] underline-offset-4 hover:underline" to="/register" state={location.state}>Criar conta</Link>
        </p>
      </form>
      </section>
    </main>
  );
};

export default Login;

