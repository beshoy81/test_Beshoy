
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import localData from "../data/products.json";

const BundleContext = createContext(null);
const STORAGE_KEY = "wyze-bundle-saved-system";

export function BundleProvider({ children }) {
  const [remoteData, setRemoteData] = useState(null);

//بجيب الداتا من الملف json
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await axios.get("/data/products.json");
        if (!cancelled && res?.data && Array.isArray(res.data.steps) && Array.isArray(res.data.products)) {
          setRemoteData(res.data);
        }
      } catch (e) {}
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const data = remoteData || localData || {};
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const products = Array.isArray(data.products) ? data.products : [];
  const initialCart = data.initialCart || {};

  const [cart, setCart] = useState(() => initialCart);
  const [activeStep, setActiveStep] = useState(() => (steps[0] ? steps[0].id : null));
  const [savedAt, setSavedAt] = useState(null);
  const [toast, setToast] = useState(null);


  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.cart) {
          setCart(parsed.cart);
          setSavedAt(parsed.savedAt || null);
          if (parsed.activeStep) setActiveStep(parsed.activeStep);
        }
      }
    } catch (e) {
      console.warn("Could not restore saved system:", e);
    }
  }, []);

  const productMap = useMemo(() => {
    const map = {};
    products.forEach((p) => (map[p.id] = p));
    return map;
  }, [products]);

  const getProduct = useCallback((productId) => productMap[productId], [productMap]);

  const getVariant = useCallback(
    (productId, variantId) => {
      const product = productMap[productId];
      if (!product) return null;
      if (product.variants) {
        return product.variants.find((v) => v.id === variantId) || product.variants[0];
      }
      return { id: "default", name: null, price: product.price, originalPrice: product.originalPrice };
    },
    [productMap]
  );

  const getQty = useCallback(
    (productId, variantId) => cart[productId]?.[variantId] || 0,
    [cart]
  );

  const getProductTotalQty = useCallback(
    (productId) => {
      const entry = cart[productId];
      if (!entry) return 0;
      return Object.values(entry).reduce((sum, q) => sum + q, 0);
    },
    [cart]
  );

  const setQty = useCallback((productId, variantId, qty) => {
    const clamped = Math.max(0, qty);
    setCart((prev) => {
      const next = { ...prev, [productId]: { ...(prev[productId] || {}) } };
      if (clamped === 0) {
        delete next[productId][variantId];
      } else {
        next[productId][variantId] = clamped;
      }
      if (Object.keys(next[productId]).length === 0) delete next[productId];
      return next;
    });
  }, []);

  const increment = useCallback(
    (productId, variantId) => {
      const product = getProduct(productId);
      const current = getQty(productId, variantId);
      if (product?.maxQty && current >= product.maxQty) return;
      setQty(productId, variantId, current + 1);
    },
    [getProduct, getQty, setQty]
  );

  const decrement = useCallback(
    (productId, variantId) => {
      const current = getQty(productId, variantId);
      setQty(productId, variantId, current - 1);
    },
    [getQty, setQty]
  );

  const selectRadio = useCallback(
    (productId, groupId) => {
      setCart((prev) => {
        const next = { ...prev };
        products
          .filter((p) => p.group === groupId && p.selectionType === "radio")
          .forEach((p) => delete next[p.id]);
        if (productId !== "no-plan") {
          next[productId] = { default: 1 };
        }
        return next;
      });
    },
    [products]
  );

  const toggleItem = useCallback((productId) => {
    setCart((prev) => {
      const isOn = !!prev[productId]?.default;
      const next = { ...prev };
      if (isOn) delete next[productId];
      else next[productId] = { default: 1 };
      return next;
    });
  }, []);

  const isToggled = useCallback((productId) => !!cart[productId]?.default, [cart]);

  const getSelectedCountForStep = useCallback(
    (step) => {
      return products.filter(
        (p) => step.groups.includes(p.group) && getProductTotalQty(p.id) > 0
      ).length;
    },
    [products, getProductTotalQty]
  );

  const lineItems = useMemo(() => {
    const items = [];
    Object.entries(cart).forEach(([productId, variants]) => {
      const product = productMap[productId];
      if (!product) return;
      Object.entries(variants).forEach(([variantId, qty]) => {
        if (qty <= 0) return;
        const variant = getVariant(productId, variantId);
        items.push({
          productId,
          variantId,
          group: product.group,
          title: product.title,
          variantName: variant?.name,
          image: product.image,
          qty,
          price: variant?.price ?? 0,
          originalPrice: variant?.originalPrice ?? null,
          unit: product.unit || null,
          selectionType: product.selectionType,
        });
      });
    });
    return items;
  }, [cart, productMap, getVariant]);

  const groupedLineItems = useMemo(() => {
    const groups = { cameras: [], sensors: [], accessories: [], plan: [], shipping: [] };
    lineItems.forEach((item) => {
      if (groups[item.group]) groups[item.group].push(item);
    });
    return groups;
  }, [lineItems]);

  const totals = useMemo(() => {
    let oneTimeSubtotal = 0;
    let oneTimeOriginal = 0;
    let monthly = 0;
    let monthlyOriginal = 0;

    lineItems.forEach((item) => {
      const lineTotal = item.price * item.qty;
      const lineOriginal = (item.originalPrice ?? item.price) * item.qty;
      if (item.unit === "/mo") {
        monthly += lineTotal;
        monthlyOriginal += lineOriginal;
      } else {
        oneTimeSubtotal += lineTotal;
        oneTimeOriginal += lineOriginal;
      }
    });

    const savings = Math.max(0, oneTimeOriginal - oneTimeSubtotal);
    return {
      oneTimeSubtotal,
      oneTimeOriginal,
      monthly,
      monthlyOriginal,
      savings,
      grandTotal: oneTimeSubtotal,
    };
  }, [lineItems]);

  const saveForLater = useCallback(() => {
    const payload = { cart, activeStep, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSavedAt(payload.savedAt);
      setToast("Your system has been saved in this version");
      setTimeout(() => setToast(null), 2500);
    } catch (e) {
      console.warn("Could not save system:", e);
    }
  }, [cart, activeStep]);

  const value = {
    steps,
    products,
    activeStep,
    setActiveStep,
    cart,
    getProduct,
    getVariant,
    getQty,
    getProductTotalQty,
    increment,
    decrement,
    setQty,
    selectRadio,
    toggleItem,
    isToggled,
    getSelectedCountForStep,
    lineItems,
    groupedLineItems,
    totals,
    saveForLater,
    savedAt,
    toast,
  };

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}

export function useBundle() {
  const ctx = useContext(BundleContext);
  if (!ctx) throw new Error("useBundle must be used within a BundleProvider");
  return ctx;
}