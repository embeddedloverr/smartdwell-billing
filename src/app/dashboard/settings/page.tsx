'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FiSave, FiPlus, FiTrash2, FiBriefcase } from 'react-icons/fi';
import { STATE_CODES } from '@/lib/gst';
import styles from './settings.module.css';

interface BankDetail {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    accountHolder: string;
    branch?: string;
    isDefault?: boolean;
}

interface Organization {
    _id?: string;
    name: string;
    email: string;
    phone: string;
    address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        stateCode: string;
        pincode: string;
    };
    gstNumber?: string;
    pan?: string;
    bankDetails: BankDetail[];
    invoicePrefix: string;
    estimatePrefix: string;
    proformaPrefix: string;
    termsAndConditions?: string;
    invoiceNotes?: string;
    invoiceTemplate: 'classic' | 'modern' | 'colorful' | 'compact';
}

const TEMPLATES = [
    { id: 'classic', name: 'Classic', desc: 'Traditional formal layout' },
    { id: 'modern', name: 'Modern', desc: 'Clean minimal design' },
    { id: 'colorful', name: 'Colorful', desc: 'Vibrant with brand colors' },
    { id: 'compact', name: 'Compact', desc: 'Condensed for thermal print' },
];

export default function SettingsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isNew, setIsNew] = useState(false);
    const [activeTab, setActiveTab] = useState('business');

    const [formData, setFormData] = useState<Organization>({
        name: '',
        email: '',
        phone: '',
        address: { line1: '', city: '', state: '', stateCode: '', pincode: '' },
        gstNumber: '',
        pan: '',
        bankDetails: [],
        invoicePrefix: 'INV',
        estimatePrefix: 'EST',
        proformaPrefix: 'PI',
        termsAndConditions: '',
        invoiceNotes: '',
        invoiceTemplate: 'modern',
    });

    useEffect(() => {
        fetchOrganization();
    }, []);

    const fetchOrganization = async () => {
        try {
            const res = await fetch('/api/organization');
            const data = await res.json();

            if (data.organization) {
                setFormData(data.organization);
            } else {
                setIsNew(true);
            }
        } catch {
            toast.error('Failed to load settings');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const res = await fetch('/api/organization', {
                method: isNew ? 'POST' : 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast.success('Settings saved!');
                setIsNew(false);
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to save');
            }
        } catch {
            toast.error('Failed to save settings');
        } finally {
            setIsSaving(false);
        }
    };

    const addBankDetail = () => {
        setFormData({
            ...formData,
            bankDetails: [...formData.bankDetails, {
                bankName: '',
                accountNumber: '',
                ifscCode: '',
                accountHolder: '',
                isDefault: formData.bankDetails.length === 0,
            }],
        });
    };

    const updateBankDetail = (index: number, field: string, value: string | boolean) => {
        const updated = [...formData.bankDetails];
        updated[index] = { ...updated[index], [field]: value };
        setFormData({ ...formData, bankDetails: updated });
    };

    const removeBankDetail = (index: number) => {
        const updated = formData.bankDetails.filter((_, i) => i !== index);
        setFormData({ ...formData, bankDetails: updated });
    };

    if (isLoading) {
        return <div className={styles.loading}><div className="loader loader-lg"></div></div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Settings</h1>
                    <p className={styles.subtitle}>Manage your organization settings</p>
                </div>
            </div>

            {isNew && (
                <div className={styles.setupBanner}>
                    <FiBriefcase size={24} />
                    <div>
                        <strong>Welcome! Let&apos;s set up your organization</strong>
                        <p>Fill in your business details to start creating invoices</p>
                    </div>
                </div>
            )}

            <div className={styles.tabs}>
                <button className={`${styles.tab} ${activeTab === 'business' ? styles.active : ''}`} onClick={() => setActiveTab('business')}>Business Info</button>
                <button className={`${styles.tab} ${activeTab === 'bank' ? styles.active : ''}`} onClick={() => setActiveTab('bank')}>Bank Details</button>
                <button className={`${styles.tab} ${activeTab === 'invoice' ? styles.active : ''}`} onClick={() => setActiveTab('invoice')}>Invoice Settings</button>
                <button className={`${styles.tab} ${activeTab === 'templates' ? styles.active : ''}`} onClick={() => setActiveTab('templates')}>Templates</button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {activeTab === 'business' && (
                    <div className={styles.section}>
                        <h2>Business Information</h2>
                        <div className={styles.grid}>
                            <div className="form-group">
                                <label className="form-label">Business Name *</label>
                                <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email *</label>
                                <input type="email" className="form-input" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone *</label>
                                <input type="tel" className="form-input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">GST Number</label>
                                <input type="text" className="form-input" value={formData.gstNumber || ''} onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })} placeholder="22AAAAA0000A1Z5" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">PAN</label>
                                <input type="text" className="form-input" value={formData.pan || ''} onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })} placeholder="AAAAA0000A" />
                            </div>
                        </div>

                        <h3>Address</h3>
                        <div className={styles.grid}>
                            <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                <label className="form-label">Address Line 1 *</label>
                                <input type="text" className="form-input" value={formData.address.line1} onChange={(e) => setFormData({ ...formData, address: { ...formData.address, line1: e.target.value } })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">City *</label>
                                <input type="text" className="form-input" value={formData.address.city} onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">State *</label>
                                <select className="form-input" value={formData.address.stateCode} onChange={(e) => setFormData({ ...formData, address: { ...formData.address, stateCode: e.target.value, state: STATE_CODES[e.target.value] || '' } })} required>
                                    <option value="">Select State</option>
                                    {Object.entries(STATE_CODES).map(([code, name]) => (
                                        <option key={code} value={code}>{name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Pincode *</label>
                                <input type="text" className="form-input" value={formData.address.pincode} onChange={(e) => setFormData({ ...formData, address: { ...formData.address, pincode: e.target.value } })} required />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'bank' && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <h2>Bank Details</h2>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={addBankDetail}><FiPlus /> Add Bank</button>
                        </div>

                        {formData.bankDetails.length === 0 ? (
                            <div className={styles.empty}>
                                <p>No bank accounts added</p>
                                <button type="button" className="btn btn-primary" onClick={addBankDetail}><FiPlus /> Add Bank Account</button>
                            </div>
                        ) : (
                            formData.bankDetails.map((bank, index) => (
                                <div key={index} className={styles.bankCard}>
                                    <div className={styles.grid}>
                                        <div className="form-group">
                                            <label className="form-label">Bank Name</label>
                                            <input type="text" className="form-input" value={bank.bankName} onChange={(e) => updateBankDetail(index, 'bankName', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Account Number</label>
                                            <input type="text" className="form-input" value={bank.accountNumber} onChange={(e) => updateBankDetail(index, 'accountNumber', e.target.value)} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">IFSC Code</label>
                                            <input type="text" className="form-input" value={bank.ifscCode} onChange={(e) => updateBankDetail(index, 'ifscCode', e.target.value.toUpperCase())} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Account Holder</label>
                                            <input type="text" className="form-input" value={bank.accountHolder} onChange={(e) => updateBankDetail(index, 'accountHolder', e.target.value)} />
                                        </div>
                                    </div>
                                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeBankDetail(index)}><FiTrash2 /> Remove</button>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'invoice' && (
                    <div className={styles.section}>
                        <h2>Invoice Numbering</h2>
                        <div className={styles.grid}>
                            <div className="form-group">
                                <label className="form-label">Invoice Prefix</label>
                                <input type="text" className="form-input" value={formData.invoicePrefix} onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value.toUpperCase() })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Estimate Prefix</label>
                                <input type="text" className="form-input" value={formData.estimatePrefix} onChange={(e) => setFormData({ ...formData, estimatePrefix: e.target.value.toUpperCase() })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Proforma Prefix</label>
                                <input type="text" className="form-input" value={formData.proformaPrefix} onChange={(e) => setFormData({ ...formData, proformaPrefix: e.target.value.toUpperCase() })} />
                            </div>
                        </div>

                        <h2>Default Content</h2>
                        <div className="form-group">
                            <label className="form-label">Invoice Notes</label>
                            <textarea className="form-input" rows={3} value={formData.invoiceNotes || ''} onChange={(e) => setFormData({ ...formData, invoiceNotes: e.target.value })} placeholder="Notes that appear on every invoice" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Terms & Conditions</label>
                            <textarea className="form-input" rows={4} value={formData.termsAndConditions || ''} onChange={(e) => setFormData({ ...formData, termsAndConditions: e.target.value })} placeholder="Default terms and conditions" />
                        </div>
                    </div>
                )}

                {activeTab === 'templates' && (
                    <div className={styles.section}>
                        <h2>Invoice Template</h2>
                        <p className={styles.hint}>Choose a template for your invoices</p>
                        <div className={styles.templateGrid}>
                            {TEMPLATES.map((template) => (
                                <div
                                    key={template.id}
                                    className={`${styles.templateCard} ${formData.invoiceTemplate === template.id ? styles.selected : ''}`}
                                    onClick={() => setFormData({ ...formData, invoiceTemplate: template.id as typeof formData.invoiceTemplate })}
                                >
                                    <div className={styles.templatePreview}>{template.id.charAt(0).toUpperCase()}</div>
                                    <div className={styles.templateInfo}>
                                        <strong>{template.name}</strong>
                                        <span>{template.desc}</span>
                                    </div>
                                    {formData.invoiceTemplate === template.id && <span className={styles.checkmark}>✓</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={isSaving}>
                        <FiSave />
                        {isSaving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
}
