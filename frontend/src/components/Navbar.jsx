import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const linkClass = ({ isActive }) =>
  `transition hover:text-[#31573f] ${isActive ? 'font-semibold text-[#31573f]' : ''}`;

const Navbar = () => {
  const { token, user, isAdmin, cartCount, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#dfd5c2] bg-[#f7f3ea]/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3">
        <Link to="/" className="shrink-0 font-serif text-2xl tracking-wide text-[#31573f]">
          Cera & Tela
        </Link>
        <nav className="flex w-full items-center gap-4 overflow-x-auto whitespace-nowrap text-sm sm:w-auto sm:gap-5">
          <NavLink to="/" end className={linkClass}>Loja</NavLink>
          {token && <NavLink to="/pedidos" className={linkClass}>Pedidos</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
          <NavLink to="/carrinho" className={linkClass} aria-label={`Carrinho com ${cartCount} itens`}>
            <span className="relative inline-flex items-center gap-1">
              Carrinho
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#81522b] px-1.5 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </span>
          </NavLink>
          {token ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-[#766a58] md:inline">Olá, {user?.username}</span>
              <button className="rounded-full border border-[#31573f] px-4 py-1.5 text-[#31573f] transition hover:bg-[#31573f] hover:text-white" onClick={handleLogout}>
                Sair
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Entrar</NavLink>
              <Link to="/register" className="hidden rounded-full bg-[#31573f] px-5 py-2 text-white sm:inline-block">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
