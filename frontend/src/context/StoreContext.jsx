import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, errorMessage, getToken, getUser, saveSession } from '../api';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const [token, setToken] = useState(getToken());
  const [user, setUser] = useState(getUser());
  const [cart, setCart] = useState(null);
  const [cartBusy, setCartBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const updateAuth = () => {
      setToken(getToken());
      setUser(getUser());
    };
    window.addEventListener('sellnow-auth', updateAuth);
    window.addEventListener('storage', updateAuth);
    return () => {
      window.removeEventListener('sellnow-auth', updateAuth);
      window.removeEventListener('storage', updateAuth);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((text, tone = 'success') => setToast({ text, tone, id: Date.now() }), []);

  const refreshCart = useCallback(async () => {
    if (!getToken()) {
      setCart(null);
      return;
    }
    try {
      const response = await api.get('/cart');
      setCart(response.data);
    } catch {
      setCart(null);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [token, refreshCart]);

  const runCartAction = useCallback(async (action, successText) => {
    setCartBusy(true);
    try {
      const response = await action();
      setCart(response.data);
      if (successText) notify(successText);
      return true;
    } catch (err) {
      notify(errorMessage(err, 'Não foi possível atualizar o carrinho.'), 'error');
      return false;
    } finally {
      setCartBusy(false);
    }
  }, [notify]);

  const addToCart = useCallback(
    (product, quantity = 1) =>
      runCartAction(() => api.post('/cart/items', { productId: product.id, quantity }), `${product.name} foi adicionado ao carrinho.`),
    [runCartAction],
  );

  const updateQuantity = useCallback(
    (itemId, quantity) => runCartAction(() => api.put(`/cart/items/${itemId}`, { quantity })),
    [runCartAction],
  );

  const removeItem = useCallback(
    (itemId) => runCartAction(() => api.delete(`/cart/items/${itemId}`), 'Item removido do carrinho.'),
    [runCartAction],
  );

  const login = useCallback((session) => saveSession(session), []);
  const logout = useCallback(() => {
    clearToken();
    setCart(null);
  }, []);

  const value = useMemo(() => {
    const cartCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    return {
      token,
      user,
      isAdmin: Boolean(user?.roles?.includes('ROLE_ADMIN')),
      cart,
      setCart,
      cartCount,
      cartBusy,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      login,
      logout,
      toast,
      notify,
    };
  }, [token, user, cart, cartBusy, refreshCart, addToCart, updateQuantity, removeItem, login, logout, toast, notify]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore precisa estar dentro de StoreProvider');
  return context;
};
