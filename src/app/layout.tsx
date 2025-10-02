import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import DirhamLedgerLogo from "@/components/DirhamLedgerLogo";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "دفتر الدرهم | DirhamLedger",
  description: "تطبيق إدارة المال الشخصي بالدرهم المغربي مع دفتر حسابات محلي آمن",
  keywords: ["المال", "الدرهم المغربي", "إدارة المال", "دفتر الحسابات", "blockchain"],
  authors: [{ name: "DirhamLedger Team" }],
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className={`${cairo.className} antialiased bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 min-h-screen`}>
        <div className="min-h-screen flex flex-col relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-emerald-200/30 to-teal-200/30 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-green-200/30 to-emerald-200/30 rounded-full blur-3xl transform translate-x-1/2 translate-y-1/2"></div>

          <header className="bg-white/90 backdrop-blur-md border-b border-emerald-200/50 sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <DirhamLedgerLogo size="md" />
                <div className="text-sm text-gray-500">
                  {new Date().toLocaleDateString('ar-MA')}
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1">
            {children}
          </main>

          <footer className="bg-white/80 backdrop-blur-md border-t border-emerald-200/50 py-6 relative z-10">
            <div className="container mx-auto px-4 text-center">
              <div className="flex flex-col items-center gap-2">
                <DirhamLedgerLogo size="sm" showText={false} />
                <p className="text-sm text-gray-600">© 2025 دفتر الدرهم - إدارة آمنة للمال الشخصي</p>
                <p className="text-xs text-gray-500">Blockchain-powered personal finance management</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
