const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: parseInt(process.env.MAILTRAP_PORT) || 587,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

const FROM = `"Shopee Ads Mastery" <${process.env.MAILTRAP_FROM || 'noreply@shopeeadsmastery.com'}>`;

/**
 * Kirim email verifikasi akun
 */
const sendVerificationEmail = async (to, name, token) => {
  const link = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  await transporter.sendMail({
    from: FROM,
    to,
    subject: '✅ Verifikasi Email Akun Shopee Ads Mastery',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f0f; color: #fff; padding: 40px; border-radius: 12px;">
        <h1 style="color: #f97316; margin-bottom: 8px;">Shopee Ads Mastery</h1>
        <h2 style="font-weight: 400; color: #e5e7eb;">Hai, ${name}! 👋</h2>
        <p style="color: #9ca3af; line-height: 1.7;">Terima kasih sudah mendaftar. Klik tombol di bawah untuk memverifikasi email Anda dan mengaktifkan akun.</p>
        <a href="${link}" style="display: inline-block; margin: 24px 0; padding: 14px 32px; background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
          Verifikasi Email Sekarang
        </a>
        <p style="color: #6b7280; font-size: 13px;">Link ini berlaku selama 24 jam. Jika Anda tidak mendaftar, abaikan email ini.</p>
        <hr style="border-color: #1f2937; margin: 24px 0;">
        <p style="color: #6b7280; font-size: 12px;">© 2025 Shopee Ads Mastery. All rights reserved.</p>
      </div>
    `,
  });
};

/**
 * Kirim email reset password
 */
const sendResetPasswordEmail = async (to, name, token) => {
  const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: FROM,
    to,
    subject: '🔑 Reset Password Shopee Ads Mastery',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f0f; color: #fff; padding: 40px; border-radius: 12px;">
        <h1 style="color: #f97316;">Shopee Ads Mastery</h1>
        <h2 style="font-weight: 400; color: #e5e7eb;">Reset Password, ${name}</h2>
        <p style="color: #9ca3af;">Kami menerima permintaan reset password untuk akun Anda. Klik tombol di bawah untuk membuat password baru.</p>
        <a href="${link}" style="display: inline-block; margin: 24px 0; padding: 14px 32px; background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">
          Reset Password
        </a>
        <p style="color: #6b7280; font-size: 13px;">Link ini hanya berlaku selama <strong>15 menit</strong>. Jika Anda tidak meminta reset password, abaikan email ini.</p>
      </div>
    `,
  });
};

/**
 * Kirim OTP untuk perubahan email
 */
const sendEmailChangeOTP = async (to, name, otp) => {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: '🔐 Kode OTP Perubahan Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f0f; color: #fff; padding: 40px; border-radius: 12px;">
        <h1 style="color: #f97316;">Shopee Ads Mastery</h1>
        <h2 style="font-weight: 400; color: #e5e7eb;">Kode OTP Anda, ${name}</h2>
        <p style="color: #9ca3af;">Gunakan kode berikut untuk mengkonfirmasi perubahan email Anda:</p>
        <div style="text-align: center; margin: 32px 0;">
          <span style="font-size: 48px; font-weight: bold; letter-spacing: 12px; color: #f97316;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">Kode ini berlaku selama <strong>10 menit</strong>. Jangan bagikan kode ini kepada siapa pun.</p>
      </div>
    `,
  });
};

/**
 * Kirim email invoice sukses pembelian
 */
const sendInvoiceEmail = async (to, name, { orderId, courseName, amount, paidAt }) => {
  const formatted = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `🎉 Pembayaran Berhasil - ${courseName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f0f; color: #fff; padding: 40px; border-radius: 12px;">
        <h1 style="color: #f97316;">Shopee Ads Mastery</h1>
        <h2 style="font-weight: 400; color: #22c55e;">Pembayaran Berhasil! 🎉</h2>
        <p style="color: #9ca3af;">Hei ${name}, pembayaran Anda telah dikonfirmasi. Selamat bergabung!</p>
        <div style="background: #1a1a2e; border-radius: 8px; padding: 20px; margin: 24px 0; border-left: 4px solid #f97316;">
          <p style="margin: 8px 0; color: #e5e7eb;"><strong>Order ID:</strong> ${orderId}</p>
          <p style="margin: 8px 0; color: #e5e7eb;"><strong>Kursus:</strong> ${courseName}</p>
          <p style="margin: 8px 0; color: #e5e7eb;"><strong>Total:</strong> ${formatted}</p>
          <p style="margin: 8px 0; color: #e5e7eb;"><strong>Tanggal:</strong> ${new Date(paidAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
        </div>
        <a href="${process.env.FRONTEND_URL}/dashboard/katalog-kursus" style="display: inline-block; margin: 16px 0; padding: 14px 32px; background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">
          Mulai Belajar Sekarang →
        </a>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendResetPasswordEmail, sendEmailChangeOTP, sendInvoiceEmail };
