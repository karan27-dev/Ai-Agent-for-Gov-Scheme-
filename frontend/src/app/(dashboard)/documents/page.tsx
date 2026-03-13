"use client";
import { useEffect, useState } from "react";
import { mockDocuments, mockProfile } from "@/lib/mockData";
import type { DocStatus, UserDocument, UserProfile } from "@/types";
import clsx from "clsx";
import {
    Upload, FileCheck, Clock, AlertCircle, CheckCircle2, RefreshCw, X, Loader2,
} from "lucide-react";

const statusMap: Record<DocStatus, { label: string; badge: string; icon: React.ReactNode; pulse?: boolean }> = {
    pending: { label: "Not Uploaded", badge: "badge-gray", icon: <AlertCircle className="w-3.5 h-3.5" /> },
    uploaded: { label: "Uploaded", badge: "badge-blue", icon: <Upload className="w-3.5 h-3.5" /> },
    ocr_processing: { label: "OCR Processing", badge: "badge-amber", icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" />, pulse: true },
    verified: { label: "Verified", badge: "badge-green", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    rejected: { label: "Rejected", badge: "badge-rose", icon: <X className="w-3.5 h-3.5" /> },
};

function DocCard({ doc, userName }: { doc: UserDocument; userName: string }) {
    const s = statusMap[doc.status];

    // Personalize OCR fields if they contain the mock name
    const personalizedOcrFields = { ...doc.ocrFields };
    if (personalizedOcrFields.name) personalizedOcrFields.name = userName;
    if (personalizedOcrFields.owner) personalizedOcrFields.owner = userName;

    return (
        <div className={clsx("glass-card rounded-3xl p-6 border border-slate-200/60 transition-all group hover:bg-white hover:shadow-xl hover:shadow-blue-500/5", s.pulse && "border-blue-300 ring-4 ring-blue-500/5")}>
            <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                    <p className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">{doc.name}</p>
                    <p className="text-xs text-slate-400 mt-1 font-bold font-mono uppercase tracking-widest">{doc.type.replace(/_/g, " ")}</p>
                </div>
                <span className={clsx("badge font-bold uppercase tracking-widest text-[10px] py-1 px-3 shadow-sm", s.badge)}>
                    {s.label}
                </span>
            </div>

            {/* OCR fields */}
            {Object.keys(personalizedOcrFields).length > 0 && (
                <div className="mb-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mb-3 font-bold">OCR Intelligence</p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                        {Object.entries(personalizedOcrFields).slice(0, 4).map(([k, v]) => (
                            <div key={k}>
                                <p className="text-[10px] text-slate-400/70 font-bold uppercase">{k.replace(/_/g, " ")}</p>
                                <p className="text-xs text-slate-900 font-bold font-mono truncate capitalize tracking-tight">{v}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Validation errors */}
            {doc.validationErrors.length > 0 && (
                <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                    {doc.validationErrors.map((e) => (
                        <p key={e} className="text-xs text-amber-700 flex items-start gap-1.5 font-medium"><AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />{e}</p>
                    ))}
                </div>
            )}

            {/* Upload / date */}
            <div className="flex items-center justify-between mt-4">
                {doc.status === "pending" ? (
                    <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
                        <Upload className="w-3.5 h-3.5" /> Upload File
                        <input type="file" className="hidden" />
                    </label>
                ) : (
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest font-mono">
                        {doc.uploadedAt ? `Logged: ${new Date(doc.uploadedAt).toLocaleDateString("en-IN")}` : ""}
                    </p>
                )}
                {doc.status === "verified" && (
                    <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest font-mono">✓ Verified</span>
                )}
            </div>
        </div>
    );
}

export default function DocumentsPage() {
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
                console.error("Failed to fetch profile in DocumentsPage:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const activeProfile = profile || mockProfile;
    const verified = mockDocuments.filter((d) => d.status === "verified").length;
    const pending = mockDocuments.filter((d) => d.status === "pending").length;
    const processing = mockDocuments.filter((d) => d.status === "ocr_processing").length;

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
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Document Vault</h1>
                <p className="text-lg text-slate-500 mt-1 font-medium">Upload once · AI extracts, validates and maps to scheme requirements</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: "Verified", value: verified, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100/50" },
                    { label: "Pending Upload", value: pending, color: "text-slate-400", bg: "bg-slate-50 border-slate-200/60" },
                    { label: "OCR Processing", value: processing, color: "text-blue-600", bg: "bg-blue-50 border-blue-100/50" },
                ].map(({ label, value, color, bg }) => (
                    <div key={label} className={clsx("glass-card rounded-2xl p-5 border shadow-sm transition-all", bg)}>
                        <p className={clsx("text-3xl font-bold font-mono", color)}>{value}</p>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold font-mono">{label}</p>
                    </div>
                ))}
            </div>

            {/* Progress */}
            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest font-mono">Vault Completion</p>
                    <p className="text-xs font-bold font-mono text-blue-600 uppercase tracking-widest">{verified}/{mockDocuments.length} Verified</p>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60">
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-1000 shadow-lg shadow-blue-500/20"
                        style={{ width: `${(verified / mockDocuments.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Doc cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockDocuments.map((doc) => (
                    <DocCard key={doc.id} doc={doc} userName={activeProfile.name} />
                ))}
            </div>
        </div>
    );
}
