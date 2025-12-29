import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { generateOTP, sendOTPEmail } from '@/lib/email';

// Send OTP
export async function POST(request: NextRequest) {
    try {
        const { email, name } = await request.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email is required' },
                { status: 400 }
            );
        }

        await dbConnect();

        let user = await User.findOne({ email: email.toLowerCase() });
        const isNewUser = !user;

        // Create user if doesn't exist
        if (!user) {
            if (!name) {
                return NextResponse.json(
                    { error: 'Name is required for new users', isNewUser: true },
                    { status: 400 }
                );
            }

            user = new User({
                email: email.toLowerCase(),
                name,
                role: 'admin', // First user becomes admin
            });
        }

        // Check rate limiting
        if (user.otp?.expiresAt && user.otp.expiresAt > new Date()) {
            const waitTime = Math.ceil((user.otp.expiresAt.getTime() - Date.now()) / 1000);
            if (waitTime > 240) { // If more than 4 minutes left, don't resend
                return NextResponse.json(
                    { error: `Please wait ${Math.ceil(waitTime / 60)} minutes before requesting a new OTP` },
                    { status: 429 }
                );
            }
        }

        // Generate OTP
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        user.otp = {
            code: otp,
            expiresAt,
            attempts: 0,
        };

        await user.save();

        // Send OTP email
        const emailSent = await sendOTPEmail(email, otp, user.name);

        if (!emailSent) {
            return NextResponse.json(
                { error: 'Failed to send OTP email. Please try again.' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'OTP sent successfully',
            isNewUser,
            expiresIn: 300, // 5 minutes in seconds
        });
    } catch (error) {
        console.error('OTP send error:', error);
        return NextResponse.json(
            { error: 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}

// Verify OTP (for checking without logging in)
export async function PUT(request: NextRequest) {
    try {
        const { email, otp } = await request.json();

        if (!email || !otp) {
            return NextResponse.json(
                { error: 'Email and OTP are required' },
                { status: 400 }
            );
        }

        await dbConnect();

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        if (!user.otp || !user.otp.code) {
            return NextResponse.json(
                { error: 'No OTP found. Please request a new one.' },
                { status: 400 }
            );
        }

        if (user.otp.expiresAt < new Date()) {
            return NextResponse.json(
                { error: 'OTP has expired. Please request a new one.' },
                { status: 400 }
            );
        }

        if (user.otp.attempts >= 5) {
            return NextResponse.json(
                { error: 'Too many failed attempts. Please request a new OTP.' },
                { status: 400 }
            );
        }

        if (user.otp.code !== otp) {
            user.otp.attempts += 1;
            await user.save();
            return NextResponse.json(
                { error: 'Invalid OTP', attemptsLeft: 5 - user.otp.attempts },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'OTP verified successfully',
        });
    } catch (error) {
        console.error('OTP verify error:', error);
        return NextResponse.json(
            { error: 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}
