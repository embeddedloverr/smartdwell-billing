import { AuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export const authOptions: AuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
                otp: { label: 'OTP', type: 'text' },
                loginType: { label: 'Login Type', type: 'text' },
            },
            async authorize(credentials) {
                if (!credentials?.email) {
                    throw new Error('Email is required');
                }

                await dbConnect();

                const user = await User.findOne({ email: credentials.email.toLowerCase() }).select('+password');

                if (!user) {
                    throw new Error('No account found with this email');
                }

                // OTP Login
                if (credentials.loginType === 'otp') {
                    if (!credentials.otp) {
                        throw new Error('OTP is required');
                    }

                    if (!user.otp || !user.otp.code) {
                        throw new Error('No OTP found. Please request a new one.');
                    }

                    if (user.otp.expiresAt < new Date()) {
                        throw new Error('OTP has expired. Please request a new one.');
                    }

                    if (user.otp.attempts >= 5) {
                        throw new Error('Too many failed attempts. Please request a new OTP.');
                    }

                    if (user.otp.code !== credentials.otp) {
                        user.otp.attempts += 1;
                        await user.save();
                        throw new Error('Invalid OTP');
                    }

                    // OTP verified - clear it
                    user.otp = undefined;
                    user.isVerified = true;
                    user.lastLogin = new Date();
                    await user.save();
                }
                // Password Login
                else {
                    if (!credentials.password) {
                        throw new Error('Password is required');
                    }

                    if (!user.password) {
                        throw new Error('Please login with OTP');
                    }

                    const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

                    if (!isPasswordValid) {
                        throw new Error('Invalid password');
                    }

                    user.lastLogin = new Date();
                    await user.save();
                }

                return {
                    id: user._id.toString(),
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    organization: user.organization?.toString(),
                    avatar: user.avatar,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.organization = user.organization;
                token.avatar = user.avatar;
            }

            // Handle session update
            if (trigger === 'update' && session) {
                token.name = session.name || token.name;
                token.avatar = session.avatar || token.avatar;
                token.organization = session.organization || token.organization;
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.organization = token.organization as string;
                session.user.avatar = token.avatar as string;
            }
            return session;
        },
    },
    pages: {
        signIn: '/login',
        error: '/login',
    },
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    secret: process.env.NEXTAUTH_SECRET,
};
