'use client';

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiPackage, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './products.module.css';

interface Product {
    _id: string;
    name: string;
    sku?: string;
    type: 'product' | 'service';
    category?: string;
    hsnCode?: string;
    sacCode?: string;
    unit: string;
    sellingPrice: number;
    gstRate: number;
    stock?: number;
    isActive: boolean;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

const GST_RATES = [0, 5, 12, 18, 28];
const UNITS = ['Nos', 'Pcs', 'Kg', 'Gm', 'Ltr', 'Mtr', 'Sqm', 'Box', 'Set', 'Hrs', 'Days'];

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, pages: 0 });
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/products?search=${search}&page=${pagination.page}&limit=${pagination.limit}`);
            const data = await res.json();

            if (res.ok) {
                setProducts(data.products);
                setPagination(data.pagination);
            } else {
                toast.error(data.error || 'Failed to fetch products');
            }
        } catch {
            toast.error('Failed to fetch products');
        } finally {
            setIsLoading(false);
        }
    }, [search, pagination.page, pagination.limit]);

    useEffect(() => {
        const debounce = setTimeout(fetchProducts, 300);
        return () => clearTimeout(debounce);
    }, [fetchProducts]);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Product deleted');
                fetchProducts();
            }
        } catch {
            toast.error('Failed to delete');
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Products & Services</h1>
                    <p className={styles.subtitle}>Manage your product catalog</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                    <FiPlus /> Add Product
                </button>
            </div>

            <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search by name, SKU, or HSN..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>
            </div>

            {showAddForm && (
                <ProductForm
                    onClose={() => setShowAddForm(false)}
                    onSuccess={() => {
                        setShowAddForm(false);
                        fetchProducts();
                    }}
                />
            )}

            <div className={styles.tableCard}>
                {isLoading ? (
                    <div className={styles.loading}><div className="loader"></div></div>
                ) : products.length === 0 ? (
                    <div className={styles.empty}>
                        <FiPackage size={48} />
                        <p>No products found</p>
                        <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                            <FiPlus /> Add your first product
                        </button>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product/Service</th>
                                    <th>SKU</th>
                                    <th>HSN/SAC</th>
                                    <th>Price</th>
                                    <th>GST</th>
                                    <th>Unit</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product._id}>
                                        <td>
                                            <div className={styles.productName}>
                                                <span className={`${styles.typeIcon} ${product.type === 'service' ? styles.service : ''}`}>
                                                    {product.type === 'product' ? '📦' : '🛠️'}
                                                </span>
                                                <div>
                                                    <span className={styles.name}>{product.name}</span>
                                                    {product.category && <span className={styles.category}>{product.category}</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{product.sku || '-'}</td>
                                        <td>{product.hsnCode || product.sacCode || '-'}</td>
                                        <td className={styles.price}>{formatCurrency(product.sellingPrice)}</td>
                                        <td><span className="badge badge-primary">{product.gstRate}%</span></td>
                                        <td>{product.unit}</td>
                                        <td>
                                            <div className={styles.actions}>
                                                <button className="btn btn-ghost btn-icon btn-sm"><FiEdit2 /></button>
                                                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleDelete(product._id)}><FiTrash2 /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination.pages > 1 && (
                    <div className={styles.pagination}>
                        <button className="btn btn-ghost btn-sm" disabled={pagination.page === 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>
                            <FiChevronLeft /> Prev
                        </button>
                        <span>Page {pagination.page} of {pagination.pages}</span>
                        <button className="btn btn-ghost btn-sm" disabled={pagination.page === pagination.pages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>
                            Next <FiChevronRight />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

function ProductForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        type: 'product' as 'product' | 'service',
        category: '',
        hsnCode: '',
        sacCode: '',
        unit: 'Nos',
        sellingPrice: 0,
        purchasePrice: 0,
        gstRate: 18,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast.success('Product created');
                onSuccess();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to create');
            }
        } catch {
            toast.error('Failed to create');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.formCard}>
            <div className={styles.formHeader}>
                <h2>Add Product/Service</h2>
                <button className="btn btn-ghost btn-icon" onClick={onClose}>×</button>
            </div>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGrid}>
                    <div className="form-group">
                        <label className="form-label">Type</label>
                        <select className="form-input" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as 'product' | 'service' })}>
                            <option value="product">Product</option>
                            <option value="service">Service</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Name *</label>
                        <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">SKU</label>
                        <input type="text" className="form-input" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">{formData.type === 'product' ? 'HSN Code' : 'SAC Code'}</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.type === 'product' ? formData.hsnCode : formData.sacCode}
                            onChange={(e) => setFormData({ ...formData, [formData.type === 'product' ? 'hsnCode' : 'sacCode']: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Selling Price *</label>
                        <input type="number" className="form-input" value={formData.sellingPrice} onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })} required min="0" step="0.01" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">GST Rate</label>
                        <select className="form-input" value={formData.gstRate} onChange={(e) => setFormData({ ...formData, gstRate: parseInt(e.target.value) })}>
                            {GST_RATES.map(rate => <option key={rate} value={rate}>{rate}%</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Unit</label>
                        <select className="form-input" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })}>
                            {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Category</label>
                        <input type="text" className="form-input" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                    </div>
                </div>
                <div className={styles.formActions}>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>{isLoading ? 'Creating...' : 'Create Product'}</button>
                </div>
            </form>
        </div>
    );
}
