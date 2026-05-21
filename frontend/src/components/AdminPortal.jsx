import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, ShieldCheck, DollarSign, Package, Users, AlertTriangle, 
  X, Save, FileText, Calendar, RefreshCw 
} from 'lucide-react';

export default function AdminPortal({ user, showToast }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modals / forms state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null means "Add Product", object means "Edit Product"
  
  // Product Form fields
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formQuantity, setFormQuantity] = useState('');
  const [formCategory, setFormCategory] = useState('Bullet');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formFeatures, setFormFeatures] = useState('');

  // Invoice viewer state
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    const token = localStorage.getItem('cctv_token');
    try {
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Unauthorized or server error');
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('');
    setFormQuantity('');
    setFormCategory('Bullet');
    setFormImageUrl('');
    setFormFeatures('');
    setIsProductModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormName(product.name);
    // Find original product details in catalog to prefill description / imageUrl
    // Since catalog is inside analytics.inventory, let's search it
    const original = analytics.inventory.find(p => p.id === product.id);
    // Wait, the API returns basic details, let's prefill
    setFormName(product.name);
    setFormDescription(product.description || '');
    setFormPrice(product.price);
    setFormQuantity(product.stockRemaining);
    setFormCategory(product.category);
    setFormImageUrl(product.imageUrl || '');
    setFormFeatures(product.features ? product.features.join(', ') : '');
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('cctv_token');
    
    const bodyData = {
      name: formName,
      description: formDescription,
      price: parseFloat(formPrice),
      quantity: parseInt(formQuantity, 10),
      category: formCategory,
      imageUrl: formImageUrl || undefined,
      features: formFeatures ? formFeatures.split(',').map(f => f.trim()) : []
    };

    const url = editingProduct 
      ? `http://localhost:5000/api/products/${editingProduct.id}` 
      : 'http://localhost:5000/api/products';
      
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bodyData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save product');
      }

      showToast(editingProduct ? 'Surveillance product updated!' : 'New CCTV model deployed!', 'success');
      setIsProductModalOpen(false);
      fetchAnalytics(); // reload all stats and table
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to decommission this surveillance model?')) return;
    
    const token = localStorage.getItem('cctv_token');
    try {
      const response = await fetch(`http://localhost:5000/api/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete product');
      }

      showToast('Product decommissioned successfully.', 'success');
      fetchAnalytics();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleQuickRestock = async (productId, currentStock, restockAmountStr) => {
    const restockAmt = parseInt(restockAmountStr, 10);
    if (isNaN(restockAmt) || restockAmt <= 0) {
      showToast("Please enter a valid stock amount", "warning");
      return;
    }

    const token = localStorage.getItem('cctv_token');
    try {
      const response = await fetch(`http://localhost:5000/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: currentStock + restockAmt })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Restock failed');
      }

      showToast("Inventory stock updated successfully!", "success");
      fetchAnalytics();
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px', color: 'var(--primary)' }}>
        <RefreshCw size={36} className="telemetry-txt" style={{ animation: 'spin 2s linear infinite' }} />
        <p style={{ marginTop: '15px' }}>Decrypting admin security statistics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--accent-danger)' }}>ACCESS DENIED</h3>
        <p>Your authentication token is invalid or does not have administrator clearance level.</p>
        <button onClick={() => window.location.reload()} className="glow-btn" style={{ margin: '15px auto 0' }}>Retry Authentication</button>
      </div>
    );
  }

  const { summary, inventory, users, lowStock, recentOrders } = analytics;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* 1. Dashboard Metrics Summary Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px'
      }}>
        {/* Metric Card: Revenue */}
        <div className="glass-panel" style={{
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '4px',
            height: '100%',
            backgroundColor: 'var(--primary)',
            boxShadow: '0 0 10px var(--primary)'
          }}></div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>TOTAL REVENUE</div>
            <div className="telemetry-txt" style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--primary)' }}>
              ₹{summary.totalRevenue.toFixed(2)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', marginTop: '4px' }}>
              &bull; Financial Stream Online
            </div>
          </div>
          <div style={{ background: 'rgba(0, 242, 254, 0.05)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(0, 242, 254, 0.1)' }}>
            <DollarSign size={24} style={{ color: 'var(--primary)' }} />
          </div>
        </div>

        {/* Metric Card: Products Sold */}
        <div className="glass-panel" style={{
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '4px',
            height: '100%',
            backgroundColor: 'var(--accent-success)',
            boxShadow: '0 0 10px var(--accent-success)'
          }}></div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>PRODUCTS SOLD</div>
            <div className="telemetry-txt" style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--accent-success)' }}>
              {summary.totalProductsSold} Units
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Across all user accounts
            </div>
          </div>
          <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
            <Package size={24} style={{ color: 'var(--accent-success)' }} />
          </div>
        </div>

        {/* Metric Card: Registered Users */}
        <div className="glass-panel" style={{
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '4px',
            height: '100%',
            backgroundColor: 'var(--secondary)',
            boxShadow: '0 0 10px var(--secondary)'
          }}></div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ACTIVE CLIENTS</div>
            <div className="telemetry-txt" style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--secondary)' }}>
              {summary.totalRegisteredUsers} Nodes
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Registered customer profiles
            </div>
          </div>
          <div style={{ background: 'rgba(79, 172, 254, 0.05)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(79, 172, 254, 0.1)' }}>
            <Users size={24} style={{ color: 'var(--secondary)' }} />
          </div>
        </div>

        {/* Metric Card: Low Stock Warnings */}
        <div className="glass-panel" style={{
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '4px',
            height: '100%',
            backgroundColor: summary.lowStockCount > 0 ? 'var(--accent-danger)' : 'var(--accent-success)',
            boxShadow: summary.lowStockCount > 0 ? '0 0 10px var(--accent-danger)' : 'none'
          }}></div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>LOW STOCK ALERTS</div>
            <div className="telemetry-txt" style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: summary.lowStockCount > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
              {summary.lowStockCount} Models
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {summary.lowStockCount > 0 ? "Requires restock action" : "All inventories nominal"}
            </div>
          </div>
          <div style={{ 
            background: summary.lowStockCount > 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(16, 185, 129, 0.05)', 
            padding: '12px', 
            borderRadius: '8px', 
            border: summary.lowStockCount > 0 ? '1px solid rgba(239, 68, 68, 0.1)' : '1px solid rgba(16, 185, 129, 0.1)' 
          }}>
            <AlertTriangle size={24} style={{ color: summary.lowStockCount > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }} />
          </div>
        </div>
      </div>

      {/* 2. Low Stock Alerts Panel (Interactive with Quick Restock Option) */}
      {lowStock.length > 0 && (
        <div className="glass-panel" style={{
          padding: '20px',
          border: '1px solid var(--accent-danger)',
          background: 'rgba(239, 68, 68, 0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle style={{ color: 'var(--accent-danger)' }} />
            <h4 style={{ fontWeight: 600, color: 'var(--accent-danger)', fontSize: '0.95rem', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
              Low Stock Warnings & Quick Restock
            </h4>
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '12px' 
          }}>
            {lowStock.map(p => (
              <RestockRow 
                key={p.id} 
                product={p} 
                onRestock={async (amount) => {
                  await handleQuickRestock(p.id, p.quantity, amount);
                }} 
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. Product Inventory Management (Full CRUD) */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '15px',
          marginBottom: '20px'
        }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', fontSize: '1.2rem' }}>
              CAMERA HARDWARE STOCK CONTROL
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Add, edit, restock, or decommission surveillance cameras.
            </p>
          </div>
          
          <button onClick={openAddModal} className="glow-btn">
            <Plus size={16} /> Deploy New Camera
          </button>
        </div>

        {/* Inventory Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.85rem',
            textAlign: 'left'
          }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '12px 10px' }}>Product ID</th>
                <th style={{ padding: '12px 10px' }}>Camera Model</th>
                <th style={{ padding: '12px 10px' }}>Category</th>
                <th style={{ padding: '12px 10px', textAlign: 'right' }}>Price</th>
                <th style={{ padding: '12px 10px', textAlign: 'center' }}>Stock Remaining</th>
                <th style={{ padding: '12px 10px', textAlign: 'center' }}>Units Sold</th>
                <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(item => (
                <tr key={item.id} style={{ 
                  borderBottom: '1px solid var(--border-color)',
                  background: item.stockRemaining === 0 ? 'rgba(239, 68, 68, 0.02)' : 'transparent'
                }}>
                  <td className="telemetry-txt" style={{ padding: '14px 10px', color: 'var(--primary)' }}>
                    {item.id}
                  </td>
                  <td style={{ padding: '14px 10px', fontWeight: 600 }}>
                    {item.name}
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <span style={{
                      fontSize: '0.75rem', 
                      background: 'rgba(255,255,255,0.04)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid var(--border-color)'
                    }}>
                      {item.category}
                    </span>
                  </td>
                  <td className="telemetry-txt" style={{ padding: '14px 10px', textAlign: 'right', fontWeight: 'bold' }}>
                    ₹{item.price.toFixed(2)}
                  </td>
                  <td style={{ padding: '14px 10px', textAlign: 'center' }}>
                    <span style={{ 
                      fontWeight: 600,
                      color: item.stockRemaining === 0 
                        ? 'var(--accent-danger)' 
                        : item.stockRemaining <= 5 
                          ? 'var(--accent-warning)' 
                          : 'var(--accent-success)'
                    }}>
                      {item.stockRemaining}
                    </span>
                  </td>
                  <td style={{ padding: '14px 10px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    {item.unitsSold}
                  </td>
                  <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <button 
                        onClick={() => {
                          const amt = window.prompt(`How many units of "${item.name}" would you like to add to stock?`, "10");
                          if (amt !== null) {
                            handleQuickRestock(item.id, item.stockRemaining, amt);
                          }
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-success)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="Quick Add Stock"
                      >
                        <Plus size={16} />
                      </button>
                      <button 
                        onClick={() => openEditModal(item)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="Edit Details"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-danger)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                        title="Decommission Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Split Panels: Registered Users Logs & Recent Orders Ledger */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '30px',
        alignItems: 'start'
      }}>
        {/* Left Column: Registered Users Login & Spending Info */}
        <div className="glass-panel" style={{ padding: '24px', minHeight: '350px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', fontSize: '1.1rem', marginBottom: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            REGISTERED CLIENT LOGINS
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {users.map(u => (
              <div key={u.id} style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                padding: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.username}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Email: {u.email}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Node Enrolled: {new Date(u.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Orders Placed: {u.orderCount}</div>
                  <div className="telemetry-txt" style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--primary)', marginTop: '4px' }}>
                    Total Spent: ₹{u.totalSpend.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Recent Activity / Invoices */}
        <div className="glass-panel" style={{ padding: '24px', minHeight: '350px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', fontSize: '1.1rem', marginBottom: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            RECENT INVOICE TRANSACTIONS
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginTop: '40px' }}>
                No invoices registered on network.
              </p>
            ) : (
              recentOrders.map(order => (
                <div key={order.id} style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} style={{ color: 'var(--primary)' }} />
                      <span className="telemetry-txt" style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{order.invoiceNumber}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      By: {order.userEmail}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div className="telemetry-txt" style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        ₹{order.totalAmount.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(order.orderDate).toLocaleDateString()}
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedInvoice(order)}
                      className="glow-btn-outline" 
                      style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                    >
                      Audit Bill
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 5. ADD / EDIT PRODUCT MODAL FORM */}
      {isProductModalOpen && (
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
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '550px',
            background: 'var(--bg-secondary)',
            padding: '30px',
            position: 'relative'
          }}>
            <h3 style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', fontSize: '1.2rem', marginBottom: '20px' }}>
              {editingProduct ? 'EDIT CAMERA DEPLOYMENT DETAILS' : 'PROVISION NEW SURVEILLANCE NODE'}
            </h3>

            <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Camera Model Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="security-input"
                    placeholder="e.g. Sentinel Dome HD"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      padding: '12px 16px',
                      borderRadius: '6px'
                    }}
                  >
                    <option value="Bullet">Bullet</option>
                    <option value="Dome">Dome</option>
                    <option value="PTZ">PTZ</option>
                    <option value="Wireless">Wireless</option>
                    <option value="Thermal">Thermal</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Device Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="security-input"
                  style={{ minHeight: '70px', resize: 'vertical', fontFamily: 'inherit' }}
                  placeholder="Provide technical hardware specifications..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Price (₹ INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="security-input"
                    placeholder="4500.00"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Initial Stock Level</label>
                  <input
                    type="number"
                    required
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(e.target.value)}
                    className="security-input"
                    placeholder="20"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Image URL (Optional)</label>
                <input
                  type="text"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="security-input"
                  placeholder="https://example.com/cctv.jpg"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Key Features (Comma Separated)</label>
                <input
                  type="text"
                  value={formFeatures}
                  onChange={(e) => setFormFeatures(e.target.value)}
                  className="security-input"
                  placeholder="4K Resolution, IP67 Waterproof, Color Night Vision"
                />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setIsProductModalOpen(false)}
                  className="glow-btn-outline" 
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="glow-btn"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <Save size={16} /> Save Security Node
                </button>
              </div>
            </form>

            <button 
              onClick={() => setIsProductModalOpen(false)}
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

      {/* 6. ADMIN AUDIT BILL / INVOICE VIEW */}
      {selectedInvoice && (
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
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '600px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--accent-warning)',
            padding: '30px',
            position: 'relative'
          }}>
            <h4 style={{ fontFamily: 'var(--font-display)', color: 'var(--accent-warning)', letterSpacing: '1px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '10px', marginBottom: '15px' }}>
              ADMIN AUDIT: {selectedInvoice.invoiceNumber}
            </h4>

            <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
              <div><strong>Client Email:</strong> {selectedInvoice.userEmail}</div>
              <div><strong>Transaction Date:</strong> {new Date(selectedInvoice.orderDate).toLocaleString()}</div>
              <div><strong>Invoice Status:</strong> <span style={{ color: 'var(--accent-success)' }}>PAID & COMPLETED</span></div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginBottom: '15px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                  <th style={{ padding: '6px 0' }}>Item Name</th>
                  <th style={{ padding: '6px 0', textAlign: 'center' }}>Qty</th>
                  <th style={{ padding: '6px 0', textAlign: 'right' }}>Price</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '8px 0' }}>{item.name}</td>
                    <td style={{ padding: '8px 0', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '8px 0', textAlign: 'right' }}>₹{item.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'flex-end', fontWeight: 'bold', fontSize: '1rem', color: 'var(--primary)', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
              <span>Total Audit Value: ₹{selectedInvoice.totalAmount.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button onClick={() => setSelectedInvoice(null)} className="glow-btn" style={{ background: 'var(--accent-warning)', color: '#000' }}>
                Dismiss Audit
              </button>
            </div>

            <button 
              onClick={() => setSelectedInvoice(null)}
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

function RestockRow({ product, onRestock }) {
  const [amount, setAmount] = useState('10');
  const [submitting, setSubmitting] = useState(false);

  const handleAction = async () => {
    setSubmitting(true);
    await onRestock(amount);
    setSubmitting(false);
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid rgba(239, 68, 68, 0.15)',
      borderRadius: '6px',
      padding: '10px 14px',
      gap: '10px'
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ 
          fontWeight: 500, 
          fontSize: '0.85rem', 
          whiteSpace: 'nowrap', 
          overflow: 'hidden', 
          textOverflow: 'ellipsis' 
        }}>
          {product.name}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--accent-danger)', marginTop: '2px' }}>
          Current stock: <strong>{product.quantity}</strong> units
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input 
          type="number" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="1"
          style={{
            width: '60px',
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            color: '#fff',
            padding: '4px 6px',
            fontSize: '0.8rem',
            textAlign: 'center'
          }}
        />
        <button 
          onClick={handleAction}
          disabled={submitting}
          className="glow-btn"
          style={{
            padding: '4px 10px',
            fontSize: '0.75rem',
            background: 'var(--accent-success)',
            color: '#000',
            borderColor: 'var(--accent-success)',
            cursor: 'pointer'
          }}
        >
          {submitting ? '...' : '+ Add'}
        </button>
      </div>
    </div>
  );
}
