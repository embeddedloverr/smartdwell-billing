import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
    try {
        await transporter.sendMail({
            from: process.env.MAIL_FROM || process.env.MAIL_USER,
            to,
            subject,
            html,
        });
        return true;
    } catch (error) {
        console.error('Email sending failed:', error);
        return false;
    }
}

export function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getOTPEmailTemplate(otp: string, name?: string): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your OTP Code</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="100%" max-width="500" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); overflow: hidden;">
              <tr>
                <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 32px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">Smartdwell Billing</h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 32px;">
                  <p style="color: #333; font-size: 16px; margin: 0 0 24px;">
                    ${name ? `Hello ${name},` : 'Hello,'}
                  </p>
                  <p style="color: #666; font-size: 15px; margin: 0 0 32px; line-height: 1.6;">
                    Your one-time password (OTP) for verification is:
                  </p>
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 24px; text-align: center; margin: 0 0 32px;">
                    <span style="color: #ffffff; font-size: 36px; font-weight: 700; letter-spacing: 8px;">${otp}</span>
                  </div>
                  <p style="color: #888; font-size: 14px; margin: 0; line-height: 1.6;">
                    This OTP is valid for <strong>5 minutes</strong>. Do not share this code with anyone.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f8f9fc; padding: 24px 32px; text-align: center; border-top: 1px solid #eee;">
                  <p style="color: #999; font-size: 12px; margin: 0;">
                    © ${new Date().getFullYear()} Smartdwell Billing. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

export async function sendOTPEmail(email: string, otp: string, name?: string): Promise<boolean> {
    return sendEmail({
        to: email,
        subject: 'Your Smartdwell Billing OTP Code',
        html: getOTPEmailTemplate(otp, name),
    });
}
