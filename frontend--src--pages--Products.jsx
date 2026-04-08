import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const fmt = n => Number(n).toLocaleString('en-UG');

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [condition, setCondition] = useState(searchParams.get('condition') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = [
    { slug: '', label: 'All Categories' },
    { slug: 'used-computers', label: 'Used Computers' },
    { slug: 'new-computers', label: 'New Computers' },
    { slug: 'phone-accessories', label: 'Phone Accessories' },
  ];

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (condition) params.set('condition', condition);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);

    API.get(`/products?${params}`).then(res => {
      setProducts(res.data.products || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    setCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => { fetchProducts(); }, [category, condition]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const clearFilters = () => {
    setSearch(''); setCategory(''); setCondition(''); setMinPrice(''); setMaxPrice('');
  };

  const activeFilters = [category, condition, minPrice, maxPrice].filter(Boolean).length;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 6, fontFamily: 'Georgia, serif' }}>
        {category === 'used-computers' ? 'Used Computers' :
          category === 'new-computers' ? 'Brand New Computers' :
          category === 'phone-accessories' ? 'Phone Accessories' : 'All Products'}
      </h1>
      <p style={{ color: '#888', marginBottom: 24 }}>{products.length} products found</p>

      {/* Search & Filters Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 220, display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              style={{
                width: '100%', padding: '10px 12px 10px 40px',
                border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14,
                outline: 'none', boxSizing: 'border-box', background: 'white'
              }}
            />
          </div>
          <button type="submit" style={{
            background: '#1a2a6c', color: 'white', border: 'none',
            padding: '10px 20px', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 14
          }}>Search</button>
        </form>

        <button onClick={() => setFiltersOpen(!filtersOpen)} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'white', border: '2px solid #e5e7eb', borderRadius: 10,
          padding: '10px 18px', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#333',
          position: 'relative'
        }}>
          <SlidersHorizontal size={16} />
          Filters {activeFilters > 0 && <span style={{ background: '#1a2a6c', color: 'white', borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'absolute', top: -6, right: -6 }}>{activeFilters}</span>}
        </button>

        {activeFilters > 0 && (
          <button onClick={clearFilters} style={{
            display: 'flex', alignItems: 'center', gap: 6, background: '#fee2e2', color: '#dc2626',
            border: 'none', borderRadius: 10, padding: '10px 16px', cursor: 'pointer', fontSize: 14, fontWeight: 600
          }}>
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Expanded Filters */}
      {filtersOpen && (
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, marginBottom: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={selectStyle}>
              {categories.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Condition</label>
            <select value={condition} onChange={e => setCondition(e.target.value)} style={selectStyle}>
              <option value="">All Conditions</option>
              <option value="new">Brand New</option>
              <option value="used">Used</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Min Price (UGX)</label>
            <input type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="0" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Max Price (UGX)</label>
            <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="10,000,000" style={inputStyle} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={fetchProducts} style={{
              width: '100%', background: '#1a2a6c', color: 'white', border: 'none',
              borderRadius: 8, padding: '10px', cursor: 'pointer', fontWeight: 600, fontSize: 14
            }}>Apply Filters</button>
          </div>
        </div>
      )}

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {categories.map(c => (
          <button key={c.slug} onClick={() => setCategory(c.slug)} style={{
            padding: '7px 18px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer',
            border: '2px solid', transition: 'all 0.2s',
            borderColor: category === c.slug ? '#1a2a6c' : '#e5e7eb',
            background: category === c.slug ? '#1a2a6c' : 'white',
            color: category === c.slug ? 'white' : '#555',
          }}>{c.label}</button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: '#888', fontSize: 16 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, color: '#888' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🔍</div>
          <h3 style={{ fontWeight: 700, color: '#555' }}>No products found</h3>
          <p>Try adjusting your search or filters</p>
          <button onClick={clearFilters} style={{ marginTop: 16, padding: '10px 24px', background: '#1a2a6c', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 22 }}>
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 };
const selectStyle = { width: '100%', padding: '9px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', background: 'white' };
const inputStyle = { width: '100%', padding: '9px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' };
