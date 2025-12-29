'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiArrowLeft, FiSave } from 'react-icons/fi';
import { calculateLineItem, isInterState, GST_RATES, STATE_CODES, formatCurrency, numberToWords } from '@/lib/gst';
import styles from './new.module.css';

interface Customer {
    _id: string;
    name: string;
    email?: string;
    gstNumber?: string;
    billingAddress?: { stateCode?: string; city?: string; state?: string };
}

interface Product {
    _id: string;
    name: string;
    sellingPrice: number;
    gstRate: number;
    hsnCode?: string;
    unit: string;
}

interface LineItem {
    id: string;
    productId: string;
    name: string;
    description: string;
    hsnSac: string;
    quantity: number;
    unit: string;
    rate: number;
    gstRate: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
}

export default function NewInvoicePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    // Form state
    const [customerId, setCustomerId] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() + 30);
        return date.toISOString().split('T')[0];
    });
    const [placeOfSupplyCode, setPlaceOfSupplyCode] = useState('');
    const [notes, setNotes] = useState('');
    const [terms, setTerms] = useState('');
    const [items, setItems] = useState<LineItem[]>([]);

    // Organization state code (hardcoded for now - should come from settings)
    const orgStateCode = '27'; // Maharashtra

    useEffect(() => {
        fetchCustomers();
        fetchProducts();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await fetch('/api/customers?limit=100');
            const data = await res.json();
            if (res.ok) setCustomers(data.customers);
        } catch {
            console.error('Failed to fetch customers');
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products?limit=100');
            const data = await res.json();
            if (res.ok) setProducts(data.products);
        } catch {
            console.error('Failed to fetch products');
        }
    };

    const handleCustomerChange = (id: string) => {
        setCustomerId(id);
        const customer = customers.find(c => c._id === id);
        setSelectedCustomer(customer || null);
        if (customer?.billingAddress?.stateCode) {
            setPlaceOfSupplyCode(customer.billingAddress.stateCode);
        }
        // Recalculate items with new state
        if (customer) {
            recalculateItems(items, customer.billingAddress?.stateCode || placeOfSupplyCode);
        }
    };

    const recalculateItems = useCallback((currentItems: LineItem[], buyerStateCode: string) => {
        const newItems = currentItems.map(item => {
            const calc = calculateLineItem(
                { quantity: item.quantity, rate: item.rate, gstRate: item.gstRate as 0 | 5 | 12 | 18 | 28 },
                orgStateCode,
                buyerStateCode
            );
            return {
                ...item,
                taxableAmount: calc.taxableAmount,
                cgst: calc.cgst,
                sgst: calc.sgst,
                igst: calc.igst,
                total: calc.total,
            };
        });
        setItems(newItems);
    }, [orgStateCode]);

    const addItem = () => {
        const newItem: LineItem = {
            id: Date.now().toString(),
            productId: '',
            name: '',
            description: '',
            hsnSac: '',
            quantity: 1,
            unit: 'Nos',
            rate: 0,
            gstRate: 18,
            taxableAmount: 0,
            cgst: 0,
            sgst: 0,
            igst: 0,
            total: 0,
        };
        setItems([...items, newItem]);
    };

    const updateItem = (id: string, field: string, value: unknown) => {
        const newItems = items.map(item => {
            if (item.id !== id) return item;

            let updated = { ...item, [field]: value };

            // If product selected, fill details
            if (field === 'productId') {
                const product = products.find(p => p._id === value);
                if (product) {
                    updated = {
                        ...updated,
                        name: product.name,
                        rate: product.sellingPrice,
                        gstRate: product.gstRate,
                        hsnSac: product.hsnCode || '',
                        unit: product.unit,
                    };
                }
            }

            // Recalculate
            const calc = calculateLineItem(
                { quantity: updated.quantity, rate: updated.rate, gstRate: updated.gstRate as 0 | 5 | 12 | 18 | 28 },
                orgStateCode,
                placeOfSupplyCode || orgStateCode
            );

            return {
                ...updated,
                taxableAmount: calc.taxableAmount,
                cgst: calc.cgst,
                sgst: calc.sgst,
                igst: calc.igst,
                total: calc.total,
            };
        });

        setItems(newItems);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(item => item.id !== id));
    };

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.taxableAmount, 0);
    const totalCgst = items.reduce((sum, item) => sum + item.cgst, 0);
    const totalSgst = items.reduce((sum, item) => sum + item.sgst, 0);
    const totalIgst = items.reduce((sum, item) => sum + item.igst, 0);
    const totalTax = totalCgst + totalSgst + totalIgst;
    const grandTotal = subtotal + totalTax;
    const isInterStateTransaction = isInterState(orgStateCode, placeOfSupplyCode || orgStateCode);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!customerId) {
            toast.error('Please select a customer');
            return;
        }

        if (items.length === 0) {
            toast.error('Please add at least one item');
            return;
        }

        setIsLoading(true);

        try {
            const invoiceData = {
                customer: customerId,
                customerName: selectedCustomer?.name,
                customerGST: selectedCustomer?.gstNumber,
                customerAddress: selectedCustomer?.billingAddress
                    ? `${selectedCustomer.billingAddress.city || ''}, ${selectedCustomer.billingAddress.state || ''}`
                    : '',
                customerStateCode: selectedCustomer?.billingAddress?.stateCode,
                invoiceDate: new Date(invoiceDate),
                dueDate: new Date(dueDate),
                placeOfSupply: STATE_CODES[placeOfSupplyCode] || '',
                placeOfSupplyCode,
                items: items.map(item => ({
                    product: item.productId || undefined,
                    name: item.name,
                    description: item.description,
                    hsnSac: item.hsnSac,
                    quantity: item.quantity,
                    unit: item.unit,
                    rate: item.rate,
                    taxableAmount: item.taxableAmount,
                    gstRate: item.gstRate,
                    cgst: item.cgst,
                    sgst: item.sgst,
                    igst: item.igst,
                    cess: 0,
                    total: item.total,
                })),
                subtotal,
                totalDiscount: 0,
                totalTaxableAmount: subtotal,
                totalCgst,
                totalSgst,
                totalIgst,
                totalCess: 0,
                totalTax,
                roundOff: 0,
                grandTotal,
                notes,
                terms,
            };

            const res = await fetch('/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(invoiceData),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Invoice created successfully!');
                router.push('/dashboard/invoices');
            } else {
                toast.error(data.error || 'Failed to create invoice');
            }
        } catch {
            toast.error('Failed to create invoice');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <button className="btn btn-ghost" onClick={() => router.back()}>
                    <FiArrowLeft />
                    Back
                </button>
                <h1 className={styles.title}>Create Invoice</h1>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Customer & Date Section */}
                <div className={styles.section}>
                    <div className={styles.sectionGrid}>
                        <div className="form-group">
                            <label className="form-label">Customer *</label>
                            <select
                                className="form-input"
                                value={customerId}
                                onChange={(e) => handleCustomerChange(e.target.value)}
                                required
                            >
                                <option value="">Select Customer</option>
                                {customers.map(customer => (
                                    <option key={customer._id} value={customer._id}>
                                        {customer.name} {customer.gstNumber ? `(${customer.gstNumber})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Invoice Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={invoiceDate}
                                onChange={(e) => setInvoiceDate(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Due Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Place of Supply</label>
                            <select
                                className="form-input"
                                value={placeOfSupplyCode}
                                onChange={(e) => {
                                    setPlaceOfSupplyCode(e.target.value);
                                    recalculateItems(items, e.target.value);
                                }}
                            >
                                <option value="">Select State</option>
                                {Object.entries(STATE_CODES).map(([code, name]) => (
                                    <option key={code} value={code}>{code} - {name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {isInterStateTransaction && placeOfSupplyCode && (
                        <div className={styles.interStateNote}>
                            ⚡ Interstate transaction - IGST will be applied
                        </div>
                    )}
                </div>

                {/* Items Section */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h2>Line Items</h2>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                            <FiPlus /> Add Item
                        </button>
                    </div>

                    <div className={styles.itemsTable}>
                        <div className={styles.itemsHeader}>
                            <span>Product/Service</span>
                            <span>HSN/SAC</span>
                            <span>Qty</span>
                            <span>Rate</span>
                            <span>GST %</span>
                            <span>Tax</span>
                            <span>Total</span>
                            <span></span>
                        </div>

                        {items.length === 0 ? (
                            <div className={styles.emptyItems}>
                                <p>No items added yet</p>
                                <button type="button" className="btn btn-primary btn-sm" onClick={addItem}>
                                    <FiPlus /> Add First Item
                                </button>
                            </div>
                        ) : (
                            items.map((item) => (
                                <div key={item.id} className={styles.itemRow}>
                                    <div className={styles.itemField}>
                                        <select
                                            value={item.productId}
                                            onChange={(e) => updateItem(item.id, 'productId', e.target.value)}
                                            className={styles.itemSelect}
                                        >
                                            <option value="">Select or type</option>
                                            {products.map(p => (
                                                <option key={p._id} value={p._id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="text"
                                            placeholder="Description"
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                            className={styles.itemInput}
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={item.hsnSac}
                                        onChange={(e) => updateItem(item.id, 'hsnSac', e.target.value)}
                                        className={styles.itemInputSm}
                                        placeholder="HSN"
                                    />
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                        className={styles.itemInputSm}
                                        min="0"
                                        step="1"
                                    />
                                    <input
                                        type="number"
                                        value={item.rate}
                                        onChange={(e) => updateItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                                        className={styles.itemInputSm}
                                        min="0"
                                        step="0.01"
                                    />
                                    <select
                                        value={item.gstRate}
                                        onChange={(e) => updateItem(item.id, 'gstRate', parseInt(e.target.value))}
                                        className={styles.itemInputSm}
                                    >
                                        {GST_RATES.map(rate => (
                                            <option key={rate} value={rate}>{rate}%</option>
                                        ))}
                                    </select>
                                    <span className={styles.itemValue}>
                                        {formatCurrency(isInterStateTransaction ? item.igst : item.cgst + item.sgst)}
                                    </span>
                                    <span className={styles.itemValue}>
                                        {formatCurrency(item.total)}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn btn-ghost btn-icon btn-sm"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Summary Section */}
                <div className={styles.summarySection}>
                    <div className={styles.notesArea}>
                        <div className="form-group">
                            <label className="form-label">Notes</label>
                            <textarea
                                className="form-input"
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Notes visible on invoice"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Terms & Conditions</label>
                            <textarea
                                className="form-input"
                                rows={3}
                                value={terms}
                                onChange={(e) => setTerms(e.target.value)}
                                placeholder="Terms and conditions"
                            />
                        </div>
                    </div>

                    <div className={styles.totals}>
                        <div className={styles.totalRow}>
                            <span>Subtotal</span>
                            <span>{formatCurrency(subtotal)}</span>
                        </div>
                        {!isInterStateTransaction ? (
                            <>
                                <div className={styles.totalRow}>
                                    <span>CGST</span>
                                    <span>{formatCurrency(totalCgst)}</span>
                                </div>
                                <div className={styles.totalRow}>
                                    <span>SGST</span>
                                    <span>{formatCurrency(totalSgst)}</span>
                                </div>
                            </>
                        ) : (
                            <div className={styles.totalRow}>
                                <span>IGST</span>
                                <span>{formatCurrency(totalIgst)}</span>
                            </div>
                        )}
                        <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                            <span>Grand Total</span>
                            <span>{formatCurrency(grandTotal)}</span>
                        </div>
                        <div className={styles.amountWords}>
                            {numberToWords(grandTotal)}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className={styles.actions}>
                    <button type="button" className="btn btn-secondary" onClick={() => router.back()}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                        <FiSave />
                        {isLoading ? 'Creating...' : 'Create Invoice'}
                    </button>
                </div>
            </form>
        </div>
    );
}
