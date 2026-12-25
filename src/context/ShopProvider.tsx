import { useState, useEffect, type ReactNode } from 'react';
import type { Product, CartItem } from '../types';
import { useProducts, resetCatalogueForLanguage } from '../services/catalogueApi';
import { type Language, type TranslationKey, getTranslation } from '../i18n/translations';
import { ShopContext } from './ShopContext';
import { toggleCompareId } from '../lib/commerce';

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('technikwelt_cart') || localStorage.getItem('techstore_cart');
    if (!saved) return [];
    try {
      const parsed: CartItem[] = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('technikwelt_wishlist') || localStorage.getItem('techstore_wishlist');
    if (!saved) return [];
    try {
      const parsed: Product[] = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('technikwelt_lang') || localStorage.getItem('techstore_lang');
    if (saved === 'de' || saved === 'en' || saved === 'fr' || saved === 'es') {
      return saved;
    }
    return 'de';
  });

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('technikwelt_compare') || '[]');
      return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string').slice(0, 4) : [];
    } catch { return []; }
  });
  useEffect(() => {
    localStorage.setItem('technikwelt_compare', JSON.stringify(compareIds));
  }, [compareIds]);
  const toggleCompare = (productId: string) =>
    setCompareIds((prev) => toggleCompareId(prev, productId));
  const clearCompare = () => setCompareIds([]);

  const t = (key: TranslationKey | string): string => getTranslation(key, language);
  const { products: catalogueProducts, status: catalogueStatus } = useProducts();

  useEffect(() => {
    if (catalogueStatus !== 'ready') return;
    const byId = new Map(catalogueProducts.map(p => [p.id, p]));
    setCart(prev => prev
      .filter(item => byId.has(item.product.id))
      .map(item => ({ ...item, product: byId.get(item.product.id) as Product })));
    setWishlist(prev => prev
      .filter(p => byId.has(p.id))
      .map(p => byId.get(p.id) as Product));
  }, [catalogueStatus, catalogueProducts]);

  useEffect(() => {
    localStorage.setItem('technikwelt_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('technikwelt_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('technikwelt_lang', language);
    document.documentElement.lang = language;
    resetCatalogueForLanguage(language);
  }, [language]);

  const addToCart = (product: Product, quantity: number, variantId?: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.variantId === variantId);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.variantId === variantId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, variantId }];
    });
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.variantId === variantId)));
  };

  const updateQuantity = (productId: string, quantity: number, variantId?: string) => {
    setCart(prev => prev.map(item =>
      item.product.id === productId && item.variantId === variantId
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  const addToWishlist = (product: Product) => {
    setWishlist(prev => {
      if (prev.some(p => p.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist(prev => prev.filter(p => p.id !== productId));
  };

  const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <ShopContext.Provider value={{
      cart, wishlist, addToCart, removeFromCart, updateQuantity, clearCart,
      addToWishlist, removeFromWishlist, compareIds, toggleCompare, clearCompare, cartTotal, cartCount,
      language, setLanguage, t
    }}>
      {children}
    </ShopContext.Provider>
  );
};
