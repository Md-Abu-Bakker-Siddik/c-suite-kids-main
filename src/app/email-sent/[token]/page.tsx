import { prisma } from "@/lib/prisma";
import { AlertTriangle, Lock, Mail } from "lucide-react";
import crypto from "crypto";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  // Hash the token
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // Find verification token
  const verification = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
    include: { user: true },
  });

  console.log("verification", verification);
  

  // Helper component for messages
  const MessageCard = ({
    title,
    description,
    icon,
    color = "text-white",
    bgClass = "bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-400"
  }: {
    title: string;
    description: React.ReactNode;
    icon: React.ReactNode;
    color?: string;
    bgClass?: string;
  }) => (
    <div className={`flex flex-col items-center justify-center min-h-screen ${bgClass} px-4`}>
      <div className="flex flex-col items-center text-center">
        {icon}
        <p className={`mt-4 text-3xl font-semibold ${color}`}>{title}</p>
        <p className={`mt-2 text-lg ${color}`}>{description}</p>
      </div>
    </div>
  );

  // Token not found
  if (!verification) {
    return (
      <MessageCard
        title="Session Not Found"
        description="The link is invalid or has already been used."
        icon={<AlertTriangle className="w-16 h-16 text-white mb-2" />}
      />
    );
  }

  // Token expired
  const isExpired = verification.expiresAt < new Date();
  if (isExpired) {
    return (
      <MessageCard
        title="Session Expired"
        description="This link has expired. Please request a new one."
        icon={<AlertTriangle className="w-16 h-16 text-white mb-2" />}
      />
    );
  }

  // Token found & valid → show type-specific message
  if (verification.type === "FORGOT_PASSWORD") {
    return (
      <MessageCard
        title="Reset Link Sent!"
        description={<>A password reset link has been sent to <b>{verification.user.email}</b> Please check your email.</>}
        icon={<Lock className="w-16 h-16 text-white mb-2" />}
      />
    );
  }

  if (verification.type === "VERIFY_EMAIL") {
    return (
      <MessageCard
        title="Verify Your Email"
        description={
          <>A verification link has been sent to <b>{verification.user.email}</b> Please check your inbox and click the link to verify your account.</>
        }
        icon={<Mail className="w-16 h-16 text-white mb-2" />}
      />
    );
  }

  return (
    <MessageCard
      title="Unknown Link"
      description="The link type is not recognized."
      icon={<AlertTriangle className="w-16 h-16 text-white mb-2" />}
    />
  );
}
