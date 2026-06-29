import AuthTab from "@/components/auth-tab";
import SignupForm from "@/components/form/signup";

export default function page() {
  return (
    <section>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-emerald-600 mb-2">
          Sign up
        </h2>
        <p className="text-gray-600 text-sm sm:text-base">
          Join us today and start your learning journey.
        </p>
      </div>
      <AuthTab defaultValue="sign-up" />
      <SignupForm />
    </section>
  )
}
