'use client';

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './payments.module.css';

interface Payment {
    _id: string;
    paymentNumber: string;
    customer?: { name: string };
    invoice?: { invoiceNumber: string };
    amount: number;
    paymentDate: string;
    paymentMode: string;
    reference?: string;
}

interface Invoice {
    _id: string;
    invoiceNumber: string;
    customerName: string;
    balanceDue: number;
    customer: string;
}

const PAYMENT_MODES = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'upi', label: 'UPI' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'cheque', label: 'Cheque' },
];

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [pendingInvoices, setPendingInvoices] = useState<Invoice[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const fetchPayments = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/payments?page=${page}&limit=10`);
            const data = await res.json();
            if (res.ok) {
                setPayments(data.payments);
                setTotalPages(data.pagination.pages);
            }
        } catch {
            toast.error('Failed to fetch payments');
        } finally {
            setIsLoading(false);
        }
    }, [page]);

    const fetchPendingInvoices = async () => {
        try {
            const res = await fetch('/api/invoices?status=pending&limit=50');
            const data = await res.json();
            if (res.ok) {
                setPendingInvoices(data.invoices.filter((i: Invoice) => i.balanceDue > 0));
            }
        } catch {
            console.error('Failed to fetch invoices');
        }
    };

    useEffect(() => {
        fetchPayments();
        fetchPendingInvoices();
    }, [fetchPayments]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Payments</h1>
                    <p className={styles.subtitle}>Track payment receipts</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                    <FiPlus /> Record Payment
                </button>
            </div>

            {showAddForm && (
                <PaymentForm
                    invoices={pendingInvoices}
                    onClose={() => setShowAddForm(false)}
                    onSuccess={() => {
                        setShowAddForm(false);
                        fetchPayments();
                        fetchPendingInvoices();
                    }}
                />
            )}

            <div className={styles.tableCard}>
                {isLoading ? (
                    <div className={styles.loading}><div className="loader"></div></div>
                ) : payments.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No payments recorded yet</p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Payment #</th>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Invoice</th>
                                    <th>Mode</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment._id}>
                                        <td className={styles.paymentNum}>{payment.paymentNumber}</td>
                                        <td>{formatDate(payment.paymentDate)}</td>
                                        <td>{payment.customer?.name || '-'}</td>
                                        <td>{payment.invoice?.invoiceNumber || '-'}</td>
                                        <td><span className="badge badge-info">{payment.paymentMode}</span></td>
                                        <td className={styles.amount}>{formatCurrency(payment.amount)}</td>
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

function PaymentForm({ invoices, onClose, onSuccess }: { invoices: Invoice[]; onClose: () => void; onSuccess: () => void }) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        invoice: '',
        customer: '',
        amount: 0,
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMode: 'bank_transfer',
        reference: '',
        notes: '',
    });

    const selectedInvoice = invoices.find(i => i._id === formData.invoice);

    const handleInvoiceChange = (invoiceId: string) => {
        const invoice = invoices.find(i => i._id === invoiceId);
        setFormData({
            ...formData,
            invoice: invoiceId,
            customer: invoice?.customer || '',
            amount: invoice?.balanceDue || 0,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast.success('Payment recorded');
                onSuccess();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to record payment');
            }
        } catch {
            toast.error('Failed to record payment');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.formCard}>
            <div className={styles.formHeader}>
                <h2>Record Payment</h2>
                <button className="btn btn-ghost btn-icon" onClick={onClose}>×</button>
            </div>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGrid}>
                    <div className="form-group">
                        <label className="form-label">Invoice</label>
                        <select className="form-input" value={formData.invoice} onChange={(e) => handleInvoiceChange(e.target.value)}>
                            <option value="">Select Invoice</option>
                            {invoices.map(inv => (
                                <option key={inv._id} value={inv._id}>
                                    {inv.invoiceNumber} - {inv.customerName} (Due: ₹{inv.balanceDue.toLocaleString()})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Amount *</label>
                        <input
                            type="number"
                            className="form-input"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                            max={selectedInvoice?.balanceDue}
                            required
                            min="0.01"
                            step="0.01"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Payment Date</label>
                        <input type="date" className="form-input" value={formData.paymentDate} onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Payment Mode</label>
                        <select className="form-input" value={formData.paymentMode} onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}>
                            {PAYMENT_MODES.map(mode => <option key={mode.value} value={mode.value}>{mode.label}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Reference / Transaction ID</label>
                        <input type="text" className="form-input" value={formData.reference} onChange={(e) => setFormData({ ...formData, reference: e.target.value })} placeholder="UPI ID, Cheque No, etc." />
                    </div>
                </div>
                <div className={styles.formActions}>
                    <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>{isLoading ? 'Recording...' : 'Record Payment'}</button>
                </div>
            </form>
        </div>
    );
}
