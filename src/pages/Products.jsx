import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import productService from '../services/productService';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BackToHome from '../components/common/BackToHome';
import { ShoppingCart, Package, Sparkles, Search, Check, ShieldCheck, Truck, X, RotateCcw, ArrowUpDown } from 'lucide-react';
import { CATALOG_PRODUCTS } from '../data/catalog';
import './Products.css';

/**
 * Local catalog variants. These are always shown, so the catalog works
 * even when the API is unavailable or returns nothing.
 * Images live in /public/images.
 */


const formatPrice = (value) =>
  new Intl.NumberFormat('en-IN').format(Number(value) || 0);

const pricePerKg = (p) => {
  if (p.retailPrice == null) return 0;
  const kg = p.size ? parseFloat(p.size) : parseFloat(p.weight);
  return Number(p.retailPrice) / (kg || 1);
};

const Products = () => {
  const [products, setProducts] = useState(CATALOG_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        await productService.getAllProducts();
        // The catalog is the single source of truth: ASHVA Equine Nutrition Mix
        // in 1 kg, 2 kg and 5 kg only. API entries are never merged in, so any
        // leftover or legacy product in the database can't leak onto the page.
        if (!mounted) return;
        setProducts(CATALOG_PRODUCTS);
      } catch (err) {
        console.error('Error fetching products, using local catalog:', err);
        if (mounted) setProducts(CATALOG_PRODUCTS);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      mounted = false;
    };
  }, []);

  const handleBuyNowClick = (productId) => {
    const target = `/order/${productId}`;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: target } });
    } else {
      navigate(target);
    }
  };

  const cheapest = products.length
    ? products.reduce((min, p) => (pricePerKg(p) < pricePerKg(min) ? p : min), products[0])
    : null;

  const sizes = [
    { key: 'all', label: 'All Sizes' },
    { key: '1kg', label: '1 kg' },
    { key: '2kg', label: '2 kg' },
    { key: '5kg', label: '5 kg' },
  ];

  const filteredProducts = products
    .filter((p) => {
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        (p.description && p.description.toLowerCase().includes(term));
      const matchesSize = activeFilter === 'all' || p.size === activeFilter;
      const category = p.category || 'nutrition';
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      return matchesSearch && matchesSize && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.retailPrice - b.retailPrice;
      if (sortBy === 'price-high') return b.retailPrice - a.retailPrice;
      if (sortBy === 'value') return pricePerKg(a) - pricePerKg(b);
      // "recommended": featured packs first, then cheapest per kg (best value).
      const featuredDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      return featuredDiff || pricePerKg(a) - pricePerKg(b);
    });

  const hasActiveFilters =
    searchTerm !== '' || activeFilter !== 'all' || activeCategory !== 'all' || sortBy !== 'recommended';

  const resetFilters = () => {
    setSearchTerm('');
    setActiveFilter('all');
    setActiveCategory('all');
    setSortBy('recommended');
  };



  return (
    <div className="page-wrapper">
      <Header />
      <BackToHome title="Products" />

      <div className="products-hero-banner">
        <div className="products-banner-container">
          <span className="banner-tag">DAILY EQUINE SUPPLEMENTS</span>
          <h1>Products Catalog</h1>
          <p>Scientific daily nutrition mixes engineered for high endurance, digestion, and coat health.</p>

          <div className="search-bar-wrapper">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search products or ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search products"
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="catalog-trust-row">
            <span><ShieldCheck size={15} /> 100% Natural</span>
            <span><Truck size={15} /> Fast Delivery</span>
            <span><Check size={15} /> Vet Approved</span>
          </div>
        </div>
      </div>

      <main className="products-main-container">
        <div className="catalog-header">
          <h2>Available Nutrition Formulations ({filteredProducts.length})</h2>
          <span className="catalog-cell-hint">Tap any card to see full details and place your order.</span>
          <div className="bulk-perk-badge">
            <Sparkles size={16} />
            <span>Automatic Bulk Wholesale Discount on 5+ Bags</span>
          </div>
        </div>

        <div className="catalog-filter-row">
          <span className="filter-label">Filter by size:</span>
          <div className="filter-chip-group">
            {sizes.map((size) => (
              <button
                key={size.key}
                type="button"
                className={`filter-chip ${activeFilter === size.key ? 'active' : ''}`}
                onClick={() => setActiveFilter(size.key)}
              >
                {size.label}
              </button>
            ))}
          </div>

          <div className="catalog-sort-group">
            <ArrowUpDown size={16} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="catalog-sort-select"
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="value">Best Value (per kg)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button type="button" className="catalog-reset-btn" onClick={resetFilters}>
              <RotateCcw size={14} /> Reset
            </button>
          )}
        </div>

        <div className="catalog-quick-help">
          <div className="quick-help-item">
            <strong>New to ASHVA?</strong>
            <span>Start with the 1 kg pouch and see the change.</span>
          </div>
          <div className="quick-help-item">
            <strong>One working horse?</strong>
            <span>The 2 kg pack is our most popular choice.</span>
          </div>
          <div className="quick-help-item">
            <strong>2+ horses or a stable?</strong>
            <span>
              Go for the {cheapest ? cheapest.weight : '5 kg bag'} — best price per kg.
            </span>
          </div>
        </div>

        {loading ? (
          <div className="products-skeleton-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="product-skeleton-card">
                <div className="skeleton-img-box" />
                <div className="skeleton-line title" />
                <div className="skeleton-line desc" />
                <div className="skeleton-line price" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-catalog-card">
            <Package size={48} className="empty-icon" />
            <h3>No Products Found</h3>
            <p>Try a different size or clear your search to see all packs.</p>
            <button
              type="button"
              className="filter-chip active"
              onClick={resetFilters}
            >
              Show all products
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className={`product-catalog-card ${product.featured ? 'featured' : ''}`}
                onClick={() => handleBuyNowClick(product._id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleBuyNowClick(product._id);
                  }
                }}
              >
                
                <div className="product-img-frame">
                  <img
                    src={product.image || '/images/enquine.png'}
                    alt={product.name}
                    className="product-card-img"
                    loading="lazy"
                  />
                  <span className="in-stock-tag">In Stock</span>
                  {product.tag && <span className="product-tag-badge">{product.tag}</span>}
                </div>

                <div className="product-card-body">
                  <h3 className="product-title">{product.name}</h3>
                  <div className="product-meta-row">
                    {product.weight && <span className="product-weight">{product.weight}</span>}
                    {product.serving && <span className="product-serving">{product.serving}</span>}
                  </div>
                  <p className="product-description">{product.description}</p>

                  <ul className="card-benefit-list">
                    {(product.benefits || []).map((b) => (
                      <li key={b}>
                        <Check size={14} /> {b}
                      </li>
                    ))}
                  </ul>

                  <div className="pricing-stack">
                    <div className="price-row">
                      <span className="price-lbl">Retail Price:</span>
                      <span className="retail-price-val">₹{formatPrice(product.retailPrice)}</span>
                    </div>
                    <span className="card-perkg-note">
                      ≈ ₹{formatPrice(Math.round(pricePerKg(product)))} per kg
                    </span>
                    <div className="price-row bulk">
                      <span className="price-lbl">Bulk Tier (5+ Bags):</span>
                      <span className="bulk-price-val">₹{formatPrice(product.bulkPrice)} / bag</span>
                    </div>
                  </div>

                  <span className="card-save-note">
                    {product.retailPrice > product.bulkPrice
                      ? `Save ₹${formatPrice(product.retailPrice - product.bulkPrice)} per bag on bulk orders`
                      : ''}
                  </span>

                  <button
                    className="btn-configure-order"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBuyNowClick(product._id);
                    }}
                  >
                    <ShoppingCart size={18} />
                    Buy Now
                  </button>

                  <Link
                    className="card-help-link"
                    onClick={(e) => e.stopPropagation()}
                    to={`/contact?category=order&product=${encodeURIComponent(
                      product.name
                    )}&size=${encodeURIComponent(
                      product.size || product.weight || ''
                    )}#contact-form`}
                  >
                    Need help choosing? Chat with us
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Products;
