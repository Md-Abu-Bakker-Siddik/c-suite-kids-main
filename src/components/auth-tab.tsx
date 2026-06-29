import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

export default function AuthTab({ defaultValue }: { defaultValue: string }) {
  return (
    <Tabs defaultValue={defaultValue} className="sm:mb-6 mb-12">
      <TabsList className="flex flex-wrap w-full justify-center sm:justify-between gap-2 sm:gap-4 bg-[#E9F6FB]">
        <TabsTrigger
          value="sign-in"
          className="text-[13px] sm:text-sm data-[state=active]:text-black text-[#4866A2] font-medium px-3 py-1.5 sm:px-4 sm:py-2"
          asChild
        >
          <Link href="/sign-in">Sign In</Link>
        </TabsTrigger>

        <TabsTrigger
          value="sign-up"
          className="text-[13px] sm:text-sm data-[state=active]:text-black text-[#4866A2] font-medium px-3 py-1.5 sm:px-4 sm:py-2"
          asChild
        >
          <Link href="/sign-up">Sign Up</Link>
        </TabsTrigger>

        <TabsTrigger
          value="forget-password"
          className="text-[13px] sm:text-sm data-[state=active]:text-black text-[#4866A2] font-medium px-3 py-1.5 sm:px-4 sm:py-2"
          asChild
        >
          <Link href="/forget-password">Forgot Password</Link>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
