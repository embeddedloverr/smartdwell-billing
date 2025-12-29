'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiPhone, FiMail, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './customers.module.css';

interface Customer {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    gstNumber?: string;
    type: 'B2B' | 'B2C';
    billingAddress?: {
        city?: string;
        state?: string;
    };
    isActive: boolean;
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, pages: 0 });
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);

    const fetchCustomers = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/customers?search=${search}&page=${pagination.page}&limit=${pagination.limit}`);
            const data = await res.json();

            if (res.ok) {
                setCustomers(data.customers);
                setPagination(data.pagination);
            } else {
                toast.error(data.error || 'Failed to fetch customers');
            }
        } catch {
            toast.error('Failed to fetch customers');
        } finally {
            setIsLoading(false);
        }
    }, [search, pagination.page, pagination.limit]);

    useEffect(() => {
        const debounce = setTimeout(fetchCustomers, 300);
        return () => clearTimeout(debounce);
    }, [fetchCustomers]);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this customer?')) return;

        try {
            const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
            const data = await res.json();

            if (res.ok) {
                toast.success('Customer deleted successfully');
                fetchCustomers();
            } else {
                toast.error(data.error || 'Failed to delete customer');
            }
        } catch {
            toast.error('Failed to delete customer');
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Customers</h1>
                    <p className={styles.subtitle}>Manage your customer database</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                    <FiPlus />
                    Add Customer
                </button>
            </div>

            {/* Search & Filters */}
            <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search by name, email, phone, or GST..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>
            </div>

            {/* Add Customer Form */}
            {showAddForm && (
                <CustomerForm
                    onClose={() => setShowAddForm(false)}
                    onSuccess={() => {
                        setShowAddForm(false);
                        fetchCustomers();
                    }}
                />
            )}

            {/* Customers Table */}
            <div className={styles.tableCard}>
                {isLoading ? (
                    <div className={styles.loading}>
                        <div className="loader"></div>
                    </div>
                ) : customers.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No customers found</p>
                        <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                            <FiPlus /> Add your first customer
                        </button>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Contact</th>
                                    <th>GST Number</th>
                                    <th>Type</th>
                                    <th>Location</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map((customer) => (
                                    <tr key={customer._id}>
                                        <td>
                                            <div className={styles.customerName}>
                                                <span className={styles.avatar}>{customer.name.charAt(0)}</span>
                                                <span>{customer.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.contact}>
                                                {customer.email && (
                                                    <span className={styles.contactItem}>
                                                        <FiMail /> {customer.email}
                                                    </span>
                                                )}
                                                {customer.phone && (
                                                    <span className={styles.contactItem}>
                                                        <FiPhone /> {customer.phone}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            {customer.gstNumber || <span className="text-muted">-</span>}
                                        </td>
                                        <td>
                                            <span className={`badge ${customer.type === 'B2B' ? 'badge-primary' : 'badge-info'}`}>
                                                {customer.type}
                                            </span>
                                        </td>
                                        <td>
                                            {customer.billingAddress?.city && customer.billingAddress?.state
                                                ? `${customer.billingAddress.city}, ${customer.billingAddress.state}`
                                                : <span className="text-muted">-</span>}
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <Link href={`/dashboard/customers/${customer._id}`} className="btn btn-ghost btn-icon btn-sm">
                                                    <FiEdit2 />
                                                </Link>
                                                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleDelete(customer._id)}>
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className={styles.pagination}>
                        <button
                            className="btn btn-ghost btn-sm"
                            disabled={pagination.page === 1}
                            onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                        >
                            <FiChevronLeft /> Prev
                        </button>
                        <span className={styles.pageInfo}>
                            Page {pagination.page} of {pagination.pages}
                        </span>
                        <button
                            className="btn btn-ghost btn-sm"
                            disabled={pagination.page === pagination.pages}
                            onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                        >
                            Next <FiChevronRight />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// Customer Form Component
function CustomerForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        gstNumber: '',
        pan: '',
        billingAddress: {
            line1: '',
            line2: '',
            city: '',
            state: '',
            stateCode: '',
            pincode: '',
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch('/api/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Customer created successfully');
                onSuccess();
            } else {
                toast.error(data.error || 'Failed to create customer');
            }
        } catch {
            toast.error('Failed to create customer');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.formCard}>
            <div className={styles.formHeader}>
                <h2>Add New Customer</h2>
                <button className="btn btn-ghost btn-icon" onClick={onClose}>×</button>
            </div>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGrid}>
                    <div className="form-group">
                        <label className="form-label">Customer Name *</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Phone</label>
                        <input
                            type="tel"
                            className="form-input"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">GST Number</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.gstNumber}
                            onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                            placeholder="22AAAAA0000A1Z5"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">City</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.billingAddress.city}
                            onChange={(e) => setFormData({
                                ...formData,
                                billingAddress: { ...formData.billingAddress, city: e.target.value }
                            })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">State</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.billingAddress.state}
                            onChange={(e) => setFormData({
                                ...formData,
                                billingAddress: { ...formData.billingAddress, state: e.target.value }
                            })}
                        />
                    </div>
                </div>
                <div className={styles.formActions}>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                        {isLoading ? 'Creating...' : 'Create Customer'}
                    </button>
                </div>
            </form>
        </div>
    );
}
