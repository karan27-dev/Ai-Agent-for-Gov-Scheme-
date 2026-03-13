"use client";
import { useEffect, useState } from "react";
import { mockSchemeMatches, mockApplications, mockDocuments, mockProfile, mockAgentTasks, mockNotifications } from "@/lib/mockData";
import {
    ResponsiveContainer,
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import { Sparkles, FileCheck, AlertCircle, Clock, CheckCircle, ChevronRight, BrainCircuit, Zap, TrendingUp, Loader2 } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import type { ApplicationStatus, UserProfile, Application } from "@/types";

const statusColor: Record<ApplicationStatus, string> = {
    eligible: "badge-teal",
    documents_pending: "badge-amber",
    submitted: "badge-blue",
    under_review: "badge-blue",
    approved: "badge-green",
    rejected: "badge-rose",
    not_started: "badge-gray",
};

const statusLabel: Record<ApplicationStatus, string> = {
    eligible: "Eligible",
    documents_pending: "Docs Pending",
    submitted: "Submitted",
    under_review: "Under Review",
    approved: "Approved",
    rejected: "Rejected",
    not_started: "Not Started",
};

const areaData = [
    { month: "Oct", schemes: 3, applied: 0 },
    { month: "Nov", schemes: 4, applied: 1 },
    { month: "Dec", schemes: 5, applied: 1 },
    { month: "Jan", schemes: 6, applied: 2 },
    { month: "Feb", schemes: 6, applied: 2 },
    { month: "Mar", schemes: 6, applied: 2 },
];

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function DashboardPage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const { language } = useLanguage();
    const t = translations[language].dashboardPage;
    const tc = translations[language].common;

    useEffect(() => {
        async function fetchData() {
            try {
                const [pRes, aRes] = await Promise.all([
                    fetch("http://localhost:8000/api/users/me"),
                    fetch("http://localhost:8000/api/applications")
                ]);

                if (pRes.ok) {
                    const pData = await pRes.json();
                    if (!pData.error) setProfile(pData);
                }

                if (aRes.ok) {
                    const aData = await aRes.json();
                    setApplications(aData);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // Fallback to mocks if no real profile found
    const activeProfile = profile || mockProfile;
    const activeApplications = applications.length > 0 ? applications : mockApplications;

    const topSchemes = mockSchemeMatches.slice(0, 4);
    const docsVerified = mockDocuments.filter((d) => d.status === "verified").length;
    const docsPending = mockDocuments.filter((d) => d.status === "pending").length;
    const agentRunning = mockAgentTasks.some((t) => t.status === "running");

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent-teal animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{t.welcome}, {activeProfile.name.split(" ")[0]} 👋</h1>
                    <p className="text-lg text-slate-500 mt-1 font-medium">
                        {t.foundCount.replace("{count}", String(mockSchemeMatches.length)).replace("{value}", "₹12.2L")}
                    </p>
                </div>
                <Link href="/schemes" className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all">
                    <Zap className="w-4 h-4" />
                    Auto-Apply All
                </Link>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: t.matched, value: mockSchemeMatches.length, unit: "", icon: Sparkles, color: "text-blue-600", bg: "bg-blue-50 border-blue-100/50" },
                    { label: t.docsVerified, value: `${docsVerified}/${mockDocuments.length}`, unit: "", icon: FileCheck, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100/50" },
                    { label: t.docsPending, value: docsPending, unit: "", icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50 border-amber-100/50" },
                    { label: t.profileComplete, value: activeProfile.completionScore || 0, unit: "%", icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-50 border-blue-100/50" },
                ].map(({ label, value, unit, icon: Icon, color, bg }) => (
                    <div key={label} className="glass-card rounded-2xl p-5 hover:bg-white transition-all border border-slate-200/60">
                        <div className={clsx("w-10 h-10 rounded-xl border flex items-center justify-center mb-4", bg)}>
                            <Icon className={clsx("w-5 h-5", color)} />
                        </div>
                        <p className={clsx("text-3xl font-bold font-mono text-slate-900")}>{value}{unit}</p>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-mono font-bold">{label}</p>
                    </div>
                ))}
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Scheme Match Score Panel */}
                <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-slate-200/60">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
                            <Sparkles className="w-5 h-5 text-blue-500" />
                            Scheme Matches
                        </h2>
                        <Link href="/schemes" className="text-xs text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1 font-bold uppercase tracking-widest">
                            View all <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {topSchemes.map((match) => (
                            <div key={match.scheme.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group hover:bg-white hover:shadow-lg hover:shadow-blue-500/5">
                                {/* Score ring */}
                                <div className="flex-shrink-0 w-14 h-14 relative">
                                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                                        <circle
                                            cx="18" cy="18" r="15.9" fill="none"
                                            stroke={match.score >= 85 ? "#2563eb" : match.score >= 65 ? "#f59e0b" : "#f43f5e"}
                                            strokeWidth="3"
                                            strokeDasharray={`${match.score} ${100 - match.score}`}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold font-mono text-slate-900">{match.score}</span>
                                </div>
                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-900 truncate">{match.scheme.name}</p>
                                    <p className="text-xs text-slate-500 truncate">{match.scheme.ministry}</p>
                                    <p className="text-xs text-blue-600 font-bold font-mono mt-0.5">{match.scheme.benefitValue}</p>
                                </div>
                                {/* Badge */}
                                <div className="flex flex-col items-end gap-1.5">
                                    <span className={clsx("badge", statusColor[match.status])}>{statusLabel[match.status]}</span>
                                    {match.scheme.automatable && (
                                        <span className="text-[10px] text-blue-500 font-mono flex items-center gap-0.5">
                                            <Zap className="w-2.5 h-2.5" /> Auto
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right column */}
                <div className="space-y-4">
                    {/* Profile completion */}
                    <div className="glass-card rounded-3xl p-6 border border-slate-200/60">
                        <h2 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-widest font-mono">Profile Health</h2>
                        <div className="flex items-center justify-center mb-6">
                            <div className="relative w-28 h-28">
                                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                                    <circle
                                        cx="18" cy="18" r="15.9" fill="none"
                                        stroke="#2563eb" strokeWidth="3"
                                        strokeDasharray={`${activeProfile.completionScore || 0} ${100 - (activeProfile.completionScore || 0)}`}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold font-mono text-blue-600">{activeProfile.completionScore || 0}%</span>
                                    <span className="text-[10px] text-slate-500 font-medium tracking-tight">Complete</span>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            {[
                                { label: "Aadhaar", done: activeProfile.hasAadhaar },
                                { label: "PAN Card", done: activeProfile.hasPan },
                                { label: "Bank Account", done: activeProfile.hasBankAccount },
                                { label: "Caste Certificate", done: !!activeProfile.casteCategory && activeProfile.casteCategory !== "Not Specified" },
                            ].map(({ label, done }) => (
                                <div key={label} className="flex items-center justify-between">
                                    <span className="text-xs text-slate-600 font-medium">{label}</span>
                                    <span className={clsx("text-xs font-bold", done ? "text-emerald-600" : "text-amber-600")}>
                                        {done ? "✓ Done" : "Pending"}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <Link href="/profile" className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold hover:bg-slate-100 transition-all">
                            Complete Profile <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>

                    {/* Agent Status */}
                    <div className="glass-card rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-semibold text-text-primary text-sm flex items-center gap-2">
                                <BrainCircuit className="w-4 h-4 text-accent-blue" /> Agent Activity
                            </h2>
                            {agentRunning && <span className="badge badge-teal">Running</span>}
                        </div>
                        <div className="space-y-2">
                            {mockAgentTasks.map((task) => (
                                <div key={task.id} className="flex items-center gap-2">
                                    <div className={clsx("w-1.5 h-1.5 rounded-full flex-shrink-0", {
                                        "bg-accent-green": task.status === "done",
                                        "bg-accent-teal animate-pulse": task.status === "running",
                                        "bg-accent-amber": task.status === "queued",
                                        "bg-accent-rose": task.status === "failed",
                                    })} />
                                    <p className="text-xs text-text-secondary truncate flex-1">{task.type.replace(/_/g, " ")}</p>
                                    <span className={clsx("text-[10px] font-mono", {
                                        "text-accent-green": task.status === "done",
                                        "text-accent-teal": task.status === "running",
                                        "text-accent-amber": task.status === "queued",
                                        "text-accent-rose": task.status === "failed",
                                    })}>{task.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom row: Charts + Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Trend chart */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60">
                    <h2 className="font-bold text-slate-900 text-sm mb-6 flex items-center gap-2 uppercase tracking-widest font-mono">
                        <TrendingUp className="w-4 h-4 text-blue-500" /> Scheme Discovery Trend
                    </h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={areaData} margin={{ top: 0, right: 0, bottom: 0, left: -30 }}>
                            <defs>
                                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 9, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }} />
                            <Area type="monotone" dataKey="schemes" stroke="#2563eb" fill="url(#blueGrad)" strokeWidth={3} name="Schemes" dot={{ fill: "#2563eb", r: 4, strokeWidth: 2, stroke: "#fff" }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Application Timeline */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60">
                    <h2 className="font-bold text-slate-900 text-sm mb-6 flex items-center gap-2 uppercase tracking-widest font-mono">
                        <Clock className="w-4 h-4 text-blue-500" /> Application Status
                    </h2>
                    <div className="space-y-4">
                        {activeApplications.map((app: Application) => (
                            <div key={app.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-xs font-bold text-slate-900 truncate max-w-[180px]">{app.schemeName}</p>
                                    <span className={clsx("badge", statusColor[app.status as ApplicationStatus])}>{statusLabel[app.status as ApplicationStatus]}</span>
                                </div>
                                {/* Mini-timeline */}
                                <div className="flex items-center gap-1">
                                    {app.timeline.map((event: any, i: number) => (
                                        <div key={event.id} className="flex items-center">
                                            <div className={clsx("w-3 h-3 rounded-full border-2", {
                                                "bg-blue-600 border-blue-600": event.status === "done",
                                                "bg-blue-200 border-blue-400 animate-pulse": event.status === "active",
                                                "bg-transparent border-slate-200": event.status === "pending",
                                            })} />
                                            {i < app.timeline.length - 1 && (
                                                <div className={clsx("h-0.5 flex-1 w-6", event.status === "done" ? "bg-blue-200" : "bg-slate-100")} />
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[10px] text-slate-500 mt-3 font-mono font-bold tracking-tight">
                                    ID: {app.referenceNumber ?? "AWAITING_AGENT"}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
