import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Filter, Search, ShieldCheck, ClipboardList, 
  Trash2, X, FileText, CheckCircle, Package, ArrowUpDown, RefreshCw, Printer 
} from 'lucide-react';
import SecurityLogo from './SecurityLogo';
import { API_URL } from '../config';

export default function UserPortal({ user, onLogout, showToast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' or 'orders'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  
  // Invoice / Bill simulation
  const [activeInvoice, setActiveInvoice] = useState(null); // stores order details for modal invoice popup

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/products`);
      if (!response.ok) throw new Error('Failed to load products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    const token = localStorage.getItem('cctv_token');
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to load orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // Sync products when catalog tab is opened
  useEffect(() => {
    if (activeTab === 'catalog') {
      fetchProducts();
    } else if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  // Cart operations
  const addToCart = (product) => {
    if (product.quantity <= 0) {
      showToast("Camera model is currently out of stock", "error");
      return;
    }

    setCart(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        if (exists.cartQty >= product.quantity) {
          showToast(`Cannot add more. Stock limit is ${product.quantity}`, "warning");
          return prev;
        }
        showToast(`Increased quantity of ${product.name}`, "success");
        return prev.map(item => 
          item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item
        );
      }
      showToast(`${product.name} added to cart`, "success");
      return [...prev, { ...product, cartQty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (productId, change, maxStock) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQty = item.cartQty + change;
          if (newQty <= 0) return null;
          if (newQty > maxStock) {
            showToast(`Maximum available stock reached (${maxStock})`, "warning");
            return item;
          }
          return { ...item, cartQty: newQty };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
    showToast("Item removed from cart", "success");
  };

  // Calculations for billing
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0);
  const gstTax = cartSubtotal * 0.18; // 18% GST for security/cctv products
  const shippingCharge = cartSubtotal > 5000 ? 0 : 150.00;
  const cartTotal = cartSubtotal + gstTax + shippingCharge;

  // Checkout process
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const token = localStorage.getItem('cctv_token');
    
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.id,
            quantity: item.cartQty
          }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Checkout failed');
      }

      // Success
      showToast("Order completed successfully!", "success");
      setCart([]);
      setIsCartOpen(false);
      setActiveInvoice(data); // Open invoice invoice modal
      fetchProducts(); // Refresh stock levels
      fetchOrders();   // Refresh orders ledger
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  // Filtering and sorting
  const categories = ['All', 'Bullet', 'Dome', 'PTZ', 'Wireless', 'Thermal'];
  
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Upper Navigation & Dashboard Header */}
      <div className="glass-panel" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px'
      }}>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button 
            onClick={() => setActiveTab('catalog')} 
            className="glow-btn-outline" 
            style={{ 
              background: activeTab === 'catalog' ? 'rgba(0, 242, 254, 0.08)' : 'transparent',
              borderColor: activeTab === 'catalog' ? 'var(--primary)' : 'var(--border-color)',
              color: activeTab === 'catalog' ? 'var(--primary)' : 'var(--text-muted)'
            }}
          >
            <ShieldCheck size={18} /> Camera Showroom
          </button>
          
          <button 
            onClick={() => setActiveTab('orders')} 
            className="glow-btn-outline"
            style={{ 
              background: activeTab === 'orders' ? 'rgba(0, 242, 254, 0.08)' : 'transparent',
              borderColor: activeTab === 'orders' ? 'var(--primary)' : 'var(--border-color)',
              color: activeTab === 'orders' ? 'var(--primary)' : 'var(--text-muted)'
            }}
          >
            <ClipboardList size={18} /> Order History ({orders.length})
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AUTHORIZED USER</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600 }} className="telemetry-txt">{user.username}</div>
          </div>
          <div className="pulse-indicator"></div>
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="glow-btn"
            style={{ position: 'relative' }}
          >
            <ShoppingCart size={18} /> Secure Cart
            {cart.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                background: 'var(--accent-danger)',
                color: '#fff',
                fontSize: '0.75rem',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                boxShadow: '0 0 5px rgba(239, 68, 68, 0.5)'
              }}>
                {cart.reduce((sum, item) => sum + item.cartQty, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* CATALOG VIEW */}
      {activeTab === 'catalog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Filtering controls bar */}
          <div className="glass-panel" style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px'
          }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
              <Search size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                type="text"
                placeholder="Search camera models..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="security-input"
                style={{ paddingLeft: '40px' }}
              />
            </div>

            {/* Categories */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  style={{
                    background: categoryFilter === cat ? 'var(--primary)' : 'var(--bg-tertiary)',
                    color: categoryFilter === cat ? '#000' : 'var(--text-main)',
                    border: '1px solid',
                    borderColor: categoryFilter === cat ? 'var(--primary)' : 'var(--border-color)',
                    borderRadius: '4px',
                    padding: '6px 12px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sorting */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ArrowUpDown size={16} style={{ color: 'var(--text-muted)' }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                <option value="name-asc">Model: A to Z</option>
                <option value="name-desc">Model: Z to A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Main Products Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--primary)' }}>
              <RefreshCw size={36} className="telemetry-txt" style={{ animation: 'spin 2s linear infinite' }} />
              <p style={{ marginTop: '15px' }}>Decrypting stock inventory lists...</p>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <p>No surveillance equipment matches your current filters.</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {sortedProducts.map(product => (
                <div key={product.id} className="glass-panel fade-in" style={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  overflow: 'hidden'
                }}>
                  {/* CCTV feeds preview box */}
                  <div className="cctv-preview-container">
                    <div className="cctv-overlay"></div>
                    <div className="cctv-scanline"></div>
                    <div className="cctv-badge">
                      <span className="cctv-rec-dot"></span>
                      FEED_{product.id.slice(0, 3).toUpperCase()}
                    </div>
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="cctv-preview-image"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                  </div>

                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        background: 'rgba(0, 242, 254, 0.08)',
                        color: 'var(--primary)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        border: '1px solid rgba(0, 242, 254, 0.15)'
                      }}>
                        {product.category}
                      </span>
                      <span className="telemetry-txt" style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                        ₹{product.price.toFixed(2)}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '8px' }}>
                      {product.name}
                    </h3>
                    <p style={{ 
                      fontSize: '0.85rem', 
                      color: 'var(--text-muted)', 
                      lineHeight: '1.4', 
                      marginBottom: '12px',
                      flexGrow: 1 
                    }}>
                      {product.description}
                    </p>

                    {/* Stock Alert */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {product.quantity <= 0 ? (
                          <>
                            <span className="pulse-indicator offline"></span>
                            <span style={{ color: 'var(--accent-danger)' }}>Out of Stock</span>
                          </>
                        ) : product.quantity <= 5 ? (
                          <>
                            <span className="pulse-indicator" style={{ backgroundColor: 'var(--accent-warning)', boxShadow: 'none' }}></span>
                            <span style={{ color: 'var(--accent-warning)' }}>Low Stock ({product.quantity} left)</span>
                          </>
                        ) : (
                          <>
                            <span className="pulse-indicator"></span>
                            <span style={{ color: 'var(--accent-success)' }}>In Stock ({product.quantity})</span>
                          </>
                        )}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {product.soldCount || 0} sold
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.quantity <= 0}
                      className="glow-btn"
                      style={{ 
                        width: '100%', 
                        justifyContent: 'center',
                        opacity: product.quantity <= 0 ? 0.5 : 1,
                        cursor: product.quantity <= 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <ShoppingCart size={16} /> Deploy to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ORDER HISTORY VIEW */}
      {activeTab === 'orders' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '20px', letterSpacing: '1px' }}>
            YOUR SECURITY CONTRACT TRANSACTIONS
          </h2>
          
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <Package size={36} style={{ marginBottom: '10px' }} />
              <p>No transaction history logged for this terminal account.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {orders.map(order => (
                <div key={order.id} style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '16px',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="telemetry-txt" style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>
                        {order.invoiceNumber}
                      </span>
                      <span style={{
                        fontSize: '0.7rem',
                        background: 'rgba(16, 185, 129, 0.08)',
                        color: 'var(--accent-success)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        textTransform: 'uppercase'
                      }}>
                        {order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Timestamp: {new Date(order.orderDate).toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.85rem', marginTop: '6px', color: 'var(--text-main)' }}>
                      Deployed Items: {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Amount</div>
                      <div className="telemetry-txt" style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        ₹{order.totalAmount.toFixed(2)}
                      </div>
                    </div>

                    <button 
                      onClick={() => setActiveInvoice(order)} 
                      className="glow-btn-outline" 
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      <FileText size={14} /> View Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CART DRAWER BACKDROP & DRAWER */}
      {isCartOpen && (
        <>
          <div 
            onClick={() => setIsCartOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0,0,0,0.6)',
              zIndex: 999,
              backdropFilter: 'blur(4px)'
            }}
          />
          <div className="glass-panel" style={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: '100%',
            maxWidth: '450px',
            height: '100vh',
            borderRadius: '0',
            borderLeft: '1px solid var(--border-color)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
            background: 'var(--bg-secondary)',
            animation: 'slideIn 0.3s ease-out'
          }}>
            <div style={{
              padding: '20px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShoppingCart size={20} style={{ color: 'var(--primary)' }} />
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>DEPLOYMENT BASKET</h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Items list */}
            <div style={{ padding: '20px', overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  <ShoppingCart size={40} style={{ opacity: 0.3, marginBottom: '15px' }} />
                  <p>Your secure shopping basket is empty.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} style={{
                    display: 'flex',
                    gap: '12px',
                    paddingBottom: '15px',
                    borderBottom: '1px solid var(--border-color)'
                  }}>
                    <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-color)' }} 
                    />
                    <div style={{ flexGrow: 1 }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.name}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Category: {item.category}</p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        {/* Quantity picker */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button 
                            onClick={() => updateCartQty(item.id, -1, item.quantity)}
                            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#fff', width: '22px', height: '22px', cursor: 'pointer', borderRadius: '4px' }}
                          >-</button>
                          <span style={{ fontSize: '0.85rem', width: '20px', textAlign: 'center' }}>{item.cartQty}</span>
                          <button 
                            onClick={() => updateCartQty(item.id, 1, item.quantity)}
                            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#fff', width: '22px', height: '22px', cursor: 'pointer', borderRadius: '4px' }}
                          >+</button>
                        </div>
                        
                        <div className="telemetry-txt" style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                          ₹{(item.price * item.cartQty).toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', alignSelf: 'flex-start' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Cart Billing Ledger */}
            {cart.length > 0 && (
              <div style={{
                padding: '20px',
                borderTop: '1px solid var(--border-color)',
                background: 'var(--bg-tertiary)'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Device Subtotal:</span>
                    <span>₹{cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>CCTV Security GST (18%):</span>
                    <span>₹{gstTax.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Secure Courier Shipping:</span>
                    <span>{shippingCharge === 0 ? <span style={{ color: 'var(--accent-success)' }}>FREE</span> : `₹${shippingCharge.toFixed(2)}`}</span>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    fontWeight: 'bold', 
                    fontSize: '1rem', 
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: '8px',
                    marginTop: '4px'
                  }}>
                    <span className="telemetry-txt" style={{ color: 'var(--primary)' }}>FINAL COST:</span>
                    <span className="telemetry-txt" style={{ color: 'var(--primary)' }}>₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  className="glow-btn"
                  style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                >
                  <CheckCircle size={18} /> Confirm Order & Generate Bill
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* BILLING INVOICE MODAL POPUP */}
      {activeInvoice && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.8)',
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '20px',
          overflowY: 'auto'
        }}>
          {/* Printable Invoice Container */}
          <div className="glass-panel print-invoice-container" style={{
            width: '100%',
            maxWidth: '650px',
            background: 'var(--bg-secondary)',
            border: '2px solid var(--primary)',
            padding: '30px',
            position: 'relative',
            boxShadow: '0 0 30px rgba(0, 242, 254, 0.2)'
          }}>
            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border-color)', paddingBottom: '20px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <SecurityLogo size={28} /> NEWVISION TECHNOLOGY
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Security & Surveillance Solutions<br />
                  Chowk Bazar Road, Opp. Mummy Daddy, Srikakulam, AP, India<br />
                  Support: billing@newvisiontech.com
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{
                  border: '1px solid var(--primary)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  color: 'var(--primary)',
                  fontFamily: 'var(--font-display)'
                }}>
                  OFFICIAL INVOICE
                </span>
                <h3 className="telemetry-txt" style={{ marginTop: '8px', fontSize: '1.05rem' }}>{activeInvoice.invoiceNumber}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Date: {new Date(activeInvoice.orderDate).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Bill To */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px', fontSize: '0.85rem' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>BILL TO NODE:</strong>
                <p style={{ marginTop: '4px', fontWeight: 600 }}>{user.username}</p>
                <p style={{ color: 'var(--text-muted)' }}>Email: {activeInvoice.userEmail || user.email}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong style={{ color: 'var(--text-muted)' }}>SYSTEM REFERENCE:</strong>
                <p style={{ marginTop: '4px' }}>USER_ID: {activeInvoice.userId}</p>
                <p style={{ color: 'var(--text-muted)' }}>TX_ID: {activeInvoice.id}</p>
              </div>
            </div>

            {/* Items Table */}
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.85rem',
              textAlign: 'left',
              marginBottom: '20px'
            }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--primary)', color: 'var(--primary)' }}>
                  <th style={{ padding: '8px 0' }}>Surveillance Device</th>
                  <th style={{ padding: '8px 0', textAlign: 'center' }}>Qty</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>Price</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {activeInvoice.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px 0', fontWeight: 500 }}>{item.name}</td>
                    <td style={{ padding: '10px 0', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '10px 0', textAlign: 'right' }}>₹{item.price.toFixed(2)}</td>
                    <td style={{ padding: '10px 0', textAlign: 'right' }} className="telemetry-txt">₹{item.subtotal ? item.subtotal.toFixed(2) : (item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations Breakdown */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '6px',
              fontSize: '0.85rem',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '15px',
              marginBottom: '30px'
            }}>
              {/* Calculate tax and shipping from total amount since we mock it */}
              <div style={{ display: 'flex', width: '250px', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Devices Subtotal:</span>
                <span>₹{(activeInvoice.totalAmount / 1.18).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', width: '250px', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>CCTV GST Tax (18%):</span>
                <span>₹{(activeInvoice.totalAmount - (activeInvoice.totalAmount / 1.18)).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', width: '250px', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1rem', color: 'var(--primary)', borderTop: '1px double var(--primary)', paddingTop: '6px', marginTop: '4px' }}>
                <span className="telemetry-txt">TOTAL CHARGES:</span>
                <span className="telemetry-txt">₹{activeInvoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Footer stamp */}
            <div style={{ 
              textAlign: 'center', 
              fontSize: '0.75rem', 
              color: 'var(--text-muted)', 
              borderTop: '1px dashed var(--border-color)',
              paddingTop: '15px'
            }}>
              <p>ALL CCTV SYSTEM LICENSES ARE FULLY ACTIVE. HARDWARE WARRANTY EXPIRES 2028.</p>
              <p style={{ color: 'var(--accent-success)', fontWeight: 'bold', marginTop: '4px', letterSpacing: '0.5px' }}>
                &bull; SECURE TRANSACTION COMPLETED &bull;
              </p>
            </div>

            {/* Action buttons (non-printable in layout override) */}
            <div className="no-print" style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '30px',
              gap: '15px'
            }}>
              <button 
                onClick={handlePrint}
                className="glow-btn-outline"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Printer size={16} /> Print/PDF Copy
              </button>

              <button 
                onClick={() => setActiveInvoice(null)}
                className="glow-btn"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Done
              </button>
            </div>

            {/* Absolute close button */}
            <button 
              onClick={() => setActiveInvoice(null)}
              className="no-print"
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
