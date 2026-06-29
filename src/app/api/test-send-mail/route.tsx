import { NextResponse } from "next/server";
import { transporter } from "@/lib/nodemailer";
import { render } from "@react-email/render";
import VerifyEmail from "@/components/emails/verify-email";

export async function GET() {
  try {
    const name = "MHS";
    const verifyUrl = "https://yourapp.com/verify?token=12345";

    const emailHtml = await render(<VerifyEmail name={name} verifyUrl={verifyUrl} />);

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: "mhdotshanto@gmail.com",
      subject: "Verify Your Email",
      html: emailHtml,
    });

    return NextResponse.json({ success: true, message: "Styled email sent!", id: info.messageId });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Failed to send email", error: String(error) }, { status: 500 });
  }
}
