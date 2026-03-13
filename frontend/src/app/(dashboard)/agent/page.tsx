"use client";
import { useEffect, useState } from "react";
import { mockAgentTasks, mockProfile } from "@/lib/mockData";
import type { AgentTask, UserProfile } from "@/types";
import clsx from "clsx";
import { BrainCircuit, Play, RefreshCw, CheckCircle2, XCircle, Clock, Loader2, Zap } from "lucide-react";

const typeLabels: Record<string, string> = {
    crawl_schemes: "Crawl Government Portals",
    compute_eligibility: "Compute Eligibility Scores",
    process_document: "OCR Document Processing",
    trigger_application: "Trigger Application Submit",
    send_notification: "Send Notification",
    generate_pdf: "Generate Pre-filled PDF",
};

const typeColors: Record<string, string> = {
    crawl_schemes: "text-blue-600",
    compute_eligibility: "text-slate-900",
    process_document: "text-slate-500",
    trigger_application: "text-slate-900",
    send_notification: "text-blue-600",
    generate_pdf: "text-slate-900",
};

function TaskRow({ task }: { task: AgentTask }) {
    return (
        <div className="flex items-center gap-5 p-5 rounded-2xl bg-white border border-slate-200/60 hover:shadow-xl hover:shadow-blue-500/5 transition-all group">
            {/* Status icon */}
            <div className="flex-shrink-0">
                {task.status === "done" && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                {task.status === "running" && <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />}
                {task.status === "queued" && <Clock className="w-6 h-6 text-slate-300" />}
                {task.status === "failed" && <XCircle className="w-6 h-6 text-rose-500" />}
            </div>

            {/* Task info */}
            <div className="flex-1 min-w-0">
                <p className={clsx("text-base font-bold transition-colors group-hover:text-blue-600 tracking-tight", typeColors[task.type] ?? "text-slate-700")}>
                    {typeLabels[task.type] ?? task.type}
                </p>
                {task.result && <p className="text-xs text-slate-400 mt-1 truncate font-medium">{task.result}</p>}
                {task.status === "running" && <p className="text-xs text-blue-600 mt-1 font-bold animate-pulse uppercase tracking-widest font-mono">Agent analyzing data…</p>}
            </div>

            {/* Meta */}
            <div className="text-right flex-shrink-0">
                <p className="text-[10px] text-slate-400 font-bold font-mono uppercase tracking-widest">
                    {new Date(task.updatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
                {task.retryCount > 0 && <p className="text-[10px] text-blue-600 font-bold font-mono uppercase tracking-widest mt-1">Retrying (Attempt #{task.retryCount})</p>}
                <span className={clsx("text-[10px] font-bold font-mono uppercase tracking-widest mt-1 block", {
                    "text-emerald-500": task.status === "done",
                    "text-blue-600": task.status === "running",
                    "text-slate-300": task.status === "queued",
                    "text-rose-500": task.status === "failed",
                })}>{task.status}</span>
            </div>
        </div>
    );
}

const n8nWorkflows = [
    { id: "wf1", name: "Scheme Crawler", trigger: "Cron (every 6h)", status: "active", lastRun: "6h ago" },
    { id: "wf2", name: "Document OCR Pipeline", trigger: "Webhook (upload)", status: "active", lastRun: "1h ago" },
    { id: "wf3", name: "Application Automator", trigger: "Queue-based", status: "queued", lastRun: "—" },
    { id: "wf4", name: "Notification Sender", trigger: "Status change event", status: "active", lastRun: "2h ago" },
    { id: "wf5", name: "Retry Monitor", trigger: "Cron (every 30m)", status: "active", lastRun: "30m ago" },
];

export default function AgentPage() {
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
                console.error("Failed to fetch profile in AgentPage:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const activeProfile = profile || mockProfile;
    const running = mockAgentTasks.filter((t) => t.status === "running").length;
    const queued = mockAgentTasks.filter((t) => t.status === "queued").length;

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent-teal animate-spin" />
            </div>
        );
    }

    const reasoningLogs = [
        { t: "06:00:01", msg: `[PLANNER] Starting scheme crawl cycle — MyScheme.gov.in, ${activeProfile.state} portal`, c: "text-emerald-500" },
        { t: "06:08:22", msg: "[CRAWLER] Indexed 1,247 schemes. Delta: +6 new, +12 updated.", c: "text-slate-400" },
        { t: "06:08:23", msg: `[ELIGIBILITY] Recomputing for user ${activeProfile.id || "u1"} (${activeProfile.name})…`, c: "text-blue-600" },
        { t: "06:08:41", msg: "[ELIGIBILITY] 6 schemes matched. Scores: PMFBY=96, PM-KISAN=91, RKMY=84, PMAY=72, PMJAY=68, eSHRAM=88", c: "text-slate-400" },
        { t: "06:08:42", msg: "[MEMORY] Updated user match cache in Redis. TTL=6h", c: "text-slate-500" },
        { t: "11:00:00", msg: `[DOCUMENT] Ration card uploaded by ${activeProfile.id || "u1"} → triggering OCR pipeline via n8n webhook`, c: "text-amber-500" },
        { t: "11:02:14", msg: "[OCR] Tesseract + LLM extraction: 7 fields captured. Validation: pending.", c: "text-slate-400" },
        { t: "12:05:00", msg: `[PLANNER] e-SHRAM auto-apply queued for ${activeProfile.id || "u1"}. All docs available. Triggering headless browser.`, c: "text-emerald-500" },
        { t: "12:05:01", msg: `[TOOL CALL] trigger_workflow(scheme_applicator, {userId: ${activeProfile.id || "u1"}, schemeId: s6})`, c: "text-blue-600" },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight flex items-center gap-4">
                    <BrainCircuit className="w-10 h-10 text-blue-600" /> Agent Monitor
                </h1>
                <p className="text-lg text-slate-500 mt-1 font-medium">Real-time view of all agent planning tasks and n8n workflow execution</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "Tasks Done", value: mockAgentTasks.filter((t) => t.status === "done").length, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100" },
                    { label: "Running", value: running, color: "text-blue-600", bg: "bg-blue-50 border-blue-100" },
                    { label: "Queued", value: queued, color: "text-slate-400", bg: "bg-slate-50 border-slate-100" },
                    { label: "Failed", value: mockAgentTasks.filter((t) => t.status === "failed").length, color: "text-rose-600", bg: "bg-rose-50 border-rose-100" },
                ].map(({ label, value, color, bg }) => (
                    <div key={label} className={clsx("glass-card rounded-2xl p-6 border shadow-sm transition-all", bg)}>
                        <p className={clsx("text-3xl font-bold font-mono tracking-tight", color)}>{value}</p>
                        <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-widest font-mono">{label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Agent tasks */}
                <div className="glass-card rounded-3xl p-6 border border-slate-200/60 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest font-mono">Agent Task Queue</h2>
                        <button className="flex items-center gap-2 text-xs text-slate-400 hover:text-blue-600 transition-all font-bold uppercase tracking-widest font-mono">
                            <RefreshCw className="w-4 h-4" /> Sync
                        </button>
                    </div>
                    <div className="space-y-3">
                        {mockAgentTasks.map((task) => <TaskRow key={task.id} task={task} />)}
                    </div>
                    <button className="mt-6 w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
                        <Zap className="w-4 h-4" /> Compute Eligibility Now
                    </button>
                </div>

                {/* n8n Workflows */}
                <div className="glass-card rounded-3xl p-6 border border-slate-200/60 bg-blue-50/30 shadow-sm">
                    <h2 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-3 uppercase tracking-widest font-mono">
                        <Play className="w-5 h-5 text-slate-400" /> n8n Node Execution
                    </h2>
                    <div className="space-y-4">
                        {n8nWorkflows.map((wf) => (
                            <div key={wf.id} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-blue-300 transition-all cursor-pointer group">
                                <div className="flex items-center gap-4">
                                    <div className={clsx("w-2.5 h-2.5 rounded-full flex-shrink-0", {
                                        "bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse": wf.status === "active",
                                        "bg-slate-200": wf.status === "queued",
                                        "bg-rose-500": wf.status === "error",
                                    })} />
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 uppercase tracking-widest group-hover:text-blue-600 transition-colors">{wf.name}</p>
                                        <p className="text-[10px] text-slate-400 font-bold font-mono tracking-widest uppercase mt-1">{wf.trigger}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-slate-300 font-bold font-mono uppercase">History: {wf.lastRun}</p>
                                    <span className={clsx("text-[10px] font-bold font-mono uppercase tracking-widest mt-1 block", wf.status === "active" ? "text-emerald-500" : "text-slate-300")}>
                                        {wf.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Agent reasoning log */}
            <div className="glass-card rounded-3xl p-6 border border-slate-200/60 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest font-mono">Deep Reasoning Trace</h2>
                <div className="bg-slate-900 rounded-2xl p-6 font-mono text-[11px] space-y-2 border border-slate-700 max-h-64 overflow-y-auto custom-scrollbar shadow-inner">
                    {reasoningLogs.map(({ t, msg, c }) => (
                        <div key={t + msg} className="flex gap-4 border-b border-white/5 pb-2 last:border-0 last:pb-0">
                            <span className="text-slate-500 flex-shrink-0 font-bold">{t}</span>
                            <span className={clsx(c, "font-medium")}>{msg}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
