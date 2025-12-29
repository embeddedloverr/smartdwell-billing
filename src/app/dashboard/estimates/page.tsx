'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiEye, FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './estimates.module.css';

interface Estimate {
    _id: string;
    estimateNumber: string;
    customerName: string;
    estimateDate: string;
    validUntil: string;
    grandTotal: number;
    status: string;
}

export default function EstimatesPage() {
    const [estimates, setEstimates] = useState<Estimate[]>([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const fetchEstimates = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/estimates?search=${search}&page=${page}&limit=10`);
            const data = await res.json();
            if (res.ok) {
                setEstimates(data.estimates);
                setTotalPages(data.pagination.pages);
            }
        } catch {
            toast.error('Failed to fetch estimates');
        } finally {
            setIsLoading(false);
        }
    }, [search, page]);

    useEffect(() => {
        const debounce = setTimeout(fetchEstimates, 300);
        return () => clearTimeout(debounce);
    }, [fetchEstimates]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getStatusBadge = (status: string) => {
        const map: Record<string, string> = {
            draft: 'badge-info',
            sent: 'badge-primary',
            accepted: 'badge-success',
            rejected: 'badge-error',
            expired: 'badge-warning',
            converted: 'badge-success',
        };
        return `badge ${map[status] || 'badge-info'}`;
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Estimates</h1>
                    <p className={styles.subtitle}>Manage quotations and proposals</p>
                </div>
                <Link href="/dashboard/estimates/new" className="btn btn-primary">
                    <FiPlus /> New Estimate
                </Link>
            </div>

            <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search estimates..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>
            </div>

            <div className={styles.tableCard}>
                {isLoading ? (
                    <div className={styles.loading}><div className="loader"></div></div>
                ) : estimates.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No estimates found</p>
                        <Link href="/dashboard/estimates/new" className="btn btn-primary">
                            <FiPlus /> Create Estimate
                        </Link>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Estimate #</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Valid Until</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estimates.map((est) => (
                                    <tr key={est._id}>
                                        <td className={styles.estNum}>{est.estimateNumber}</td>
                                        <td>{est.customerName}</td>
                                        <td>{formatDate(est.estimateDate)}</td>
                                        <td>{formatDate(est.validUntil)}</td>
                                        <td className={styles.amount}>{formatCurrency(est.grandTotal)}</td>
                                        <td><span className={getStatusBadge(est.status)}>{est.status}</span></td>
                                        <td>
                                            <div className={styles.actions}>
                                                <Link href={`/dashboard/estimates/${est._id}`} className="btn btn-ghost btn-icon btn-sm" title="View">
                                                    <FiEye />
                                                </Link>
                                                <button className="btn btn-ghost btn-icon btn-sm" title="Convert to Invoice">
                                                    <FiArrowRight />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {totalPages > 1 && (
                    <div className={styles.pagination}>
                        <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                            <FiChevronLeft /> Prev
                        </button>
                        <span>Page {page} of {totalPages}</span>
                        <button className="btn btn-ghost btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                            Next <FiChevronRight />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
