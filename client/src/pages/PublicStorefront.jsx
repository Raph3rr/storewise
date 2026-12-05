import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api.js";
import Loader from "../components/common/Loader.jsx";
import storefrontBackground from "../assets/images/storefront-blue-hero.webp";

const siteTitle = "StoreWise — Run sales. Track stock. Know your numbers.";
const formatMoney = (value) => `₦${Number(value || 0).toLocaleString("en-NG")}`;

const PublicStorefront = () => {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const theme = {
    page: "text-[#183B5B]",
    header: "border-[#D8E5F0] bg-[#FFFFFF]/95",
    surface: "border-[#DCE7F0] bg-[#FFFFFF]",
    muted: "text-[#647789]",
    input:
      "border-[#D5E2ED] bg-[#FFFFFF] text-[#183B5B] placeholder:text-[#8293A2]",
    image: "bg-[#EAF2F8] text-[#647789]",
    secondary: "border-[#BFD2E3] text-[#244B78] hover:bg-[#EAF2F8]",
    divider: "border-[#DCE7F0]",
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setData(null);
    setSearch("");
    setCart([]);
    setCartOpen(false);

    const load = async () => {
      try {
        const { data: response } = await api.get(`/storefront/${slug}`);
        if (active) setData(response);
      } catch (err) {
        if (active)
          setError(
            err.response?.data?.message || "This storefront could not be found",
          );
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!data?.business?.name) return undefined;

    document.title = `${data.business.name} | StoreWise`;

    // Swap the browser-tab favicon to the vendor's uploaded logo. Preserve
    // the platform icons so they can be restored when leaving the storefront.
    const iconLinks = Array.from(document.querySelectorAll('link[rel~="icon"]'));
    const originalIcons = iconLinks.map((link) => ({
      link,
      href: link.getAttribute("href"),
      type: link.getAttribute("type"),
    }));

    if (data.business.logo) {
      iconLinks.forEach((link) => {
        link.href = data.business.logo;
        link.removeAttribute("type");
      });
    }

    return () => {
      document.title = siteTitle;
      originalIcons.forEach(({ link, href, type }) => {
        if (href === null) link.removeAttribute("href");
        else link.setAttribute("href", href);
        if (type === null) link.removeAttribute("type");
        else link.setAttribute("type", type);
      });
    };
  }, [data?.business?.name, data?.business?.logo]);

  if (loading) {
    return (
      <div
        className={`min-h-screen ${theme.page}`}
        style={{ backgroundColor: "#F3F7FB", colorScheme: "light" }}
      >
        <Loader label="Loading storefront..." />
      </div>
    );
  }

  if (error) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center px-6 text-center ${theme.page}`}
        style={{ backgroundColor: "#F3F7FB", colorScheme: "light" }}
      >
        <div
          className={`w-full max-w-md rounded-lg border p-8 ${theme.surface}`}
        >
          <p className="text-lg font-semibold">Storefront unavailable</p>
          <p className={`mt-2 text-sm ${theme.muted}`}>{error}</p>
        </div>
      </main>
    );
  }

  const { business, products = [] } = data;
  const availableProducts = products.filter(
    (product) =>
      Number(product.quantity) > 0 &&
      product.price !== null &&
      product.price !== undefined &&
      product.price !== "" &&
      Number.isFinite(Number(product.price)) &&
      Number(product.price) >= 0,
  );
  const filteredProducts = availableProducts.filter((product) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      `${product.name} ${product.category || ""}`.toLowerCase().includes(query)
    );
  });
  const cartItems = cart
    .map((line) => {
      const product = availableProducts.find(
        (item) => item._id === line.productId,
      );
      return product ? { product, quantity: line.quantity } : null;
    })
    .filter(Boolean);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );
  const whatsappNumber = String(business.whatsappNumber || "").replace(
    /[^0-9]/g,
    "",
  );
  const orderMessage = [
    `Hello ${business.name || ""}, I would like to place an order:`,
    "",
    ...cartItems.map(
      ({ product, quantity }) =>
        `${product.name} × ${quantity} — ${formatMoney(product.price)} each (${formatMoney(Number(product.price) * quantity)})`,
    ),
    "",
    `Listed total: ${formatMoney(cartTotal)}`,
    "Please confirm availability, the final amount, and payment details.",
  ].join("\n");
  const whatsappUrl =
    whatsappNumber && cartItems.length
      ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMessage)}`
      : "";

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product._id);
      if (!existing)
        return [...current, { productId: product._id, quantity: 1 }];
      if (existing.quantity >= Number(product.quantity)) return current;
      return current.map((item) =>
        item.productId === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    });
  };

  const changeQuantity = (product, change) => {
    setCart((current) =>
      current
        .map((item) => {
          if (item.productId !== product._id) return item;
          return {
            ...item,
            quantity: Math.min(
              Number(product.quantity),
              item.quantity + change,
            ),
          };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (productId) => {
    setCart((current) =>
      current.filter((item) => item.productId !== productId),
    );
  };

  return (
    <div
      className={`min-h-screen ${theme.page}`}
      style={{ backgroundColor: "#F3F7FB", colorScheme: "light" }}
    >
      <header className={`sticky top-0 z-30 border-b ${theme.header} shadow-[0_3px_16px_-14px_rgba(25,65,100,0.35)]`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {business.logo ? (
              <img
                src={business.logo}
                alt={`${business.name} logo`}
                className="h-10 w-10 shrink-0 rounded-lg border border-[#DCE7F0] bg-white object-contain p-1"
              />
            ) : (
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#244B78] text-base font-bold text-white shadow-sm">
                {business.name?.charAt(0)?.toUpperCase() || "S"}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-[#183B5B] sm:text-base">
                {business.name}
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#647789] sm:text-xs">
                {business.slogan || business.category || "Storefront"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D5E2ED] bg-white text-[#244B78] transition hover:border-[#AFC9DE] hover:bg-[#F1F7FC]"
            aria-label={`Open cart with ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[21px] w-[21px]" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
              <path d="M2.5 3h2l2.4 11.2a2 2 0 0 0 2 1.6h9.3a2 2 0 0 0 1.9-1.5L22 7H5.5" />
            </svg>
            <span className="absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full border-2 border-white bg-[#244B78] px-1 text-[10px] font-bold leading-none text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <section
          className="relative isolate mb-9 min-h-[250px] overflow-hidden rounded-[1.4rem] border border-[#D6E5F1] bg-cover bg-[center_58%] bg-no-repeat shadow-[0_18px_48px_-32px_rgba(36,75,120,0.38)] sm:mb-11 sm:min-h-[320px] sm:rounded-[1.8rem]"
          style={{ backgroundImage: `url(${storefrontBackground})` }}
          aria-label="Browse this store's products"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/[0.99] via-white/[0.95] to-white/[0.68] sm:via-white/[0.90] sm:to-white/[0.48]" />
          <div className="relative flex min-h-[250px] max-w-xl flex-col justify-center px-6 py-8 sm:min-h-[320px] sm:px-10 sm:py-11">
            {business.category && (
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#3976A8] sm:text-sm">
                {business.category}
              </p>
            )}
            <h1 className="max-w-md text-[2rem] font-bold leading-[1.08] tracking-[-0.04em] text-[#183B5B] sm:text-4xl lg:text-[2.8rem]">
              Browse Our <span className="text-[#3976A8]">Amazing</span> Products
            </h1>
            {business.description && (
              <p className="mt-4 max-w-lg rounded-xl border border-white/70 bg-white/75 px-3.5 py-3 text-sm font-medium leading-6 text-[#29465E] shadow-sm backdrop-blur-[2px] sm:text-base sm:leading-7">
                {business.description}
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="products-heading">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="products-heading" className="text-xl font-semibold tracking-tight text-[#183B5B] sm:text-2xl">
                Products
              </h2>
              <p className={`mt-1 text-sm ${theme.muted}`}>
                {availableProducts.length}{" "}
                {availableProducts.length === 1 ? "item" : "items"} available
              </p>
            </div>
            {availableProducts.length > 0 && (
              <label className="block w-full sm:max-w-xs">
                <span className="sr-only">Search products</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products"
                  className={`w-full rounded-full border px-4 py-3 text-sm outline-none transition focus:border-[#3976A8] focus:ring-2 focus:ring-[#3976A8]/20 ${theme.input}`}
                />
              </label>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div
              className={`rounded-2xl border px-6 py-16 text-center shadow-sm ${theme.surface}`}
            >
              <p className="font-medium">
                {availableProducts.length
                  ? "No matching products"
                  : "No products available right now"}
              </p>
              <p className={`mt-2 text-sm ${theme.muted}`}>
                {availableProducts.length
                  ? "Try a different search."
                  : "Please check back later or contact the business."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const cartLine = cart.find(
                  (item) => item.productId === product._id,
                );
                const atStockLimit =
                  cartLine && cartLine.quantity >= Number(product.quantity);
                return (
                  <article
                    key={product._id}
                    className={`group overflow-hidden rounded-2xl border shadow-[0_8px_26px_-22px_rgba(36,75,120,0.14)] transition duration-200 hover:-translate-y-1 hover:border-[#B7D0E4] hover:shadow-[0_18px_34px_-24px_rgba(36,75,120,0.18)] ${theme.surface}`}
                  >
                    <div
                      className={`aspect-square overflow-hidden p-2 sm:p-3 ${theme.image}`}
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain mix-blend-multiply transition duration-300 group-hover:scale-[1.035]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-xs">
                          Image unavailable
                        </div>
                      )}
                    </div>
                    <div className="flex min-h-[158px] flex-col p-3.5 sm:min-h-[174px] sm:p-4">
                      {product.category && (
                        <p
                          className={`mb-1.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] ${theme.muted}`}
                        >
                          {product.category}
                        </p>
                      )}
                      <h3 className="min-h-10 break-words text-sm font-semibold leading-5 text-[#203F5B] sm:text-base">
                        {product.name}
                      </h3>
                      <p className="mt-2 text-base font-bold tracking-tight text-[#244B78] sm:text-lg">
                        {formatMoney(product.price)}
                      </p>
                      {cartLine && (
                        <p className={`mt-1 text-xs ${theme.muted}`}>
                          In cart: {cartLine.quantity}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={Boolean(atStockLimit)}
                        className="mt-auto w-full rounded-full bg-[#244B78] px-3 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#193D61] disabled:cursor-not-allowed disabled:bg-[#9AAFC1] sm:mt-3 sm:text-sm"
                      >
                        {atStockLimit ? "At limit" : "Add to cart"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer
        className={`border-t bg-[#EAF2F8] px-4 py-6 text-center text-xs ${theme.muted} ${theme.divider}`}
      >
        {business.name} · Powered by StoreWise
      </footer>

      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l shadow-2xl ${theme.surface}`}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${theme.divider}`}
            >
              <div>
                <h2 id="cart-title" className="text-lg font-semibold">
                  Your cart
                </h2>
                <p className={`mt-0.5 text-xs ${theme.muted}`}>
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className={`rounded-md border px-3 py-2 text-sm font-medium ${theme.secondary}`}
              >
                Close
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <p className="font-medium">Your cart is empty</p>
                <p className={`mt-2 text-sm ${theme.muted}`}>
                  Add products to prepare an order for WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-5 rounded-full bg-[#244B78] px-5 py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-[#193D61]"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                  {cartItems.map(({ product, quantity }) => (
                    <article
                      key={product._id}
                      className={`flex gap-3 border-b pb-4 ${theme.divider}`}
                    >
                      <div
                        className={`h-20 w-20 shrink-0 overflow-hidden rounded-md ${theme.image}`}
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-[10px]">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-medium">
                          {product.name}
                        </h3>
                        <p
                          className="mt-1 text-sm font-semibold text-[#244B78]"
                        >
                          {formatMoney(product.price)}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div
                            className={`inline-flex items-center rounded-md border ${theme.divider}`}
                          >
                            <button
                              type="button"
                              onClick={() => changeQuantity(product, -1)}
                              aria-label={`Remove one ${product.name}`}
                              className={`h-8 w-8 text-base ${theme.muted}`}
                            >
                              −
                            </button>
                            <span className="min-w-8 text-center text-sm tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => changeQuantity(product, 1)}
                              disabled={quantity >= Number(product.quantity)}
                              aria-label={`Add one ${product.name}`}
                              className="h-8 w-8 text-base text-[#244B78] disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product._id)}
                            className="text-xs font-semibold text-[#3976A8] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className={`border-t px-5 py-4 ${theme.divider}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">Listed total</span>
                    <span className="text-lg font-bold tabular-nums">
                      {formatMoney(cartTotal)}
                    </span>
                  </div>
                  <p className={`mt-2 text-xs leading-5 ${theme.muted}`}>
                    WhatsApp will open with your items and listed prices. The
                    seller must confirm availability, the final amount, and
                    payment with you. No payment or sale is recorded here.
                  </p>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setCartOpen(false)}
                      className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-[#244B78] px-4 py-3 text-center text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#193D61]"
                    >
                      Place order on WhatsApp
                    </a>
                  ) : (
                    <div className="mt-4">
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed rounded-full bg-[#9AAFC1] px-4 py-3 text-sm font-semibold text-white"
                      >
                        WhatsApp number unavailable
                      </button>
                      <p className={`mt-2 text-xs ${theme.muted}`}>
                        This business has not added a WhatsApp number for
                        orders.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default PublicStorefront;
