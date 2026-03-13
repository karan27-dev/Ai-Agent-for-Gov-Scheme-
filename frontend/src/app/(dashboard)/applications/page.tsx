"use client";
import { useEffect, useState } from "react";
import { mockApplications } from "@/lib/mockData";
import type { ApplicationStatus, Application } from "@/types";
import clsx from "clsx";
import { CheckCircle, Circle, Loader2, Clock, ChevronRight } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

const statusColor: Record<ApplicationStatus, string> = {
    eligible: "badge-teal", documents_pending: "badge-amber", submitted: "badge-blue",
    under_review: "badge-blue", approved: "badge-green", rejected: "badge-rose", not_started: "badge-gray",
};

export default function ApplicationsPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const { language } = useLanguage();
    const t = translations[language].applicationsPage;

    useEffect(() => {
        async function fetchApplications() {
            try {
                const res = await fetch("http://localhost:8000/api/applications");
                if (res.ok) {
                    const data = await res.json();
                    setApplications(data);
                }
            } catch (err) {
                console.error("Failed to fetch applications:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchApplications();
    }, []);

    const activeApplications = applications.length > 0 ? applications : mockApplications;

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent-teal animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
                <p className="text-lg text-slate-500 mt-1 font-medium">{t.desc}</p>
            </div>

            <div className="space-y-4">
                {activeApplications.map((app) => (
                    <div key={app.id} className="glass-card rounded-3xl p-8 border border-slate-200/60 shadow-sm transition-all hover:bg-white hover:shadow-xl hover:shadow-blue-500/5">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{app.schemeName}</h2>
                                {app.referenceNumber && (
                                    <p className="text-xs font-bold font-mono text-slate-400 mt-2 uppercase tracking-widest">{app.referenceNumber}</p>
                                )}
                                {app.submittedAt ? (
                                    <p className="text-xs text-slate-500 mt-1 font-bold">
                                        Submitted: {new Date(app.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                                    </p>
                                ) : (
                                    <p className="text-xs text-blue-600 mt-1 font-bold uppercase tracking-widest font-mono">Agent status: Preparing Submission</p>
                                )}
                            </div>
                            <span className={clsx("badge font-bold uppercase tracking-widest text-[10px]", statusColor[app.status as ApplicationStatus] ?? "badge-gray")}>{app.status.replace(/_/g, " ")}</span>
                        </div>

                        {/* Full timeline */}
                        <div className="space-y-0">
                            {app.timeline.map((event, i) => (
                                <div key={event.id} className="flex gap-4">
                                    {/* Icon column */}
                                    <div className="flex flex-col items-center">
                                        <div className={clsx("w-10 h-10 rounded-xl border-2 flex items-center justify-center flex-shrink-0 backdrop-blur-xl", {
                                            "bg-blue-600 border-blue-600": event.status === "done",
                                            "bg-blue-50 border-blue-400": event.status === "active",
                                            "bg-slate-50 border-slate-200": event.status === "pending",
                                        })}>
                                            {event.status === "done" && <CheckCircle className="w-5 h-5 text-white" />}
                                            {event.status === "active" && <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />}
                                            {event.status === "pending" && <Circle className="w-5 h-5 text-slate-300" />}
                                        </div>
                                        {i < app.timeline.length - 1 && (
                                            <div className={clsx("w-px flex-1 my-2 min-h-[32px]", event.status === "done" ? "bg-blue-200" : "bg-slate-100")} />
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="pb-8 flex-1">
                                        <div className="flex items-center justify-between">
                                            <p className={clsx("text-lg font-bold", {
                                                "text-slate-900": event.status !== "pending",
                                                "text-slate-300": event.status === "pending",
                                            })}>{event.label}</p>
                                            {event.timestamp && (
                                                <p className="text-xs text-slate-400 font-bold font-mono uppercase tracking-widest">
                                                    {new Date(event.timestamp).toLocaleDateString("en-IN")}
                                                </p>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-500 mt-1 font-medium">{event.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        {app.status === "not_started" && (
                            <button className="mt-4 flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
                                Start Application <ChevronRight className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
