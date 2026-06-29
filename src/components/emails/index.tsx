import { render } from "@react-email/render";
import VerifyEmail from "./verify-email";

export const VerifyEmailHtml = async ({
  name,
  verifyUrl,
}: {
  name: string;
  verifyUrl: string;
}) => await render(<VerifyEmail name={name} verifyUrl={verifyUrl} />);
