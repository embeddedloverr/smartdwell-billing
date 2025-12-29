'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
    FiHome,
    FiUsers,
    FiPackage,
    FiFileText,
    FiFile,
    FiDollarSign,
    FiPieChart,
    FiSettings,
    FiLogOut,
    FiMenu,
    FiX,
    FiChevronDown,
    FiChevronRight,
} from 'react-icons/fi';
import styles from './Sidebar.module.css';

interface NavItem {
    name: string;
    href: string;
    icon: React.ReactNode;
    children?: { name: string; href: string }[];
}

const navItems: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: <FiHome /> },
    { name: 'Customers', href: '/dashboard/customers', icon: <FiUsers /> },
    { name: 'Products', href: '/dashboard/products', icon: <FiPackage /> },
    {
        name: 'Sales',
        href: '/dashboard/invoices',
        icon: <FiFileText />,
        children: [
            { name: 'Invoices', href: '/dashboard/invoices' },
            { name: 'Estimates', href: '/dashboard/estimates' },
            { name: 'Proforma', href: '/dashboard/proforma' },
        ]
    },
    { name: 'Payments', href: '/dashboard/payments', icon: <FiDollarSign /> },
    { name: 'Reports', href: '/dashboard/reports', icon: <FiPieChart /> },
    { name: 'Settings', href: '/dashboard/settings', icon: <FiSettings /> },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    // Auto-expand active parent
    useEffect(() => {
        navItems.forEach(item => {
            if (item.children?.some(child => pathname.startsWith(child.href))) {
                if (!expandedItems.includes(item.name)) {
                    setExpandedItems(prev => [...prev, item.name]);
                }
            }
        });
    }, [pathname]);

    const toggleExpand = (name: string) => {
        setExpandedItems(prev =>
            prev.includes(name)
                ? prev.filter(n => n !== name)
                : [...prev, name]
        );
    };

    const isActive = (href: string) => {
        if (href === '/dashboard') {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };

    const handleLogout = async () => {
        await logout();
    };

    return (
        <>
            {/* Mobile Toggle */}
            <button
                className={styles.mobileToggle}
                onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
                {isMobileOpen ? <FiX /> : <FiMenu />}
            </button>

            {/* Overlay */}
            {isMobileOpen && (
                <div
                    className={styles.overlay}
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} ${isMobileOpen ? styles.mobileOpen : ''}`}
            >
                {/* Logo */}
                <div className={styles.logo}>
                    <div className={styles.logoIcon}>S</div>
                    {!isCollapsed && <span className={styles.logoText}>Smartdwell</span>}
                </div>

                {/* Navigation */}
                <nav className={styles.nav}>
                    {navItems.map((item) => (
                        <div key={item.name} className={styles.navItem}>
                            {item.children ? (
                                <>
                                    <button
                                        className={`${styles.navLink} ${item.children.some(c => isActive(c.href)) ? styles.active : ''
                                            }`}
                                        onClick={() => toggleExpand(item.name)}
                                    >
                                        <span className={styles.navIcon}>{item.icon}</span>
                                        {!isCollapsed && (
                                            <>
                                                <span className={styles.navLabel}>{item.name}</span>
                                                <span className={styles.navArrow}>
                                                    {expandedItems.includes(item.name) ? <FiChevronDown /> : <FiChevronRight />}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                    {!isCollapsed && expandedItems.includes(item.name) && (
                                        <div className={styles.navChildren}>
                                            {item.children.map((child) => (
                                                <Link
                                                    key={child.href}
                                                    href={child.href}
                                                    className={`${styles.navChildLink} ${isActive(child.href) ? styles.active : ''}`}
                                                    onClick={() => setIsMobileOpen(false)}
                                                >
                                                    {child.name}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link
                                    href={item.href}
                                    className={`${styles.navLink} ${isActive(item.href) ? styles.active : ''}`}
                                    onClick={() => setIsMobileOpen(false)}
                                >
                                    <span className={styles.navIcon}>{item.icon}</span>
                                    {!isCollapsed && <span className={styles.navLabel}>{item.name}</span>}
                                </Link>
                            )}
                        </div>
                    ))}
                </nav>

                {/* User Section */}
                <div className={styles.userSection}>
                    <div className={styles.userInfo}>
                        <div className={styles.userAvatar}>
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        {!isCollapsed && (
                            <div className={styles.userDetails}>
                                <span className={styles.userName}>{user?.name || 'User'}</span>
                                <span className={styles.userRole}>{user?.role || 'Admin'}</span>
                            </div>
                        )}
                    </div>
                    <button
                        className={styles.logoutBtn}
                        onClick={handleLogout}
                        title="Logout"
                    >
                        <FiLogOut />
                    </button>
                </div>

                {/* Collapse Toggle */}
                <button
                    className={styles.collapseBtn}
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    {isCollapsed ? <FiChevronRight /> : <FiChevronDown />}
                </button>
            </aside>
        </>
    );
}
