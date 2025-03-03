import { type Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Lora } from "next/font/google";
import { TRPCProvider } from "@/trpc/client";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const lora = Lora({
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DataDimes",
  description: "NFL thesis work",
  icons:
    "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='1em' font-size='80'>🏈</text></svg>",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider afterSignOutUrl={"/"}>
      <html lang="en">
        <body className={`${lora.className} antialiased`}>
          <TRPCProvider>{children}</TRPCProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
