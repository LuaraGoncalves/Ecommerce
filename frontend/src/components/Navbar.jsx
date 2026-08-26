import { Link, useNavigate } from 'react-router-dom';
import { clearToken } from '../api';

const Navbar = ({ token }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#dfd5c2] bg-[#f7f3ea]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="font-serif text-2xl tracking-wide text-[#31573f]">
            Cera & Tela
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link to="/" className="hover:text-[#31573f]">Loja</Link>
          {token ? (
            <button className="rounded-full bg-[#31573f] px-5 py-2 text-white" onClick={handleLogout}>
              Sair
            </button>
          ) : (
            <>
              <Link to="/login" className="hover:text-[#31573f]">Entrar</Link>
              <Link to="/register" className="rounded-full bg-[#31573f] px-5 py-2 text-white">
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
