"use client";

import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/ui/Sidebar";
import { Navbar } from "@/components/ui/Navbar";
import { OrgAccessLostBanner } from "@/components/ui/OrgAccessLostBanner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useSidebar } from "@/hooks/useSidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const { isCollapsed, toggle } = useSidebar();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <ProtectedRoute>
      <OrgAccessLostBanner />
      <div className="min-h-screen bg-background">
        {/* Desktop Sidebar - Fixed */}
        <div className="hidden lg:block print:hidden">
          <Sidebar isCollapsed={isCollapsed} />
        </div>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence mode="wait">
          {mobileMenuOpen && (
            <>
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
              <m.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{
                  duration: 0.3,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="fixed left-0 top-0 z-50 lg:hidden"
              >
                <Sidebar isMobile onClose={() => setMobileMenuOpen(false)} />
              </m.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content - With padding for fixed sidebar */}
        <div
          className={`flex flex-col h-screen print:h-auto print:pl-0! transition-[padding] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isCollapsed ? "lg:pl-[73px]" : "lg:pl-64"
          }`}
        >
          <Navbar
            onMenuClick={() => setMobileMenuOpen(true)}
            onToggleSidebar={toggle}
            isSidebarCollapsed={isCollapsed}
            title={title}
          />
          <main className="flex-1 p-4 lg:p-6 xl:p-8 pb-8 lg:pb-12 overflow-y-auto overflow-x-hidden print:overflow-visible print:p-0">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
