"use client";
import { useEffect, useState } from "react";
import { mockNotifications, mockProfile } from "@/lib/mockData";
import type { Notification, UserProfile } from "@/types";
import clsx from "clsx";
import { Bell, Sparkles, FileText, Clock, AlertCircle, Settings2, CheckCheck, Loader2 } from "lucide-react";

const iconMap = {
    match: <Sparkles className="w-4 h-4 text-white" />,
    status: <Clock className="w-4 h-4 text-white" />,
    document: <FileText className="w-4 h-4 text-white" />,
    deadline: <AlertCircle className="w-4 h-4 text-white" />,
    system: <Settings2 className="w-4 h-4 text-white" />,
};

const bgMap = {
    match: "bg-blue-600 border-blue-500 shadow-lg shadow-blue-500/20",
    status: "bg-amber-500 border-amber-400 shadow-lg shadow-amber-500/20",
    document: "bg-emerald-600 border-emerald-500 shadow-lg shadow-emerald-500/20",
    deadline: "bg-rose-500 border-rose-400 shadow-lg shadow-rose-500/20",
    system: "bg-slate-600 border-slate-500 shadow-lg shadow-slate-500/20",
};

function NotifCard({ n, userProfile }: { n: Notification; userProfile: UserProfile }) {
    const elapsed = (() => {
        const diff = Math.floor((Date.now() - new Date(n.timestamp).getTime()) / 1000);
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    })();

    // Personalize location in body
    const personalizedBody = n.body.replace("Jaipur", userProfile.district || userProfile.state);

    return (
        <div className={clsx("flex items-start gap-5 p-5 rounded-2xl border transition-all", !n.read ? "bg-white border-slate-200 shadow-xl shadow-blue-500/5 ring-4 ring-blue-500/5" : "bg-slate-50/50 border-slate-100 opacity-80")}>
            <div className={clsx("w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0", bgMap[n.type])}>
                {iconMap[n.type]}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                    <p className={clsx("text-base font-bold tracking-tight", n.read ? "text-slate-500" : "text-slate-900")}>{n.title}</p>
                    {n.read ? (
                        <p className="text-[10px] text-slate-400 font-bold font-mono uppercase tracking-widest">{elapsed}</p>
                    ) : (
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-600 shadow-lg shadow-blue-500/50 animate-pulse" />
                            <p className="text-[10px] text-blue-600 font-bold font-mono uppercase tracking-widest">{elapsed}</p>
                        </div>
                    )}
                </div>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">{personalizedBody}</p>
            </div>
        </div>
    );
}

export default function NotificationsPage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch("http://localhost:8000/api/users/me");
                if (res.ok) {
                    const data = await res.json();
                    if (!data.error) setProfile(data);
                }
            } catch (err) {
                console.error("Failed to fetch profile in NotificationsPage:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const activeProfile = profile || mockProfile;
    const unread = mockNotifications.filter((n) => !n.read).length;

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent-teal animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-2xl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-blue-50 border border-blue-100">
                            <Bell className="w-5 h-5 text-blue-600" />
                        </div>
                        Notifications
                    </h1>
                    <p className="text-sm text-slate-500 mt-1 font-medium">{unread} unread</p>
                </div>
                <button className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest font-mono">
                    <CheckCheck className="w-4 h-4" /> Mark all read
                </button>
            </div>

            {unread > 0 && (
                <div>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold font-mono mb-4 px-1">Unread</p>
                    <div className="space-y-4">
                        {mockNotifications.filter((n) => !n.read).map((n) => (
                            <NotifCard key={n.id} n={n} userProfile={activeProfile} />
                        ))}
                    </div>
                </div>
            )}
            <div>
                <p className="text-xs text-slate-400 uppercase tracking-widest font-bold font-mono mb-4 px-1">Earlier</p>
                <div className="space-y-4">
                    {mockNotifications.filter((n) => n.read).map((n) => (
                        <NotifCard key={n.id} n={n} userProfile={activeProfile} />
                    ))}
                </div>
            </div>
        </div>
    );
}
