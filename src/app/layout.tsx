import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { demoConfig } from "@/lib/demo-config";
import { AuthProvider } from "@/lib/AuthContext";
import Link from "next/link";
import * as Icons from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dynamic App Engine",
  description: "Production-grade AI App Generator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { navigation } = demoConfig;

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-950 text-slate-50 min-h-screen flex`} suppressHydrationWarning>
        <AuthProvider>
          {/* Sidebar */}
          <aside className="w-64 border-r border-slate-900 bg-slate-950 flex flex-col hidden md:flex">
          <div className="p-6 border-b border-slate-900 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Icons.Zap size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">{demoConfig.name}</span>
          </div>
          
          <nav className="flex-1 p-4 space-y-1">
            {navigation.items.map((item, i) => {
              const Icon = (Icons as any)[item.icon] || Icons.Circle;
              return (
                <Link 
                  key={i} 
                  href={item.path}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-all group"
                >
                  <Icon size={18} className="group-hover:text-indigo-400 transition-colors" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-900">
            <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700" />
                <div className="overflow-hidden">
                  <p className="text-sm font-medium truncate">Vikas Admin</p>
                  <p className="text-xs text-slate-500 truncate">vikas@example.com</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col relative">
          <header className="h-16 border-b border-slate-900 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-6">
            <div className="md:hidden flex items-center gap-2">
              <Icons.Zap size={20} className="text-indigo-500" />
              <span className="font-bold">{demoConfig.name}</span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-500">
              <Icons.Search size={16} />
              <span>Search everything...</span>
            </div>
            <div className="flex items-center gap-4">
              <Icons.Bell size={18} className="text-slate-400 cursor-pointer hover:text-white" />
              <Icons.Settings size={18} className="text-slate-400 cursor-pointer hover:text-white" />
            </div>
          </header>
          
          <div className="flex-1 overflow-auto bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950 to-slate-950">
            {children}
          </div>
        </main>
        </AuthProvider>
      </body>
    </html>
  );
}
