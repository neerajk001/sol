import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import './style.css';

type Product = {
  id: number;
  name: string;
  short: string;
  price: number;
  image: string;
  number: string;
  details: string;
  size: string;
};
type Item = { id: number; quantity: number };
type Page = 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'success' | 'about';
const products: Product[] = [
  {
    id: 1,
    name: 'Vitamin C Serum',
    short: 'A daily serum for your morning ritual.',
    price: 2490,
    image: '/serum.png',
    number: '01',
    size: '30 ML / 1 FL OZ',
    details: 'A lightweight serum designed to make a simple routine feel exceptional.',
  },
  {
    id: 2,
    name: 'Daily Sunscreen',
    short: 'The last step in your morning routine.',
    price: 1890,
    image: '/sunscreen.png',
    number: '02',
    size: '50 ML / 1.7 FL OZ',
    details: 'An everyday sunscreen concept designed for a considered daily routine.',
  },
  {
    id: 3,
    name: 'Gentle Gel Cleanser',
    short: 'A fresh start for your daily routine.',
    price: 1490,
    image: '/cleanser.png',
    number: '03',
    size: '150 ML / 5 FL OZ',
    details: 'A lightweight cleanser concept for the first step in your daily ritual.',
  },
  {
    id: 4,
    name: 'Daily Moisturizer',
    short: 'A considered everyday comfort.',
    price: 1990,
    image: '/moisturizer.png',
    number: '04',
    size: '50 ML / 1.7 FL OZ',
    details: 'A moisturizer concept created for an uncomplicated daily ritual.',
  },
  {
    id: 5,
    name: 'Hydrating Toner',
    short: 'A refreshing step between cleanse and serum.',
    price: 1690,
    image: '/toner.png',
    number: '05',
    size: '150 ML / 5 FL OZ',
    details: 'A hydrating toner concept for a simple and intentional routine.',
  },
];
const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;
const readCart = (): Item[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('sol-demo-cart') || '[]');
    return Array.isArray(value)
      ? value.filter(
          (item): item is Item =>
            item &&
            typeof item === 'object' &&
            products.some((p) => p.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0,
        )
      : [];
  } catch {
    return [];
  }
};

