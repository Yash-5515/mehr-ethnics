"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type BagItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  image: string;
  qty: number;
  variant: Record<string, string>;
  variantLabel: string;
  sku: string;
  stock: number;
};

type ShopState = {
  bag: BagItem[];
  wishlist: string[];
  bagOpen: boolean;
  searchOpen: boolean;
  count: number;
  subtotal: number;
  toast: string | null;
  addToBag: (item: Omit<BagItem, "key">) => void;
  removeFromBag: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clearBag: () => void;
  toggleWishlist: (slug: string) => void;
  inWishlist: (slug: string) => boolean;
  setBagOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  notify: (msg: string) => void;
  hydrated: boolean;
};

const Ctx = createContext<ShopState | null>(null);
const BAG_KEY = "mehr-bag-v1";
const WISH_KEY = "mehr-wishlist-v1";

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const b = localStorage.getItem(BAG_KEY);
      const w = localStorage.getItem(WISH_KEY);
      if (b) setBag(JSON.parse(b));
      if (w) setWishlist(JSON.parse(w));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  }, [bag, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const addToBag = useCallback(
    (item: Omit<BagItem, "key">) => {
      const variant = Object.entries(item.variant)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join("|");
      const key = `${item.productId}__${variant}`;
      setBag((prev) => {
        const existing = prev.find((l) => l.key === key);
        if (existing) {
          return prev.map((l) =>
            l.key === key
              ? { ...l, qty: Math.min(l.qty + item.qty, l.stock || 99) }
              : l,
          );
        }
        return [...prev, { ...item, key }];
      });
      setBagOpen(true);
      notify(`${item.name} added to your bag`);
    },
    [notify],
  );

  const removeFromBag = useCallback((key: string) => {
    setBag((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setBag((prev) =>
      prev.map((l) =>
        l.key === key
          ? { ...l, qty: Math.max(1, Math.min(qty, l.stock || 99)) }
          : l,
      ),
    );
  }, []);

  const clearBag = useCallback(() => setBag([]), []);

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((prev) => {
        const has = prev.includes(slug);
        notify(has ? "Removed from your wishlist" : "Saved to your wishlist");
        return has ? prev.filter((s) => s !== slug) : [...prev, slug];
      });
    },
    [notify],
  );

  useEffect(() => {
    const lock = bagOpen || searchOpen;
    document.documentElement.style.overflow = lock ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [bagOpen, searchOpen]);

  const value = useMemo<ShopState>(
    () => ({
      bag,
      wishlist,
      bagOpen,
      searchOpen,
      count: bag.reduce((n, l) => n + l.qty, 0),
      subtotal: bag.reduce((n, l) => n + l.qty * l.price, 0),
      toast,
      addToBag,
      removeFromBag,
      setQty,
      clearBag,
      toggleWishlist,
      inWishlist: (slug: string) => wishlist.includes(slug),
      setBagOpen,
      setSearchOpen,
      notify,
      hydrated,
    }),
    [
      bag,
      wishlist,
      bagOpen,
      searchOpen,
      toast,
      addToBag,
      removeFromBag,
      setQty,
      clearBag,
      toggleWishlist,
      notify,
      hydrated,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
