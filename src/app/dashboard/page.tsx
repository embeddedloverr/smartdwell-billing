'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { FiFileText, FiUsers, FiDollarSign, FiTrendingUp, FiArrowUp, FiArrowDown, FiPlus } from 'react-icons/fi';
import Link from 'next/link';
import styles from './dashboard.module.css';

interface DashboardStats {
    totalInvoices: number;
    paidInvoices: number;
    pendingAmount: number;
    totalRevenue: number;
    totalCustomers: number;
    recentInvoices: Array<{
        id: string;
        invoiceNumber: string;
        customerName: string;
        amount: number;
        status: string;
        date: string;
    }>;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats>({
        totalInvoices: 0,
        paidInvoices: 0,
        pendingAmount: 0,
        totalRevenue: 0,
        totalCustomers: 0,
        recentInvoices: [],
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulated data - will be replaced with actual API call
        setTimeout(() => {
            setStats({
                totalInvoices: 24,
                paidInvoices: 18,
                pendingAmount: 45000,
                totalRevenue: 285000,
                totalCustomers: 12,
                recentInvoices: [
                    { id: '1', invoiceNumber: 'INV-2412-0001', customerName: 'ABC Corporation', amount: 25000, status: 'paid', date: '2024-12-28' },
                    { id: '2', invoiceNumber: 'INV-2412-0002', customerName: 'XYZ Industries', amount: 18500, status: 'pending', date: '2024-12-27' },
                    { id: '3', invoiceNumber: 'INV-2412-0003', customerName: 'Tech Solutions', amount: 32000, status: 'overdue', date: '2024-12-25' },
                    { id: '4', invoiceNumber: 'INV-2412-0004', customerName: 'Global Traders', amount: 12000, status: 'paid', date: '2024-12-24' },
                ],
            });
            setIsLoading(false);
        }, 500);
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, string> = {
            paid: 'badge-success',
            pending: 'badge-warning',
            overdue: 'badge-error',
            draft: 'badge-info',
        };
        return `badge ${statusMap[status] || 'badge-info'}`;
    };

    if (isLoading) {
        return (
            <div className={styles.loadingContainer}>
                <div className="loader loader-lg"></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
                    <p className={styles.subtitle}>Here's what's happening with your business today.</p>
                </div>
                <div className={styles.headerActions}>
                    <Link href="/dashboard/invoices/new" className="btn btn-primary">
                        <FiPlus />
                        New Invoice
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>
                        <FiFileText />
                    </div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Total Invoices</span>
                        <span className={styles.statValue}>{stats.totalInvoices}</span>
                        <span className={styles.statChange}>
                            <FiArrowUp className={styles.up} />
                            <span>+3 this month</span>
                        </span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
                        <FiDollarSign />
                    </div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Total Revenue</span>
                        <span className={styles.statValue}>{formatCurrency(stats.totalRevenue)}</span>
                        <span className={styles.statChange}>
                            <FiArrowUp className={styles.up} />
                            <span>+12% from last month</span>
                        </span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                        <FiTrendingUp />
                    </div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Pending Amount</span>
                        <span className={styles.statValue}>{formatCurrency(stats.pendingAmount)}</span>
                        <span className={styles.statChange}>
                            <FiArrowDown className={styles.down} />
                            <span>-5% from last month</span>
                        </span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #14b8a6, #0d9488)' }}>
                        <FiUsers />
                    </div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Total Customers</span>
                        <span className={styles.statValue}>{stats.totalCustomers}</span>
                        <span className={styles.statChange}>
                            <FiArrowUp className={styles.up} />
                            <span>+2 new customers</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Recent Invoices */}
            <div className={styles.contentGrid}>
                {/* Quick Actions */}
                <div className={styles.quickActions}>
                    <h2 className={styles.sectionTitle}>Quick Actions</h2>
                    <div className={styles.actionsList}>
                        <Link href="/dashboard/invoices/new" className={styles.actionItem}>
                            <div className={styles.actionIcon}>
                                <FiFileText />
                            </div>
                            <div className={styles.actionText}>
                                <span className={styles.actionTitle}>Create Invoice</span>
                                <span className={styles.actionDesc}>Generate a new tax invoice</span>
                            </div>
                        </Link>
                        <Link href="/dashboard/estimates/new" className={styles.actionItem}>
                            <div className={styles.actionIcon}>
                                <FiFileText />
                            </div>
                            <div className={styles.actionText}>
                                <span className={styles.actionTitle}>Create Estimate</span>
                                <span className={styles.actionDesc}>Send a quotation</span>
                            </div>
                        </Link>
                        <Link href="/dashboard/customers/new" className={styles.actionItem}>
                            <div className={styles.actionIcon}>
                                <FiUsers />
                            </div>
                            <div className={styles.actionText}>
                                <span className={styles.actionTitle}>Add Customer</span>
                                <span className={styles.actionDesc}>Register a new customer</span>
                            </div>
                        </Link>
                        <Link href="/dashboard/payments/new" className={styles.actionItem}>
                            <div className={styles.actionIcon}>
                                <FiDollarSign />
                            </div>
                            <div className={styles.actionText}>
                                <span className={styles.actionTitle}>Record Payment</span>
                                <span className={styles.actionDesc}>Log a payment received</span>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Recent Invoices */}
                <div className={styles.recentInvoices}>
                    <div className={styles.sectionHeader}>
                        <h2 className={styles.sectionTitle}>Recent Invoices</h2>
                        <Link href="/dashboard/invoices" className={styles.viewAll}>
                            View All
                        </Link>
                    </div>
                    <div className={styles.invoicesList}>
                        {stats.recentInvoices.map((invoice) => (
                            <div key={invoice.id} className={styles.invoiceItem}>
                                <div className={styles.invoiceInfo}>
                                    <span className={styles.invoiceNumber}>{invoice.invoiceNumber}</span>
                                    <span className={styles.invoiceCustomer}>{invoice.customerName}</span>
                                </div>
                                <div className={styles.invoiceMeta}>
                                    <span className={styles.invoiceAmount}>{formatCurrency(invoice.amount)}</span>
                                    <span className={getStatusBadge(invoice.status)}>{invoice.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
