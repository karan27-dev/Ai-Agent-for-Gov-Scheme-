"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Search, User, Zap, Loader2 } from "lucide-react";
import { mockNotifications, mockProfile } from "@/lib/mockData";
import { UserProfile } from "@/types";

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function Topbar() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const { language } = useLanguage();
    const t = translations[language].topbar;

    const unread = mockNotifications.filter((n) => !n.read).length;

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch("http://localhost:8000/api/users/me");
                if (res.ok) {
                    const data = await res.json();
                    if (!data.error) setProfile(data);
                }
            } catch (err) {
                console.error("Failed to fetch profile in Topbar:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const activeProfile = profile || mockProfile;

    return (
        <header className="flex-shrink-0 h-16 flex items-center justify-between px-8 bg-white/70 backdrop-blur-md border-b border-slate-200/60 shadow-sm relative z-10">
            {/* Search */}
            <div className="relative max-w-sm w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-slate-100/50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
            </div>

            {/* Right side */}
            <div className="flex items-center gap-6">
                {/* Quick Apply CTA */}
                <Link
                    href="/schemes"
                    className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 border border-blue-500 text-white text-xs font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all"
                >
                    <Zap className="w-3.5 h-3.5" />
                    {t.agentActive}
                </Link>

                {/* Notifications */}
                <Link href="/notifications" className="relative p-2.5 rounded-xl hover:bg-slate-100 transition-all text-slate-500 hover:text-slate-900">
                    <Bell className="w-5 h-5" />
                    {unread > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                    )}
                </Link>

                {/* Profile */}
                <Link href="/profile" className="flex items-center gap-3 pr-1 pl-1 py-1 rounded-2xl hover:bg-slate-100 transition-all">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm font-black shadow-lg shadow-blue-500/20">
                        {activeProfile.name.charAt(0)}
                    </div>
                    <div className="hidden sm:block text-left">
                        <p className="text-xs font-bold text-slate-900 tracking-wide uppercase font-mono">{activeProfile.name}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">{activeProfile.state}</p>
                    </div>
                </Link>
            </div>
        </header>
    );
}
