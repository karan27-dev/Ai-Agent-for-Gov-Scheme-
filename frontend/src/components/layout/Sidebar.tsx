"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    LayoutDashboard,
    ScrollText,
    FileText,
    Bell,
    User,
    ChevronLeft,
    ChevronRight,
    Cpu,
    BotMessageSquare,
    ClipboardList,
} from "lucide-react";
import clsx from "clsx";

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const { language } = useLanguage();
    const t = translations[language].sidebar;

    const navItems = [
        { href: "/dashboard", label: t.dashboard, icon: LayoutDashboard },
        { href: "/schemes", label: t.schemes, icon: ScrollText },
        { href: "/applications", label: t.applications, icon: ClipboardList },
        { href: "/documents", label: t.documents, icon: FileText },
        { href: "/notifications", label: t.notifications, icon: Bell },
        { href: "/profile", label: t.profile, icon: User },
        { href: "/agent", label: t.agent, icon: Cpu },
    ];

    return (
        <aside
            className={clsx(
                "relative flex-shrink-0 flex flex-col h-full transition-all duration-300 ease-in-out",
                "bg-white/70 backdrop-blur-xl border-r border-slate-200/60",
                collapsed ? "w-16" : "w-60"
            )}
        >
            {/* Logo */}
            <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200/60">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <BotMessageSquare className="w-4 h-4 text-white" />
                </div>
                {!collapsed && (
                    <div className="overflow-hidden">
                        <p className="font-bold text-xs text-slate-900 tracking-widest uppercase font-mono">Sylithe Agent</p>
                    </div>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const active = pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={clsx(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                                active
                                    ? "bg-blue-50 text-blue-700 font-bold"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                            )}
                        >
                            <Icon className={clsx("flex-shrink-0 w-4 h-4", active ? "text-blue-600" : "text-slate-400")} />
                            {!collapsed && <span className="truncate">{label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* System status */}
            {!collapsed && (
                <div className="mx-3 mb-3 p-4 rounded-2xl bg-blue-50/50 border border-blue-100/50 backdrop-blur-md">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-2">Live Status</p>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] animate-pulse-slow" />
                        <span className="text-xs text-slate-900 font-bold">Active</span>
                    </div>
                </div>
            )}

            {/* Collapse toggle */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-all z-20"
            >
                {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
            </button>
        </aside>
    );
}
