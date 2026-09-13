"use client";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { HeroSection } from "@/components/ui/hero-section-with-smooth-bg-shader";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <HeroSection colors={["#f8fafc", "#f1f5f9", "#e2e8f0", "#eff6ff", "#f0f9ff"]} fullWidth>
            <div className="flex h-screen overflow-hidden bg-slate-50/50">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Topbar />
                    <main className="flex-1 overflow-y-auto p-6">
                        {children}
                    </main>
                </div>
            </div>
        </HeroSection>
    );
}
