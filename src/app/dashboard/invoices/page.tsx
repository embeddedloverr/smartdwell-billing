'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEye, FiDownload, FiMail, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './invoices.module.css';

interface Invoice {
    _id: string;
    invoiceNumber: string;
    customerName: string;
    invoiceDate: string;
    dueDate: string;
    grandTotal: number;
    paidAmount: number;
    balanceDue: number;
    status: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, pages: 0 });
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchInvoices = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams({
                search,
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });
            if (status) params.append('status', status);

            const res = await fetch(`/api/invoices?${params}`);
            const data = await res.json();

            if (res.ok) {
                setInvoices(data.invoices);
                setPagination(data.pagination);
            } else {
                toast.error(data.error || 'Failed to fetch invoices');
            }
        } catch {
            toast.error('Failed to fetch invoices');
        } finally {
            setIsLoading(false);
        }
    }, [search, status, pagination.page, pagination.limit]);

    useEffect(() => {
        const debounce = setTimeout(fetchInvoices, 300);
        return () => clearTimeout(debounce);
    }, [fetchInvoices]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, string> = {
            paid: 'badge-success',
            partially_paid: 'badge-info',
            pending: 'badge-warning',
            overdue: 'badge-error',
            draft: 'badge-info',
            sent: 'badge-primary',
            cancelled: 'badge-error',
        };
        return `badge ${statusMap[status] || 'badge-info'}`;
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Invoices</h1>
                    <p className={styles.subtitle}>Manage your tax invoices</p>
                </div>
                <Link href="/dashboard/invoices/new" className="btn btn-primary">
                    <FiPlus />
                    New Invoice
                </Link>
            </div>

            {/* Toolbar */}
            <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search invoices..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={styles.select}
                >
                    <option value="">All Status</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {/* Invoices Table */}
            <div className={styles.tableCard}>
                {isLoading ? (
                    <div className={styles.loading}>
                        <div className="loader"></div>
                    </div>
                ) : invoices.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No invoices found</p>
                        <Link href="/dashboard/invoices/new" className="btn btn-primary">
                            <FiPlus /> Create your first invoice
                        </Link>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Due Date</th>
                                    <th>Amount</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((invoice) => (
                                    <tr key={invoice._id}>
                                        <td className={styles.invoiceNum}>{invoice.invoiceNumber}</td>
                                        <td>{invoice.customerName}</td>
                                        <td>{formatDate(invoice.invoiceDate)}</td>
                                        <td>{formatDate(invoice.dueDate)}</td>
                                        <td className={styles.amount}>{formatCurrency(invoice.grandTotal)}</td>
                                        <td className={styles.amount}>{formatCurrency(invoice.balanceDue)}</td>
                                        <td>
                                            <span className={getStatusBadge(invoice.status)}>
                                                {invoice.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <Link href={`/dashboard/invoices/${invoice._id}`} className="btn btn-ghost btn-icon btn-sm" title="View">
                                                    <FiEye />
                                                </Link>
                                                <button className="btn btn-ghost btn-icon btn-sm" title="Download PDF">
                                                    <FiDownload />
                                                </button>
                                                <button className="btn btn-ghost btn-icon btn-sm" title="Send Email">
                                                    <FiMail />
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
