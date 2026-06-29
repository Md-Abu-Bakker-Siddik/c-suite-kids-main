import AuthTab from "@/components/auth-tab";
import ForgotPasswordForm from "@/components/form/forgot-password";

export default function page() {
  return (
    <section>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-emerald-600 mb-2">
          Forgot Password ?
        </h2>
        <p className="text-gray-600 text-sm sm:text-base">
          Enter your email to receive a reset link
        </p>
      </div>
      <AuthTab defaultValue="forget-password" />
      <ForgotPasswordForm />
    </section>
  )
}
