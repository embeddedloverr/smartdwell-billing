'use client';

import { useState, useEffect } from 'react';
import { FiDownload, FiCalendar, FiTrendingUp, FiDollarSign, FiFileText, FiUsers } from 'react-icons/fi';
import styles from './reports.module.css';

interface SalesData {
    totalInvoices: number;
    totalRevenue: number;
    totalTax: number;
    paidAmount: number;
    pendingAmount: number;
    customerCount: number;
}

export default function ReportsPage() {
    const [dateRange, setDateRange] = useState({
        from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0],
    });
    const [salesData, setSalesData] = useState<SalesData>({
        totalInvoices: 0,
        totalRevenue: 0,
        totalTax: 0,
        paidAmount: 0,
        pendingAmount: 0,
        customerCount: 0,
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulated data - replace with actual API
        setTimeout(() => {
            setSalesData({
                totalInvoices: 24,
                totalRevenue: 285000,
                totalTax: 45630,
                paidAmount: 240000,
                pendingAmount: 45000,
                customerCount: 12,
            });
            setIsLoading(false);
        }, 500);
    }, [dateRange]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Reports</h1>
                    <p className={styles.subtitle}>Business analytics and insights</p>
                </div>
                <button className="btn btn-secondary">
                    <FiDownload /> Export
                </button>
            </div>

            {/* Date Filter */}
            <div className={styles.filters}>
                <div className={styles.dateRange}>
                    <FiCalendar />
                    <input type="date" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} />
                    <span>to</span>
                    <input type="date" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} />
                </div>
            </div>

            {/* Quick Stats */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}><FiFileText /></div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Total Invoices</span>
                        <span className={styles.statValue}>{salesData.totalInvoices}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}><FiTrendingUp /></div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Total Revenue</span>
                        <span className={styles.statValue}>{formatCurrency(salesData.totalRevenue)}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}><FiDollarSign /></div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>GST Collected</span>
                        <span className={styles.statValue}>{formatCurrency(salesData.totalTax)}</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #14b8a6, #0d9488)' }}><FiUsers /></div>
                    <div className={styles.statContent}>
                        <span className={styles.statLabel}>Customers</span>
                        <span className={styles.statValue}>{salesData.customerCount}</span>
                    </div>
                </div>
            </div>

            {/* Report Sections */}
            <div className={styles.reportGrid}>
                {/* Summary */}
                <div className={styles.reportCard}>
                    <h2>Sales Summary</h2>
                    <div className={styles.summaryTable}>
                        <div className={styles.summaryRow}>
                            <span>Gross Sales</span>
                            <span>{formatCurrency(salesData.totalRevenue - salesData.totalTax)}</span>
                        </div>
                        <div className={styles.summaryRow}>
                            <span>CGST</span>
                            <span>{formatCurrency(salesData.totalTax / 2)}</span>
                        </div>
                        <div className={styles.summaryRow}>
                            <span>SGST</span>
                            <span>{formatCurrency(salesData.totalTax / 2)}</span>
                        </div>
                        <div className={`${styles.summaryRow} ${styles.total}`}>
                            <span>Total Revenue</span>
                            <span>{formatCurrency(salesData.totalRevenue)}</span>
                        </div>
                    </div>
                </div>

                {/* Collection Status */}
                <div className={styles.reportCard}>
                    <h2>Collection Status</h2>
                    <div className={styles.collectionChart}>
                        <div className={styles.collectionBar}>
                            <div
                                className={styles.paidBar}
                                style={{ width: `${(salesData.paidAmount / salesData.totalRevenue) * 100}%` }}
                            ></div>
                        </div>
                        <div className={styles.collectionLegend}>
                            <div className={styles.legendItem}>
                                <span className={styles.legendDot} style={{ background: 'var(--success-500)' }}></span>
                                <span>Collected: {formatCurrency(salesData.paidAmount)}</span>
                            </div>
                            <div className={styles.legendItem}>
                                <span className={styles.legendDot} style={{ background: 'var(--warning-500)' }}></span>
                                <span>Pending: {formatCurrency(salesData.pendingAmount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* GST Summary */}
                <div className={styles.reportCard}>
                    <h2>GST Summary (GSTR-1 Ready)</h2>
                    <div className={styles.gstTable}>
                        <div className={styles.gstRow}>
                            <span>B2B Supplies</span>
                            <span>12 invoices</span>
                            <span>{formatCurrency(salesData.totalRevenue * 0.7)}</span>
                        </div>
                        <div className={styles.gstRow}>
                            <span>B2C Supplies</span>
                            <span>12 invoices</span>
                            <span>{formatCurrency(salesData.totalRevenue * 0.3)}</span>
                        </div>
                        <div className={`${styles.gstRow} ${styles.total}`}>
                            <span>Total Tax Liability</span>
                            <span></span>
                            <span>{formatCurrency(salesData.totalTax)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
