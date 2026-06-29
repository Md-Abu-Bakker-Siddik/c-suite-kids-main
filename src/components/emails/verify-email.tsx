import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Text,
  Button,
} from "@react-email/components";
import * as React from "react";

export default function VerifyEmail({ name, verifyUrl }: { name: string; verifyUrl: string }) {
  return (
    <Html>
      <Head />
      <Preview>Verify your email address</Preview>
      <Body style={{ backgroundColor: "#f9fafb", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ backgroundColor: "#fff", padding: "32px", borderRadius: "8px", maxWidth: "480px", margin: "40px auto" }}>
          <Text style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "16px" }}>
            Hello {name},
          </Text>
          <Text style={{ fontSize: "16px", marginBottom: "24px" }}>
            Thanks for signing up! Please verify your email by clicking the button below:
          </Text>
          <Button
            href={verifyUrl}
            style={{
              backgroundColor: "#2563eb",
              color: "#fff",
              padding: "12px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              display: "inline-block",
              fontWeight: "bold",
            }}
          >
            Verify Email
          </Button>
          <Text style={{ fontSize: "14px", color: "#6b7280", marginTop: "24px" }}>
            If you didn’t create an account, you can safely ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
