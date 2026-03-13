"use client";
import { useState } from "react";
import { mockSchemeMatches } from "@/lib/mockData";
import type { SchemeCategory, SchemeMatch } from "@/types";
import clsx from "clsx";
import {
    Search, Filter, Sparkles, Zap, Globe2, AlertCircle, ChevronDown, ChevronUp, ExternalLink, Loader2, CheckCircle,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

const CATEGORIES: SchemeCategory[] = [
    "Agriculture", "Education", "Housing", "Health", "Employment", "Finance", "Women", "Disability", "Social Security", "Other",
];

const confidenceColor = { High: "badge-green", Medium: "badge-amber", Low: "badge-rose" };

export default function SchemesPage() {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<SchemeCategory | "All">("All");
    const [expanded, setExpanded] = useState<string | null>(null);
    const { language } = useLanguage();
    const t = translations[language].schemesPage;

    const filtered = mockSchemeMatches.filter((m) => {
        const matchSearch = m.scheme.name.toLowerCase().includes(search.toLowerCase()) ||
            m.scheme.ministry.toLowerCase().includes(search.toLowerCase());
        const matchCat = filter === "All" || m.scheme.category === filter;
        return matchSearch && matchCat;
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
                <p className="text-lg text-slate-500 mt-1 font-medium">
                    {t.desc}
                </p>
            </div>

            {/* Search + filter */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder={t.searchPlaceholder}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/70 border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <Filter className="w-4 h-4 text-slate-400 mr-1" />
                    {[t.allCategories, ...CATEGORIES.slice(0, 5)].map((cat, i) => (
                        <button
                            key={cat}
                            onClick={() => setFilter((i === 0 ? "All" : CATEGORIES[i - 1]) as SchemeCategory | "All")}
                            className={clsx(
                                "px-4 py-2 rounded-xl text-xs font-bold border transition-all uppercase tracking-widest font-mono shadow-sm",
                                (i === 0 ? filter === "All" : filter === CATEGORIES[i - 1])
                                    ? "bg-blue-600 text-white border-blue-600"
                                    : "bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600"
                            )}
                        >{cat}</button>
                    ))}
                </div>
            </div>

            {/* Scheme cards */}
            <div className="space-y-3">
                {filtered.map((match) => (
                    <SchemeCard key={match.scheme.id} match={match} expanded={expanded === match.scheme.id} onToggle={() => setExpanded(expanded === match.scheme.id ? null : match.scheme.id)} />
                ))}
                {filtered.length === 0 && (
                    <div className="glass-card rounded-3xl p-16 text-center border border-white/10">
                        <AlertCircle className="w-10 h-10 text-white/20 mx-auto mb-4" />
                        <p className="text-white/40 text-sm font-bold uppercase tracking-widest font-mono">No schemes matching your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function SchemeCard({ match, expanded, onToggle }: { match: SchemeMatch; expanded: boolean; onToggle: () => void }) {
    const { scheme, score, confidence, status: initialStatus, reasoning, matchedCriteria, missedCriteria } = match;
    const [submitting, setSubmitting] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(initialStatus);

    const statusColors: Record<string, string> = {
        eligible: "badge-teal",
        documents_pending: "badge-amber",
        submitted: "badge-blue",
        under_review: "badge-blue",
        approved: "badge-green",
        rejected: "badge-rose",
        not_started: "badge-gray",
    };

    async function handleAutoApply(e: React.MouseEvent) {
        e.stopPropagation();
        setSubmitting(true);
        try {
            const res = await fetch("http://localhost:8000/api/applications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    schemeId: scheme.id,
                    schemeName: scheme.name,
                }),
            });
            if (!res.ok) throw new Error("Submission failed");
            setCurrentStatus("submitted");
        } catch (err) {
            console.error(err);
            alert("Agent failed to submit application. Please check documents.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className={clsx("glass-card rounded-3xl transition-all border border-slate-200/60 overflow-hidden", expanded && "ring-2 ring-blue-500/20 border-blue-200 bg-white")}>
            {/* Header row */}
            <div className="flex items-center gap-6 p-5 cursor-pointer" onClick={onToggle}>
                {/* Score */}
                <div className="flex-shrink-0 relative w-16 h-16">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="2.5" />
                        <circle cx="18" cy="18" r="15.9" fill="none"
                            stroke={score >= 85 ? "#2563eb" : score >= 65 ? "#f59e0b" : "#f43f5e"}
                            strokeWidth="2.5"
                            strokeDasharray={`${score} ${100 - score}`}
                            strokeLinecap="round"
                        />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold font-mono text-slate-900">{score}</span>
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-bold text-lg text-slate-900 tracking-tight">{scheme.name}</p>
                        {scheme.automatable && (
                            <span className="flex items-center gap-1 text-[10px] text-blue-600 font-bold uppercase tracking-widest font-mono border border-blue-200 rounded-lg px-2 py-1 bg-blue-50">
                                <Zap className="w-3 h-3" /> Auto-Apply
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1 font-medium">{scheme.ministry}</p>
                    <div className="flex items-center gap-4 mt-3">
                        <span className="text-sm font-bold text-blue-600 font-mono tracking-tight">{scheme.benefitValue}</span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] uppercase font-bold tracking-widest font-mono">{scheme.category}</span>
                        {scheme.state !== "Central" && <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] uppercase font-bold tracking-widest font-mono">{scheme.state}</span>}
                    </div>
                </div>

                {/* Right */}
                <div className="flex flex-col items-end gap-2 pr-2">
                    <span className={clsx("badge font-bold uppercase tracking-widest text-[9px]", confidenceColor[confidence as keyof typeof confidenceColor])}>{confidence} Confidence</span>
                    {expanded ? <ChevronUp className="w-5 h-5 text-slate-300" /> : <ChevronDown className="w-5 h-5 text-slate-300" />}
                </div>
            </div>

            {/* Expanded detail */}
            {expanded && (
                <div className="border-t border-slate-100 p-6 space-y-6 animate-fade-in bg-slate-50/50">
                    {/* Eligibility reasoning */}
                    <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-3 flex items-center gap-2 font-bold">
                            <Sparkles className="w-4 h-4 text-blue-500" /> AI Eligibility Analysis
                        </p>
                        <p className="text-base text-slate-700 leading-relaxed font-medium">{reasoning}</p>
                    </div>
                    {/* Criteria */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-accent-green font-mono uppercase tracking-wider mb-2">✓ Matched Criteria</p>
                            <ul className="space-y-1">
                                {matchedCriteria.map((c) => <li key={c} className="text-xs text-text-secondary flex items-start gap-1.5"><span className="text-accent-green mt-0.5">•</span>{c}</li>)}
                            </ul>
                        </div>
                        {missedCriteria.length > 0 && (
                            <div>
                                <p className="text-xs text-accent-amber font-mono uppercase tracking-wider mb-2">⚠ Missing / Pending</p>
                                <ul className="space-y-1">
                                    {missedCriteria.map((c) => <li key={c} className="text-xs text-text-secondary flex items-start gap-1.5"><span className="text-accent-amber mt-0.5">•</span>{c}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                    {/* Documents */}
                    <div>
                        <p className="text-xs text-text-muted uppercase tracking-widest font-mono mb-2">Documents Required</p>
                        <div className="flex flex-wrap gap-2">
                            {scheme.documentsRequired.map((doc) => <span key={doc} className="badge badge-gray">{doc}</span>)}
                        </div>
                    </div>
                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-2">
                        {scheme.automatable ? (
                            <button
                                onClick={handleAutoApply}
                                disabled={submitting || currentStatus === "submitted"}
                                className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" /> Agent Deploying...
                                    </>
                                ) : currentStatus === "submitted" ? (
                                    <>
                                        <CheckCircle className="w-3.5 h-3.5" /> Submitted
                                    </>
                                ) : (
                                    <>
                                        <Zap className="w-3.5 h-3.5" /> Auto-Apply Now
                                    </>
                                )}
                            </button>
                        ) : (
                            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold hover:bg-blue-100 transition-all">
                                Generate Pre-filled PDF
                            </button>
                        )}
                        <a href={scheme.portalUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-600 transition-colors font-bold uppercase tracking-widest">
                            <Globe2 className="w-4 h-4" /> Portal <ExternalLink className="w-3 h-3" />
                        </a>
                        {scheme.deadline && (
                            <span className="text-xs text-slate-400 font-bold font-mono ml-auto uppercase tracking-widest">Deadline: {new Date(scheme.deadline).toLocaleDateString("en-IN")}</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
