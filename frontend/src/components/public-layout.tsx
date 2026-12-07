import { Link, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Header } from "@/components/site-header";
import { Footer } from "@/components/site-footer";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-news-bg">
      <Header />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export { Link };
