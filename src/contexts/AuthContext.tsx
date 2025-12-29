'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: {
        id: string;
        name?: string | null;
        email?: string | null;
        role: string;
        organization?: string;
        avatar?: string;
    } | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    sendOTP: (email: string, name?: string) => Promise<{ success: boolean; error?: string; isNewUser?: boolean }>;
    verifyOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
    login: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const sendOTP = useCallback(async (email: string, name?: string) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/auth/otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name }),
            });

            const data = await res.json();

            if (!res.ok) {
                return { success: false, error: data.error, isNewUser: data.isNewUser };
            }

            return { success: true, isNewUser: data.isNewUser };
        } catch (error) {
            return { success: false, error: 'Failed to send OTP' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const verifyOTP = useCallback(async (email: string, otp: string) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/auth/otp', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }),
            });

            const data = await res.json();

            if (!res.ok) {
                return { success: false, error: data.error };
            }

            return { success: true };
        } catch (error) {
            return { success: false, error: 'Failed to verify OTP' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = useCallback(async (email: string, otp: string) => {
        setIsLoading(true);
        try {
            const result = await signIn('credentials', {
                email,
                otp,
                loginType: 'otp',
                redirect: false,
            });

            if (result?.error) {
                return { success: false, error: result.error };
            }

            router.push('/dashboard');
            return { success: true };
        } catch (error) {
            return { success: false, error: 'Login failed' };
        } finally {
            setIsLoading(false);
        }
    }, [router]);

    const logout = useCallback(async () => {
        await signOut({ callbackUrl: '/login' });
    }, []);

    const value: AuthContextType = {
        user: session?.user ? {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            role: session.user.role,
            organization: session.user.organization,
            avatar: session.user.avatar,
        } : null,
        isLoading: status === 'loading' || isLoading,
        isAuthenticated: !!session?.user,
        sendOTP,
        verifyOTP,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
