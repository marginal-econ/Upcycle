import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "@fontsource-variable/instrument-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "UPCYCLE | Buy and sell pre-loved things",
    template: "%s | UPCYCLE",
  },
  description:
    "Discover pre-loved products, hidden finds and everyday essentials. Buy better, reuse more, and give great products another life through our physically verified recommerce marketplace.",
  applicationName: "UPCYCLE",
  keywords: ["recommerce", "marketplace", "thrift room", "verified pre-loved", "UPCYCLE"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('upscycle_theme_v1');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen font-sans max-md:pb-16">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              {children}
              <Toaster
                position="top-center"
                richColors
                toastOptions={{
                  style: {
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    fontFamily: "inherit",
                  },
                }}
              />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
