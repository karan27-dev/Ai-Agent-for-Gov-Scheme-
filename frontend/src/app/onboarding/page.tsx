"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
    User, MapPin, IndianRupee, Users, FileText, CheckCircle, ChevronRight, ChevronLeft,
    BrainCircuit, Loader2, Sparkles,
} from "lucide-react";
import { HeroSection } from "@/components/ui/hero-section-with-smooth-bg-shader";

type Answer = string | boolean | number;

type StepField = {
    key: string;
    label: string;
    type: "text" | "select" | "boolean" | "number";
    options?: string[];
    placeholder?: string;
};

const STEPS = [
    {
        id: 1,
        title: "Personal Details",
        subtitle: "Tell us about yourself",
        icon: User,
        fields: [
            { key: "name", label: "Full Name", type: "text", placeholder: "e.g. Ramesh Kumar" },
            { key: "age", label: "Age", type: "number", placeholder: "e.g. 34" },
            { key: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other", "Prefer not to say"] },
            { key: "mobileNumber", label: "Mobile Number", type: "text", placeholder: "+91 98765 43210" },
        ] as StepField[],
    },
    {
        id: 2,
        title: "Location",
        subtitle: "Where do you live?",
        icon: MapPin,
        fields: [
            { key: "state", label: "State", type: "select", options: ["Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal"] },
            { key: "district", label: "District", type: "text", placeholder: "e.g. Jaipur" },
            { key: "village", label: "Village / Town", type: "text", placeholder: "e.g. Chomu" },
            { key: "locationType", label: "Location Type", type: "select", options: ["Rural", "Urban", "Semi-Urban"] },
        ] as StepField[],
    },
    {
        id: 3,
        title: "Socioeconomic Status",
        subtitle: "Helps match you with income-linked schemes",
        icon: IndianRupee,
        fields: [
            { key: "incomeRange", label: "Annual Household Income", type: "select", options: ["Below 1L", "1L–2.5L", "2.5L–5L", "5L–10L", "Above 10L"] },
            { key: "occupation", label: "Occupation", type: "select", options: ["Farmer", "Agricultural Labourer", "Daily Wage Worker", "Self Employed", "Salaried", "Student", "Unemployed", "Other"] },
            { key: "educationLevel", label: "Education Level", type: "select", options: ["No Formal Education", "Primary", "Secondary", "Higher Secondary", "Graduate", "Post Graduate"] },
            { key: "casteCategory", label: "Caste Category (optional)", type: "select", options: ["General", "OBC", "SC", "ST", "Not Specified"] },
        ] as StepField[],
    },
    {
        id: 4,
        title: "Family & Assets",
        subtitle: "For household welfare schemes",
        icon: Users,
        fields: [
            { key: "familySize", label: "Total Family Members", type: "number", placeholder: "e.g. 5" },
            { key: "dependents", label: "Dependents (children, elderly)", type: "number", placeholder: "e.g. 3" },
            { key: "landOwnership", label: "Do you own agricultural land?", type: "boolean" },
            { key: "disabilityStatus", label: "Any family member has disability?", type: "boolean" },
        ] as StepField[],
    },
    {
        id: 5,
        title: "Document Availability",
        subtitle: "What IDs do you have?",
        icon: FileText,
        fields: [
            { key: "hasAadhaar", label: "Aadhaar Card", type: "boolean" },
            { key: "hasPan", label: "PAN Card", type: "boolean" },
            { key: "hasBankAccount", label: "Bank Account", type: "boolean" },
        ] as StepField[],
    },
];

import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function OnboardingPage() {
    const router = useRouter();
    const { language } = useLanguage();
    const t = translations[language].onboarding;
    const tc = translations[language].common;

    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Record<string, Answer>>({});
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    // Dynamic steps based on current language
    const langSteps = t.steps.map((st, i) => ({
        ...STEPS[i],
        title: st.title,
        subtitle: st.subtitle,
        fields: STEPS[i].fields.map(f => ({
            ...f,
            label: (st.fields as any)[f.key].label,
            placeholder: (st.fields as any)[f.key].placeholder,
            options: (st.fields as any)[f.key].options || f.options,
        }))
    }));

    const current = langSteps[step];
    const isLast = step === langSteps.length - 1;
    const progress = ((step) / langSteps.length) * 100;

    function set(key: string, value: Answer) {
        setAnswers((prev) => ({ ...prev, [key]: value }));
    }

    async function handleNext() {
        if (!isLast) { setStep((s) => s + 1); return; }
        setSubmitting(true);
        try {
            const response = await fetch("http://localhost:8000/api/users/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(answers),
            });
            if (!response.ok) throw new Error("Failed to save profile");
            setSubmitting(false);
            setDone(true);
            setTimeout(() => router.push("/dashboard"), 3000);
        } catch (error) {
            console.error(error);
            setSubmitting(false);
            alert("Error saving profile. Please try again.");
        }
    }

    if (done) {
        return (
            <HeroSection colors={["#00d4aa", "#0080ff", "#72b9bb", "#b5d9d9", "#8cc5b8"]}>
                <div className="flex items-center justify-center min-h-[90vh]">
                    <div className="glass-card rounded-[40px] p-12 text-center max-w-xl w-full animate-scale-in border border-white/20 shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
                        <div className="w-24 h-24 rounded-[32px] bg-white flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(255,255,255,0.4)]">
                            <Sparkles className="w-12 h-12 text-bg-primary" />
                        </div>
                        <h2 className="text-4xl font-black text-white mb-4 tracking-tight">{t.authenticating}</h2>
                        <p className="text-accent-teal font-bold uppercase tracking-[0.2em] text-xs mb-8 font-mono animate-pulse">{t.initAgent}</p>

                        <div className="space-y-6 text-left mb-10 p-6 rounded-3xl bg-white/5 border border-white/10">
                            <div className="flex items-center gap-4 text-white/40 font-mono text-xs border-b border-white/5 pb-3">
                                <BrainCircuit className="w-4 h-4" />
                                <span>{t.scanningPortals}</span>
                            </div>
                            <p className="text-white/60 text-base leading-relaxed">
                                {t.matchDesc}
                            </p>
                        </div>

                        <div className="flex flex-col items-center justify-center gap-4">
                            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden border border-white/5">
                                <div className="h-full bg-white animate-loading-bar shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                            </div>
                            <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest font-mono">{t.redirecting}</span>
                        </div>
                    </div>
                </div>
            </HeroSection>
        );
    }

    return (
        <HeroSection colors={["#00d4aa", "#0080ff", "#72b9bb", "#b5d9d9", "#8cc5b8"]}>
            <div className="relative z-10 w-full max-w-lg mx-auto py-12 px-6">

                {/* Step indicators */}
                <div className="flex items-center justify-between mb-2">
                    {langSteps.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <div key={s.id} className="flex items-center">
                                <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center border transition-all", {
                                    "bg-white border-white text-bg-primary": i < step,
                                    "bg-white/20 border-white text-white": i === step,
                                    "bg-transparent border-white/20 text-white/40": i > step,
                                })}>
                                    {i < step ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                                </div>
                                {i < langSteps.length - 1 && (
                                    <div className={clsx("h-[2px] flex-1 w-8 mx-1 transition-all", i < step ? "bg-white" : "bg-white/10")} />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Progress bar */}
                <div className="h-1 rounded-full bg-white/10 mb-12 overflow-hidden">
                    <div className="h-full rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>

                {/* Question Info */}
                <div className="flex items-center gap-4 mb-10 transition-all">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md">
                        <current.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white drop-shadow-md">{current.title}</h2>
                        <p className="text-sm text-white/70">{current.subtitle}</p>
                    </div>
                </div>

                {/* Fields */}
                <div className="space-y-6">
                    {current.fields.map((field) => (
                        <div key={field.key} className="animate-slide-up">
                            <label className="block text-sm font-semibold text-white/90 mb-2 ml-1">{field.label}</label>
                            {field.type === "boolean" ? (
                                <div className="flex gap-4">
                                    {field.options!.map((opt) => {
                                        const val = opt === "Yes" || opt === "हाँ";
                                        const active = answers[field.key] === val;
                                        return (
                                            <button
                                                key={opt}
                                                onClick={() => set(field.key, val)}
                                                className={clsx(
                                                    "flex-1 py-4 rounded-2xl text-base font-bold border transition-all backdrop-blur-md",
                                                    active
                                                        ? "bg-white text-bg-primary border-white"
                                                        : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/30"
                                                )}
                                            >{opt}</button>
                                        );
                                    })}
                                </div>
                            ) : field.type === "select" ? (
                                <div className="relative">
                                    <select
                                        value={String(answers[field.key] ?? "")}
                                        onChange={(e) => set(field.key, e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-white/50 transition-all appearance-none backdrop-blur-md font-medium"
                                    >
                                        <option value="" disabled className="bg-bg-primary">{t.select}</option>
                                        {field.options!.map((o) => (
                                            <option key={o} value={o} className="bg-bg-primary">{o}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
                                        <ChevronRight className="w-4 h-4 rotate-90" />
                                    </div>
                                </div>
                            ) : (
                                <input
                                    type={field.type === "number" ? "number" : "text"}
                                    placeholder={field.placeholder}
                                    value={String(answers[field.key] ?? "")}
                                    onChange={(e) => set(field.key, field.type === "number" ? Number(e.target.value) : e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/50 transition-all backdrop-blur-md font-medium"
                                />
                            )}
                        </div>
                    ))}
                </div>

                {/* Nav buttons */}
                <div className="flex gap-4 mt-12">
                    {step > 0 && (
                        <button
                            onClick={() => setStep((s) => s - 1)}
                            className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-white/30 transition-all font-bold backdrop-blur-md"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    )}
                    <button
                        onClick={handleNext}
                        disabled={submitting}
                        className="flex-1 flex items-center justify-center gap-3 py-5 rounded-2xl bg-white text-bg-primary font-bold text-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all disabled:opacity-50"
                    >
                        {submitting ? (
                            <><Loader2 className="w-5 h-5 animate-spin" /> {t.processing}</>
                        ) : isLast ? (
                            <><Sparkles className="w-5 h-5" /> {t.findSchemes}</>
                        ) : (
                            <>{tc.next} <ChevronRight className="w-5 h-5" /></>
                        )}
                    </button>
                </div>

                <p className="text-center text-[10px] text-white/40 mt-10 uppercase tracking-widest font-mono">
                    {t.stepInfo.replace("{step}", String(step + 1)).replace("{total}", String(langSteps.length))}
                </p>
            </div>
        </HeroSection>
    );
}

