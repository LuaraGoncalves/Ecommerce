import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, saveToken } from '../api';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      const response = await api.post('/auth/register', formData);
      saveToken(response.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível criar a conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-2">
      <section className="rounded-3xl border border-[#dfd5c2] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#31573f]">SellNow</p>
        <h2 className="mt-3 font-serif text-4xl">Criar sua conta</h2>
        <p className="mt-2 text-sm text-[#766a58]">Crie uma conta para montar seu carrinho e finalizar compras.</p>

        {error && <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-[#81522b]">{error}</div>}

        <form className="mt-6" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-semibold text-[#2f2a22]">
            Usuário
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2"
            placeholder="Escolha um usuário"
            required
          />
        </div>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-semibold text-[#2f2a22]">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2"
            placeholder="voce@email.com"
            required
          />
        </div>
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-[#2f2a22]">
            Senha
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-full border border-[#dfd5c2] px-4 py-3 outline-none focus:ring-2"
            placeholder="Crie uma senha"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#31573f] py-3 font-semibold text-white transition hover:bg-[#274633] disabled:bg-stone-300"
        >
          {loading ? 'Criando...' : 'Criar conta'}
        </button>
        <p className="mt-5 text-center text-sm text-[#766a58]">
          Já tem conta? <Link className="font-semibold text-[#31573f] underline-offset-4 hover:underline" to="/login">Entrar</Link>
        </p>
      </form>
      </section>

      <section className="hidden overflow-hidden rounded-3xl bg-[#81522b] text-white md:block">
        <img
          className="h-80 w-full object-cover opacity-90"
          src="https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1000&q=80"
          alt="Presentes artesanais"
        />
        <div className="p-8">
          <h1 className="font-serif text-4xl">Comece sua compra</h1>
          <p className="mt-3 text-[#f4ead8]">Salve seu acesso, monte o carrinho e teste o pagamento simulado com segurança.</p>
        </div>
      </section>
    </main>
  );
};

export default Register;