function App() {
  const [page, setPage] = useState<Page>('home');
  const [product, setProduct] = useState(products[0]);
  const [cart, setCart] = useState<Item[]>(readCart);
  const [quantity, setQuantity] = useState(1);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [discount, setDiscount] = useState(false);
  const [discountMessage, setDiscountMessage] = useState('');
  const [delivery, setDelivery] = useState('Standard');
  const [payment, setPayment] = useState('Cash on delivery');
  const [order, setOrder] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [sort, setSort] = useState('Featured');
  const [search, setSearch] = useState('');
  useEffect(() => {
    localStorage.setItem('sol-demo-cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);
  const go = (next: Page) => {
    setPage(next);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openProduct = (p: Product) => {
    setProduct(p);
    setQuantity(1);
    go('product');
  };
  const add = (p: Product, amount = 1) => {
    setCart((items) => {
      const found = items.find((item) => item.id === p.id);
      return found
        ? items.map((item) =>
            item.id === p.id ? { ...item, quantity: item.quantity + amount } : item,
          )
        : [...items, { id: p.id, quantity: amount }];
    });
    setToast(`${p.name} added to your bag.`);
  };
  const addDuo = () => {
    setCart((items) => {
      const next = [...items];
      for (const p of products.slice(0, 2)) {
        const index = next.findIndex((item) => item.id === p.id);
        if (index >= 0) next[index] = { ...next[index], quantity: next[index].quantity + 1 };
        else next.push({ id: p.id, quantity: 1 });
      }
      return next;
    });
    setToast('The daily duo was added to your bag.');
  };
  const updateQty = (id: number, diff: number) =>
    setCart((items) =>
      items
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + diff } : item))
        .filter((item) => item.quantity > 0),
    );
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const subtotal = cart.reduce(
    (n, item) => n + (products.find((p) => p.id === item.id)?.price || 0) * item.quantity,
    0,
  );
  const savings = discount ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal && subtotal - savings < 2500 ? 99 : 0;
  const express = page === 'checkout' && delivery === 'Express' ? 150 : 0;
  const total = subtotal - savings + shipping + express;
  const visibleProducts = products
    .filter((p) => `${p.name} ${p.short}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sort === 'Price: Low to high'
        ? a.price - b.price
        : sort === 'Price: High to low'
          ? b.price - a.price
          : a.id - b.id,
    );
  const summary = (
    <div className="summary">
      <span className="eyebrow">THE DETAILS / 01</span>
      <h2>
        ORDER SUMMARY<span>.</span>
      </h2>
      {cart.map((item) => {
        const p = products.find((x) => x.id === item.id)!;
        return (
          <div className="summary-product" key={item.id}>
            <img src={p.image} alt="" />
            <div>
              <strong>{p.name}</strong>
              <small>QTY {item.quantity}</small>
            </div>
            <b>{money(p.price * item.quantity)}</b>
          </div>
        );
      })}
      <div className="sum-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount && (
        <div className="sum-line">
          <span>SOL10</span>
          <span>−{money(savings)}</span>
        </div>
      )}
      <div className="sum-line">
        <span>Shipping</span>
        <span>{shipping ? money(shipping) : 'FREE'}</span>
      </div>
      {express > 0 && (
        <div className="sum-line">
          <span>Express delivery</span>
          <span>{money(express)}</span>
        </div>
      )}
      <div className="sum-total">
        <span>TOTAL</span>
        <strong>{money(total)}</strong>
      </div>
      <p>INCLUSIVE OF ALL TAXES</p>
    </div>
  );
  const card = (p: Product) => (
    <motion.article
      className="product-card"
      key={p.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35 }}
    >
      <motion.button
        className="product-image"
        onClick={() => openProduct(p)}
        aria-label={`View ${p.name}`}
        whileTap={{ scale: 0.985 }}
      >
        <img src={p.image} alt={p.name} />
        <span className="product-number">{p.number} / THE ESSENTIALS</span>
        <span className="view-detail">VIEW PRODUCT ↗</span>
      </motion.button>
      <div className="product-info">
        <div>
          <span className="eyebrow">{p.size}</span>
          <button onClick={() => openProduct(p)}>
            <h3>{p.name}</h3>
          </button>
          <p>{p.short}</p>
        </div>
        <strong>{money(p.price)}</strong>
      </div>
      <motion.button className="add-link" onClick={() => add(p)} whileTap={{ scale: 0.97 }}>
        ADD TO BAG <span>↗</span>
      </motion.button>
    </motion.article>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="announcement">
        <span>LESS, BUT BETTER. EVERY DAY.</span>
        <span>FREE SHIPPING ABOVE ₹2,500 &nbsp; / &nbsp; INDIA</span>
      </div>
      <header className={page === 'home' ? 'header hero-header' : 'header'}>
        <button className="menu-button" aria-label="Open menu" onClick={() => setMenu(!menu)}>
          ☰
        </button>
        <button className="logo" onClick={() => go('home')}>
          SŌL<span>®</span>
        </button>
        <nav className={menu ? 'nav open' : 'nav'}>
          <button onClick={() => go('shop')}>SHOP</button>
          <button onClick={() => go('about')}>OUR PHILOSOPHY</button>
          <button
            onClick={() => {
              go('home');
              window.setTimeout(
                () => document.getElementById('ritual')?.scrollIntoView({ behavior: 'smooth' }),
                100,
              );
            }}
          >
            THE ROUTINE
          </button>
        </nav>
        <div className="header-actions">
          <button className="bag" onClick={() => go('cart')}>
            BAG{' '}
            <motion.span
              key={count}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 15 }}
            >
              {count}
            </motion.span>
          </button>
        </div>
      </header>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
          >
            <span>✳</span> {toast}
            <button onClick={() => go('cart')}>VIEW BAG ↗</button>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.main
        className="page"
        key={page}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-photo" />
              <div className="hero-rail">
                <span>
                  01
                  <br />
                  SERUM
                </span>
                <span>
                  02
                  <br />
                  SUNSCREEN
                </span>
              </div>
              <div className="hero-content">
                <div className="eyebrow">A MORE CONSIDERED ROUTINE / 001</div>
                <h1>
                  GOOD SKIN.
                  <br />
                  CLEAR
                  <br />
                  THINKING<span>.</span>
                </h1>
                <p>
                  Daily essentials, thoughtfully made.
                  <br />A little less complicated.
                </p>
                <button className="button light" onClick={() => go('shop')}>
                  SHOP THE DUO <span>↗</span>
                </button>
              </div>
              <div className="hero-foot">
                <span>THE DAILY EDIT / 01—02</span>
                <span>SCROLL TO DISCOVER ↓</span>
              </div>
            </section>
            <div className="ticker">
              <div>
                LESS NOISE. MORE ROUTINE. &nbsp;✳&nbsp; TWO DAILY ESSENTIALS. &nbsp;✳&nbsp; MADE FOR
                EVERY DAY. &nbsp;✳&nbsp; LESS NOISE. MORE ROUTINE. &nbsp;✳&nbsp;
              </div>
            </div>
            <section className="intro container">
              <div>
                <div className="eyebrow">THE ESSENTIALS / 01—02</div>
                <h2>
                  ONLY THE
                  <br />
                  <span>ESSENTIALS.</span>
                </h2>
              </div>
              <div className="intro-copy">
                <p>
                  Meet a more considered kind of routine. Everyday essentials, designed for the
                  everyday.
                </p>
                <button className="text-link" onClick={() => go('shop')}>
                  EXPLORE THE COLLECTION ↗
                </button>
              </div>
            </section>
            <section className="container home-products">
              <div className="product-grid">{products.slice(0, 2).map(card)}</div>
            </section>
            <section className="ritual" id="ritual">
              <div className="ritual-head">
                <span className="eyebrow">A SIMPLE ROUTINE / 001</span>
                <h2>
                  MADE FOR
                  <br />
                  <span>THE EVERYDAY.</span>
                </h2>
                <p>Good routines don’t need to be complicated. Start here.</p>
              </div>
              <div className="ritual-steps">
                <button onClick={() => openProduct(products[0])}>
                  <span>01 / PREPARE</span>
                  <strong>
                    VITAMIN C<br />
                    SERUM
                  </strong>
                  <b>↗</b>
                </button>
                <button onClick={() => openProduct(products[1])}>
                  <span>02 / FINISH</span>
                  <strong>
                    DAILY
                    <br />
                    SUNSCREEN
                  </strong>
                  <b>↗</b>
                </button>
              </div>
            </section>
            <section className="duo container">
              <div>
                <div className="eyebrow">BETTER TOGETHER / 002</div>
                <h2>
                  THE DAILY
                  <br />
                  <span>DUO.</span>
                </h2>
                <p>
                  Start with the serum. Finish with sunscreen. Two essentials, one simple ritual.
                </p>
                <button className="button orange" onClick={addDuo}>
                  ADD THE DUO — {money(products[0].price + products[1].price)} <span>↗</span>
                </button>
              </div>
              <div className="duo-img">
                <img src="/hero.png" alt="Vitamin C serum and daily sunscreen" />
                <span>01 + 02 / THE DAILY EDIT</span>
              </div>
            </section>
          </>
        )}
        {page === 'shop' && (
          <section className="container collection">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / SHOP
            </div>
            <div className="collection-title">
              <div>
                <div className="eyebrow">THE DAILY EDIT / 01—02</div>
                <h1>
                  LESS NOISE.
                  <br />
                  <span>MORE ROUTINE.</span>
                </h1>
              </div>
              <p>Considered essentials for a simpler everyday routine.</p>
            </div>
            <div className="collection-bar">
              <label>
                SEARCH{' '}
                <input
                  className="catalog-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products"
                />
              </label>
              <label>
                SORT{' '}
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option>Featured</option>
                  <option>Price: Low to high</option>
                  <option>Price: High to low</option>
                </select>
              </label>
              <span>{String(visibleProducts.length).padStart(2, '0')} PRODUCTS</span>
            </div>
            <div className="product-grid">
              <AnimatePresence>{visibleProducts.map(card)}</AnimatePresence>
            </div>
            {visibleProducts.length === 0 && (
              <div className="empty">
                <h2>NO PRODUCTS FOUND.</h2>
                <p>Try another search.</p>
                <button className="button blue" onClick={() => setSearch('')}>
                  CLEAR SEARCH ↗
                </button>
              </div>
            )}
            <div className="duo-banner">
              <div>
                <span>THE ROUTINE / 01 + 02</span>
                <h2>THE DAILY DUO.</h2>
                <p>Your morning, simplified.</p>
              </div>
              <button className="button orange" onClick={addDuo}>
                ADD BOTH — {money(products[0].price + products[1].price)} ↗
              </button>
            </div>
          </section>
        )}
        {page === 'product' && (
          <section className="container detail-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> /{' '}
              <button onClick={() => go('shop')}>SHOP</button> / {product.name.toUpperCase()}
            </div>
            <div className="detail-grid">
              <div className="detail-image">
                <img src={product.image} alt={product.name} />
                <span>{product.number} / SŌL EVERYDAY ESSENTIALS</span>
              </div>
              <div className="detail-copy">
                <div className="eyebrow">{product.number} / THE DAILY EDIT</div>
                <h1>
                  {product.name.toUpperCase()}
                  <span>.</span>
                </h1>
                <p className="product-description">{product.details}</p>
                <div className="price">
                  {money(product.price)} <small>INCLUSIVE OF ALL TAXES</small>
                </div>
                <div className="size-line">
                  {product.size} <span>THE EVERYDAY COLLECTION</span>
                </div>
                <div className="buy-row">
                  <div className="quantity">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button className="button orange" onClick={() => add(product, quantity)}>
                    ADD TO BAG <span>↗</span>
                  </button>
                </div>
                <div className="demo-detail">
                  CONCEPT PRODUCT / INGREDIENTS AND SPECIFICATIONS ARE PLACEHOLDERS
                </div>
                <details>
                  <summary>
                    THE DETAILS <span>+</span>
                  </summary>
                  <p>
                    Product information is illustrative for this storefront concept. The products
                    shown are not available for purchase.
                  </p>
                </details>
                <details>
                  <summary>
                    HOW TO USE <span>+</span>
                  </summary>
                  <p>
                    Usage instructions would be supplied by the real brand and verified against its
                    product formulation.
                  </p>
                </details>
                <details>
                  <summary>
                    SHIPPING & RETURNS <span>+</span>
                  </summary>
                  <p>Shipping and returns are simulated in this concept store.</p>
                </details>
              </div>
            </div>
            <div className="more-title">
              <div>
                <span className="eyebrow">COMPLETE THE ROUTINE / 02</span>
                <h2>
                  ONE MORE
                  <br />
                  <span>GOOD THING.</span>
                </h2>
              </div>
              <button className="text-link" onClick={() => go('shop')}>
                VIEW ALL ↗
              </button>
            </div>
            <div className="other-product">
              {products
                .filter((p) => p.id !== product.id)
                .slice(0, 2)
                .map(card)}
            </div>
          </section>
        )}
        {page === 'cart' && (
          <section className="container cart-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / BAG
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">YOUR DAILY EDIT / 001</span>
                <h1>
                  YOUR BAG <span>({count}).</span>
                </h1>
              </div>
              <button className="text-link" onClick={() => go('shop')}>
                CONTINUE SHOPPING ↗
              </button>
            </div>
            {cart.length ? (
              <div className="cart-layout">
                <div>
                  <div className="cart-head">
                    <span>PRODUCT</span>
                    <span>QUANTITY</span>
                    <span>TOTAL</span>
                  </div>
                  {cart.map((item) => {
                    const p = products.find((x) => x.id === item.id)!;
                    return (
                      <div className="cart-item" key={item.id}>
                        <button className="cart-image" onClick={() => openProduct(p)}>
                          <img src={p.image} alt={p.name} />
                        </button>
                        <div className="cart-product">
                          <button onClick={() => openProduct(p)}>{p.name}</button>
                          <p>{p.size}</p>
                          <strong>{money(p.price)}</strong>
                          <button
                            className="remove"
                            onClick={() =>
                              setCart((items) => items.filter((x) => x.id !== item.id))
                            }
                          >
                            REMOVE
                          </button>
                        </div>
                        <div className="quantity small">
                          <button
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.id, -1)}
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                        <strong className="item-total">{money(p.price * item.quantity)}</strong>
                      </div>
                    );
                  })}
                  <div className="discount">
                    <label htmlFor="discount">HAVE A CODE?</label>
                    <div>
                      <input
                        id="discount"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                        placeholder="Enter discount code"
                      />
                      <button
                        onClick={() => {
                          const valid = discountCode.trim().toUpperCase() === 'SOL10';
                          setDiscount(valid);
                          setDiscountMessage(
                            valid ? 'SOL10 applied: 10% off.' : 'Code not recognised. Try SOL10.',
                          );
                        }}
                      >
                        APPLY ↗
                      </button>
                    </div>
                    <p>{discountMessage || 'Try SOL10 for 10% off your demo order.'}</p>
                  </div>
                </div>
                <aside>
                  {summary}
                  <button className="button orange full" onClick={() => go('checkout')}>
                    CONTINUE TO CHECKOUT <span>↗</span>
                  </button>
                  <p className="demo-note">SIMULATED CHECKOUT. NO PAYMENT IS COLLECTED.</p>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <span>✳</span>
                <h2>YOUR BAG IS EMPTY.</h2>
                <p>Make room for a simpler routine.</p>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'checkout' && (
          <section className="container checkout-page">
            <div className="breadcrumbs">
              <button onClick={() => go('cart')}>BAG</button> / CHECKOUT
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">THE FINAL STEP / 002</span>
                <h1>
                  CHECKOUT<span>.</span>
                </h1>
              </div>
            </div>
            <div className="demo-banner">
              THIS IS A DEMO. USE FICTIONAL DETAILS. NO REAL ORDER OR PAYMENT WILL BE PROCESSED.
            </div>
            {cart.length ? (
              <div className="checkout-layout">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOrder(`SL${Math.floor(100000 + Math.random() * 900000)}`);
                    setCart([]);
                    setDiscount(false);
                    go('success');
                  }}
                >
                  <div className="form-section">
                    <h2>01 / CONTACT</h2>
                    <label>
                      Email address
                      <input required type="email" placeholder="you@example.com" />
                    </label>
                  </div>
                  <div className="form-section">
                    <h2>02 / DELIVERY ADDRESS</h2>
                    <div className="form-grid">
                      <label>
                        First name
                        <input required placeholder="First name" />
                      </label>
                      <label>
                        Last name
                        <input required placeholder="Last name" />
                      </label>
                      <label className="wide">
                        Address
                        <input required placeholder="Street address" />
                      </label>
                      <label>
                        City
                        <input required placeholder="City" />
                      </label>
                      <label>
                        State
                        <input required placeholder="State" />
                      </label>
                      <label>
                        PIN code
                        <input
                          required
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          title="Enter a six-digit PIN code"
                          placeholder="6-digit PIN"
                        />
                      </label>
                      <label>
                        Phone
                        <input required type="tel" placeholder="Phone number" />
                      </label>
                    </div>
                  </div>
                  <div className="form-section">
                    <h2>03 / DELIVERY</h2>
                    {['Standard', 'Express'].map((method) => (
                      <label className="radio" key={method}>
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === method}
                          onChange={() => setDelivery(method)}
                        />
                        <span>
                          {method} delivery
                          <small>
                            {method === 'Standard' ? '5–7 business days' : '2–3 business days'}
                          </small>
                        </span>
                        <strong>
                          {method === 'Express' ? '+ ₹150' : shipping ? money(shipping) : 'FREE'}
                        </strong>
                      </label>
                    ))}
                  </div>
                  <div className="form-section">
                    <h2>04 / PAYMENT</h2>
                    <p>Simulated options. No payment details are collected.</p>
                    {['Cash on delivery', 'UPI', 'Credit / debit card'].map((method) => (
                      <label className="radio" key={method}>
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === method}
                          onChange={() => setPayment(method)}
                        />
                        <span>{method}</span>
                        <strong>◇</strong>
                      </label>
                    ))}
                  </div>
                  <button className="button orange full" type="submit">
                    PLACE DEMO ORDER <span>↗</span>
                  </button>
                  <p className="demo-note">NO MONEY WILL BE CHARGED. NOTHING WILL BE SHIPPED.</p>
                </form>
                <aside>
                  {summary}
                  <button className="text-link back" onClick={() => go('cart')}>
                    ← RETURN TO BAG
                  </button>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <h2>YOUR BAG IS EMPTY.</h2>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'success' && (
          <section className="success">
            <div className="success-mark">✳</div>
            <span className="eyebrow">DEMO ORDER COMPLETE</span>
            <h1>
              GOOD ROUTINE.
              <br />
              <span>GOOD TO GO.</span>
            </h1>
            <p>
              Your simulated order <strong>#{order}</strong> is complete.
            </p>
            <p>No payment was collected and nothing will be shipped.</p>
            <button className="button blue" onClick={() => go('shop')}>
              BACK TO THE ESSENTIALS ↗
            </button>
          </section>
        )}
        {page === 'about' && (
          <section className="about">
            <div className="about-hero">
              <span className="eyebrow">OUR PHILOSOPHY / 001</span>
              <h1>
                THOUGHTFUL
                <br />
                BY <span>DESIGN.</span>
              </h1>
              <p>A clearer kind of routine, made for every day.</p>
            </div>
            <div className="container about-body">
              <span className="eyebrow">LESS, BUT BETTER</span>
              <div>
                <h2>
                  MAKE SPACE
                  <br />
                  FOR <span>LESS.</span>
                </h2>
                <p>
                  SŌL is a fictional skincare concept built around the idea that a daily routine can
                  feel simple and considered. Everyday essentials. A clear point of view. Room for
                  everything else.
                </p>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            </div>
          </section>
        )}
      </motion.main>
      <footer className="footer">
        <div className="footer-main">
          <div>
            <span className="eyebrow">A LITTLE LESS NOISE / 001</span>
            <h2>
              GOOD THINGS.
              <br />
              <span>NO SPAM.</span>
            </h2>
            <p>Routine notes, product updates, and occasional good news.</p>
          </div>
          <form
            className="newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
            }}
          >
            <label htmlFor="newsletter">YOUR EMAIL ADDRESS</label>
            <div>
              <input id="newsletter" required type="email" placeholder="Enter your email" />
              <button aria-label="Subscribe">↗</button>
            </div>
            <p>
              {subscribed
                ? 'Thanks! This is a demo subscription.'
                : 'A considered inbox. Demo only.'}
            </p>
          </form>
        </div>
        <div className="footer-bottom">
          <button className="footer-logo" onClick={() => go('home')}>
            SŌL<span>®</span>
          </button>
          <span>© 2026 SŌL. A FICTIONAL CONCEPT STORE.</span>
          <div>
            <button onClick={() => go('shop')}>SHOP</button>
            <button onClick={() => go('about')}>OUR PHILOSOPHY</button>
            <button onClick={() => setToast('This is a demo store. No message is sent.')}>
              CONTACT
            </button>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
