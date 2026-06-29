import { VerifyEmailHtml } from "@/components/emails";
import nodemailer from "nodemailer";
export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});


export async function sendVerificationEmail(to: string, url: string, name: string) {
  const html = await VerifyEmailHtml({ name, verifyUrl: url });

  try {
    const info = await transporter.sendMail({
      from: `"${process.env.APP_NAME}" <${process.env.GMAIL_USER}>`,
      to,
      subject: "Verify your email address",
      html,
    });

    console.log("✅ Email sent:", info.response);
    return { success: true, messageId: info.messageId };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("❌ Failed to send email:", error.message);
    return {
      success: false,
      error: error.message,
      code: error.responseCode,
      response: error.response,
    };
  }
}


export async function sendPasswordResetEmail(to: string, url: string, name: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; line-height:1.5;">
      <h2>Password Reset Request</h2>
      <p>Hi ${name || "there"},</p>
      <p>We received a request to reset your password. Click the button below to set a new password.</p>
      <p><a href="${url}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">Reset Password</a></p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;
  await transporter.sendMail({
    from: `"${process.env.APP_NAME}" <${process.env.SMTP_USER}>`,
    to,
    subject: "Reset your password",
    html,
  });
}
