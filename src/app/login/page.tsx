'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiUser, FiArrowRight, FiLoader, FiCheck } from 'react-icons/fi';
import styles from './login.module.css';

type Step = 'email' | 'name' | 'otp';

export default function LoginPage() {
    const router = useRouter();
    const { status } = useSession();
    const { sendOTP, login, isLoading } = useAuth();

    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [countdown, setCountdown] = useState(0);
    const [isNewUser, setIsNewUser] = useState(false);

    // Redirect if already logged in
    useEffect(() => {
        if (status === 'authenticated') {
            router.push('/dashboard');
        }
    }, [status, router]);

    // Countdown timer
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !email.includes('@')) {
            toast.error('Please enter a valid email address');
            return;
        }

        const result = await sendOTP(email, name || undefined);

        if (result.success) {
            setCountdown(300); // 5 minutes
            setStep('otp');
            toast.success('OTP sent to your email!');
        } else if (result.isNewUser) {
            setIsNewUser(true);
            setStep('name');
        } else {
            toast.error(result.error || 'Failed to send OTP');
        }
    };

    const handleNameSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error('Please enter your name');
            return;
        }

        const result = await sendOTP(email, name);

        if (result.success) {
            setCountdown(300);
            setStep('otp');
            toast.success('OTP sent to your email!');
        } else {
            toast.error(result.error || 'Failed to send OTP');
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) value = value.slice(-1);
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            nextInput?.focus();
        }

        // Auto-submit when complete
        if (value && index === 5 && newOtp.every(d => d)) {
            handleOtpSubmit(newOtp.join(''));
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            prevInput?.focus();
        }
    };

    const handleOtpSubmit = async (otpCode?: string) => {
        const code = otpCode || otp.join('');

        if (code.length !== 6) {
            toast.error('Please enter the complete 6-digit OTP');
            return;
        }

        const result = await login(email, code);

        if (result.success) {
            toast.success('Login successful!');
        } else {
            toast.error(result.error || 'Invalid OTP');
            setOtp(['', '', '', '', '', '']);
            document.getElementById('otp-0')?.focus();
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;

        const result = await sendOTP(email, name || undefined);

        if (result.success) {
            setCountdown(300);
            toast.success('New OTP sent!');
        } else {
            toast.error(result.error || 'Failed to resend OTP');
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    if (status === 'loading') {
        return (
            <div className={styles.loadingContainer}>
                <div className="loader loader-lg"></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Background decoration */}
            <div className={styles.bgDecor}>
                <div className={styles.bgCircle1}></div>
                <div className={styles.bgCircle2}></div>
                <div className={styles.bgCircle3}></div>
            </div>

            {/* Login Card */}
            <div className={styles.card}>
                <div className={styles.logo}>
                    <div className={styles.logoIcon}>S</div>
                    <span>Smartdwell</span>
                </div>

                <h1 className={styles.title}>
                    {step === 'email' && 'Welcome Back'}
                    {step === 'name' && 'Create Account'}
                    {step === 'otp' && 'Enter OTP'}
                </h1>

                <p className={styles.subtitle}>
                    {step === 'email' && 'Sign in to your account with OTP'}
                    {step === 'name' && 'Tell us your name to get started'}
                    {step === 'otp' && `We sent a 6-digit code to ${email}`}
                </p>

                {/* Email Step */}
                {step === 'email' && (
                    <form onSubmit={handleEmailSubmit} className={styles.form}>
                        <div className={styles.inputGroup}>
                            <FiMail className={styles.inputIcon} />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={styles.input}
                                autoFocus
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <FiLoader className="animate-spin" />
                            ) : (
                                <>
                                    Continue
                                    <FiArrowRight />
                                </>
                            )}
                        </button>
                    </form>
                )}

                {/* Name Step (New User) */}
                {step === 'name' && (
                    <form onSubmit={handleNameSubmit} className={styles.form}>
                        <div className={styles.inputGroup}>
                            <FiUser className={styles.inputIcon} />
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={styles.input}
                                autoFocus
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <FiLoader className="animate-spin" />
                            ) : (
                                <>
                                    Get OTP
                                    <FiArrowRight />
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            className={styles.backBtn}
                            onClick={() => setStep('email')}
                        >
                            ← Back to email
                        </button>
                    </form>
                )}

                {/* OTP Step */}
                {step === 'otp' && (
                    <div className={styles.form}>
                        <div className={styles.otpContainer}>
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    className={styles.otpInput}
                                    autoFocus={index === 0}
                                />
                            ))}
                        </div>

                        <button
                            onClick={() => handleOtpSubmit()}
                            className={styles.submitBtn}
                            disabled={isLoading || otp.some(d => !d)}
                        >
                            {isLoading ? (
                                <FiLoader className="animate-spin" />
                            ) : (
                                <>
                                    <FiCheck />
                                    Verify & Login
                                </>
                            )}
                        </button>

                        <div className={styles.resendRow}>
                            {countdown > 0 ? (
                                <span className={styles.countdown}>
                                    Resend OTP in {formatTime(countdown)}
                                </span>
                            ) : (
                                <button
                                    onClick={handleResendOtp}
                                    className={styles.resendBtn}
                                    disabled={isLoading}
                                >
                                    Resend OTP
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            className={styles.backBtn}
                            onClick={() => {
                                setStep('email');
                                setOtp(['', '', '', '', '', '']);
                            }}
                        >
                            ← Change email
                        </button>
                    </div>
                )}

                <div className={styles.footer}>
                    <p>Professional GST Billing & Invoicing</p>
                </div>
            </div>
        </div>
    );
}
