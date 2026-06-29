import AuthTab from "@/components/auth-tab";
import SigninForm from "@/components/form/signin";

export default function page() {
  return (
    <section>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-emerald-600 mb-2">
          Sign in
        </h2>
        <p className="text-gray-600 text-sm sm:text-base">
          Sign in to your account to continue learning.
        </p>
      </div>
      <AuthTab defaultValue="sign-in" />
      <div className="h-">
        <SigninForm />
      </div>
    </section>
  )
}
