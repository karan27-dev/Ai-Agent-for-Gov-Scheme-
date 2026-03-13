"use client";
import { useEffect, useState } from "react";
import { mockProfile, mockDocuments } from "@/lib/mockData";
import clsx from "clsx";
import {
    User, MapPin, IndianRupee, Users,
    BadgeCheck, ShieldCheck, CreditCard, Edit3, Loader2,
} from "lucide-react";
import type { UserProfile } from "@/types";

export default function ProfilePage() {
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
                console.error("Failed to fetch profile:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const activeProfile = profile || mockProfile;
    const docsVerified = mockDocuments.filter((d) => d.status === "verified").length;

    const sections = [
        {
            title: "Personal Information",
            icon: User,
            fields: [
                { label: "Full Name", value: activeProfile.name },
                { label: "Age", value: `${activeProfile.age} years` },
                { label: "Gender", value: activeProfile.gender },
                { label: "Mobile", value: activeProfile.mobileNumber },
            ],
        },
        {
            title: "Location",
            icon: MapPin,
            fields: [
                { label: "State", value: activeProfile.state },
                { label: "District", value: activeProfile.district },
                { label: "Village / Town", value: activeProfile.village },
                { label: "Location Type", value: activeProfile.locationType },
            ],
        },
        {
            title: "Socioeconomic",
            icon: IndianRupee,
            fields: [
                { label: "Income Range", value: activeProfile.incomeRange },
                { label: "Occupation", value: activeProfile.occupation },
                { label: "Caste Category", value: activeProfile.casteCategory },
                { label: "Education", value: activeProfile.educationLevel },
            ],
        },
        {
            title: "Family & Assets",
            icon: Users,
            fields: [
                { label: "Family Size", value: `${activeProfile.familySize} members` },
                { label: "Dependents", value: `${activeProfile.dependents}` },
                { label: "Land Ownership", value: activeProfile.landOwnership ? `Yes (${activeProfile.landAreaAcres} acres)` : "No" },
                { label: "Disability Status", value: activeProfile.disabilityStatus ? "Yes" : "No" },
            ],
        },
    ];

    const docStatus = [
        { label: "Aadhaar", available: activeProfile.hasAadhaar },
        { label: "PAN Card", available: activeProfile.hasPan },
        { label: "Bank Account", available: activeProfile.hasBankAccount },
    ];

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-8 h-8 text-accent-teal animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl">
            <div className="flex items-center justify-between">
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Citizen Profile</h1>
                <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 hover:border-slate-300 transition-all uppercase tracking-widest font-mono shadow-sm">
                    <Edit3 className="w-4 h-4" /> Edit Profile
                </button>
            </div>

            {/* Avatar + completion */}
            <div className="glass-card rounded-3xl p-8 flex items-center gap-8 border border-slate-200/60 shadow-sm transition-all hover:shadow-xl hover:shadow-blue-500/5">
                <div className="relative flex-shrink-0 w-24 h-24">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="2" />
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#2563eb" strokeWidth="2"
                            strokeDasharray={`${activeProfile.completionScore || 0} ${100 - (activeProfile.completionScore || 0)}`}
                            strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-blue-600 rounded-2xl w-14 h-14 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <span className="text-3xl font-black text-white">
                                {activeProfile.name.charAt(0)}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{activeProfile.name}</h2>
                    <p className="text-base text-slate-500 mt-1 font-medium">{activeProfile.occupation} · {activeProfile.district}, {activeProfile.state}</p>
                    <div className="flex items-center gap-6 mt-4 flex-wrap">
                        <span className="text-xs font-bold font-mono text-blue-600 uppercase tracking-widest">{activeProfile.completionScore || 0}% Data Authenticity Score</span>
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest font-mono">{docsVerified} verified assets</span>
                    </div>
                </div>
                <div className="hidden md:block">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold font-mono mb-2">Citizen Category</p>
                    <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs uppercase tracking-widest font-mono border border-blue-100">{activeProfile.casteCategory}</span>
                </div>
            </div>

            {/* Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sections.map(({ title, icon: Icon, fields }) => (
                    <div key={title} className="glass-card rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:bg-white hover:shadow-xl hover:shadow-blue-500/5 transition-all">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest font-mono flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                                <Icon className="w-4 h-4 text-blue-600" />
                            </div>
                            {title}
                        </h3>
                        <div className="space-y-4">
                            {fields.map(({ label, value }) => (
                                <div key={label} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest font-mono">{label}</p>
                                    <p className="text-sm font-bold text-slate-700 tracking-tight">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Document status */}
            <div className="glass-card rounded-3xl p-6 border border-slate-200/60 bg-blue-50/30">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-3 uppercase tracking-widest font-mono">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 border border-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <ShieldCheck className="w-4 h-4 text-white" />
                    </div>
                    Asset Authentication status
                </h3>
                <div className="flex gap-4 flex-wrap">
                    {docStatus.map(({ label, available }) => (
                        <div key={label} className={clsx("flex items-center gap-3 px-5 py-3 rounded-2xl border text-xs font-bold uppercase tracking-widest font-mono transition-all shadow-sm",
                            available ? "bg-white border-emerald-200 text-emerald-600 shadow-emerald-500/5" : "bg-white border-slate-200 text-slate-300"
                        )}>
                            {available ? <BadgeCheck className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                            {label}: {available ? "Verified" : "Missing"}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
