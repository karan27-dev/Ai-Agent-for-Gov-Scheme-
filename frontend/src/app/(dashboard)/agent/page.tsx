"use client";
import { useEffect, useState, useRef } from "react";
import { UserProfile, Scheme } from "@/types";
import { BrainCircuit, CheckCircle2, Loader2, Zap, Send, Terminal, Globe, ShieldCheck, History, Sparkles, FileText, ExternalLink, MousePointer2 } from "lucide-react";
import clsx from "clsx";

interface ExtendedScheme extends Scheme {
    eligibilityText?: string;
    requirements?: string[];
    pdfUrl?: string;
}

interface Message {
    role: "agent" | "user";
    text: string;
    thinking?: string;
    schemes?: ExtendedScheme[];
    showApproval?: boolean;
    pendingScheme?: string;
}

export default function AgentPage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [chatInput, setChatInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        { role: "agent", text: "Hello! I am your autonomous government assistant. I use real-time data and Qwen 3.5 logic to find the best schemes for you. How can I help today?" }
    ]);
    const [isThinking, setIsThinking] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [activeScheme, setActiveScheme] = useState<string | null>(null);
    const [executionLogs, setExecutionLogs] = useState<string[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);

    const steps = [
        "Initializing Headless Browser Context...",
        "Navigating to Government Portal (pmjayan.gov.in)...",
        "Bypassing Security Headers & Validating SSL Certs...",
        "Scanning DOM for Identity Fields (Aadhaar, DOB, Name)...",
        "Auto-filling: Full Name -> {name}...",
        "Auto-filling: Income -> {income}...",
        "Auto-filling: State -> {state}...",
        "Uploading Documents from Vault: Aadhaar, Bank Passbook...",
        "Simulating User Click: 'Submit Application'...",
        "Waiting for Portal Response...",
        "Application Success. Reference: SYL-LIVE-2026",
    ];

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch("http://127.0.0.1:8000/api/users/me");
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

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [executionLogs, messages]);

    const handleSend = async () => {
        if (!chatInput.trim()) return;
        const query = chatInput;
        setChatInput("");
        setMessages(prev => [...prev, { role: "user", text: query }]);
        setIsThinking(true);
        setExecutionLogs([]); // Clear previous logs

        try {
            const res = await fetch("http://127.0.0.1:8000/api/agent/discover", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query })
            });
            if (res.ok) {
                const data = await res.json();

                // Show logs in the terminal
                if (data.logs && data.logs.length > 0) {
                    let logIndex = 0;
                    const logInterval = setInterval(() => {
                        if (logIndex < data.logs.length) {
                            setExecutionLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${data.logs[logIndex]}`]);
                            logIndex++;
                        } else {
                            clearInterval(logInterval);
                        }
                    }, 400);
                }

                setMessages(prev => [...prev, {
                    role: "agent",
                    text: data.response || `I've crawled the national portals. Here are the most relevant schemes I found for you based on real-time data:`,
                    thinking: data.thinking,
                    schemes: data.schemes
                }]);
            }
        } catch (err) {
            console.error("Agent discovery failed:", err);
            setMessages(prev => [...prev, { role: "agent", text: "Something went wrong during the crawling process. Please try again." }]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleSelectScheme = (scheme: ExtendedScheme) => {
        setMessages(prev => [...prev,
        {
            role: "agent",
            text: `Great choice. I've analyzed the portal for "${scheme.name}". I've matched your documents and profile details. \n\n**Allow me to fill this application for you?**`,
            showApproval: true,
            pendingScheme: scheme.name
        }
        ]);
        setActiveScheme(scheme.name);
    };

    const handleApprove = () => {
        if (!activeScheme) return;
        setMessages(prev => {
            const last = prev[prev.length - 1];
            return [...prev.slice(0, -1), { ...last, showApproval: false }, { role: "user", text: "Yes, go ahead and fill it." }];
        });
        startLiveApply(activeScheme);
    };

    const startLiveApply = (schemeName: string) => {
        setIsApplying(true);
        setCurrentStep(0);
        setExecutionLogs([]);
        setMessages(prev => [...prev,
        { role: "agent", text: `Understood. Deploying Agno-powered operator. I am now opening the portal and filling in your details. You can monitor the live execution on the right panel.` }
        ]);

        let stepIndex = 0;
        const interval = setInterval(() => {
            if (stepIndex < steps.length) {
                const log = steps[stepIndex]
                    .replace("{name}", profile?.name || "User")
                    .replace("{income}", profile?.incomeRange || "Below 1L")
                    .replace("{state}", profile?.state || "Rajasthan");

                setExecutionLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${log}`]);
                setCurrentStep(stepIndex);
                stepIndex++;
            } else {
                clearInterval(interval);
                setIsApplying(false);
            }
        }, 1800);
    };

    if (loading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
    );

    return (
        <div className="flex h-[calc(100vh-120px)] -mt-2 -mx-2 gap-4 overflow-hidden">
            {/* Left Panel: Intelligence Layer (Chat) */}
            <div className="w-1/2 flex flex-col gap-4">
                <div className="flex-1 glass-card rounded-[40px] border border-slate-200/60 flex flex-col overflow-hidden bg-white/70 backdrop-blur-3xl shadow-2xl">
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/40">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                <BrainCircuit className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">Qwen 3.5 AI Agent</h2>
                                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-[0.2em] flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Autonomous Mode Active
                                </p>
                            </div>
                        </div>
                        <History className="w-6 h-6 text-slate-400 cursor-pointer hover:text-blue-600 transition-colors" />
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                        {messages.map((m, i) => (
                            <div key={i} className={clsx("flex flex-col gap-4", m.role === "user" ? "items-end" : "items-start")}>
                                <div className={clsx(
                                    "max-w-[88%] p-5 rounded-[2.5rem] text-sm leading-relaxed font-semibold transition-all duration-300",
                                    m.role === "user" ? "bg-blue-600 text-white shadow-xl rounded-tr-none" : "bg-white border border-slate-100 text-slate-800 shadow-lg rounded-tl-none"
                                )}>
                                    {m.text.split('\n').map((line, j) => <p key={j} className="mb-1">{line}</p>)}

                                    {m.showApproval && (
                                        <div className="mt-4 flex gap-3">
                                            <button
                                                onClick={handleApprove}
                                                className="px-6 py-2.5 rounded-2xl bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                                            >
                                                <CheckCircle2 className="w-4 h-4" /> Allow to Fill
                                            </button>
                                            <button className="px-6 py-2.5 rounded-2xl bg-slate-100 text-slate-400 font-bold text-xs hover:bg-slate-200 transition-all">
                                                Not Now
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {m.thinking && (
                                    <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-slate-50 border border-slate-100/50 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest shadow-sm">
                                        <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> {m.thinking}
                                    </div>
                                )}

                                {m.schemes && (
                                    <div className="grid grid-cols-1 gap-4 w-full max-w-[95%] mt-2">
                                        {m.schemes.map((scheme) => (
                                            <div key={scheme.id} className="p-5 rounded-[2rem] bg-white border border-slate-100 shadow-xl hover:border-blue-300 hover:shadow-blue-500/5 transition-all group overflow-hidden relative">
                                                <div className="flex items-start justify-between relative z-10">
                                                    <div className="flex-1 pr-4">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[9px] font-black text-blue-600 uppercase tracking-tighter">Real-Time Match</span>
                                                            <span className="text-[10px] text-slate-400 font-mono">ID: {scheme.id}</span>
                                                        </div>
                                                        <h3 className="text-md font-black text-slate-900 mb-1 leading-tight">{scheme.name}</h3>
                                                        <p className="text-xs text-slate-500 font-bold mb-3">{scheme.benefit}</p>

                                                        <div className="space-y-2 mb-4">
                                                            <div className="flex items-start gap-2">
                                                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 mt-0.5" />
                                                                <p className="text-[10px] text-slate-600 leading-normal">{scheme.eligibilityText}</p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <FileText className="w-3.5 h-3.5 text-slate-400" />
                                                                <p className="text-[10px] text-slate-400 font-bold italic tracking-tight">{scheme.requirements?.join(", ")}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-2">
                                                        <button
                                                            onClick={() => handleSelectScheme(scheme)}
                                                            className="p-3 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95"
                                                            title="Select for Application"
                                                        >
                                                            <Zap className="w-5 h-5" />
                                                        </button>
                                                        <a href={scheme.pdfUrl} target="_blank" className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-slate-100 transition-all flex items-center justify-center">
                                                            <ExternalLink className="w-4 h-4" />
                                                        </a>
                                                    </div>
                                                </div>
                                                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-500/5 rounded-full group-hover:bg-blue-500/10 transition-colors" />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        {isThinking && (
                            <div className="flex items-center gap-4 text-slate-400 animate-in fade-in slide-in-from-left-4 duration-500">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                                <span className="text-xs font-black uppercase tracking-[0.2em] font-mono text-blue-600/50">Agent is crawling portals...</span>
                            </div>
                        )}
                        <div ref={scrollRef} />
                    </div>

                    <div className="p-6 bg-white/40 border-t border-slate-100/50">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="E.g. Identify eligible schemes for a farmer with 2 acres land..."
                                className="w-full py-5 px-8 rounded-3xl bg-white border border-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all shadow-inner placeholder:text-slate-300"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            />
                            <button
                                onClick={handleSend}
                                className="absolute right-2.5 top-2.5 p-3 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/40 hover:scale-105 active:scale-90 transition-all group-focus-within:bg-indigo-600"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel: Execution Layer (Live Browser Simulation) */}
            <div className="w-1/2 flex flex-col gap-4">
                <div className="flex-1 glass-card rounded-[40px] border border-slate-900 bg-[#0a0c10] flex flex-col overflow-hidden shadow-2xl relative">
                    <div className="p-5 bg-slate-900/80 backdrop-blur-md flex items-center justify-between border-b border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <Terminal className="w-4 h-4 text-emerald-400" />
                            </div>
                            <span className="text-[11px] font-black text-white/40 uppercase tracking-[0.25em] font-mono">Execution Node: AG-CORE-01</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                                <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                                <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col relative overflow-hidden">
                        {!isApplying && executionLogs.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-16 text-slate-700">
                                <Globe className="w-20 h-20 mb-6 opacity-20 animate-pulse" />
                                <h3 className="text-lg font-black uppercase tracking-[0.3em] font-mono mb-2 opacity-30">Awaiting Signal</h3>
                                <p className="text-xs font-mono font-bold opacity-20">Select a scheme to deploy the autonomous operator</p>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col">
                                <div className="p-8 bg-slate-900/40 border-b border-white/5 relative group">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl px-6 py-3 flex items-center gap-3 shadow-inner">
                                            <Globe className="w-4 h-4 text-blue-400" />
                                            <span className="text-[10px] text-white/60 font-mono tracking-tight font-bold">https://portal.gov.in/v2/application/apply</span>
                                        </div>
                                        <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-black text-emerald-400 uppercase font-mono animate-pulse">Live SSL</div>
                                    </div>

                                    {/* Realistic Browser Simulation */}
                                    <div className="bg-white rounded-3xl p-10 space-y-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] scale-95 origin-top transition-all duration-1000 overflow-hidden border border-white/20 relative">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                                            <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${(currentStep / steps.length) * 100}%` }} />
                                        </div>

                                        <div className="flex items-center gap-5 mb-8 pb-6 border-b border-slate-50">
                                            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                                <Zap className="w-7 h-7 text-white" />
                                            </div>
                                            <div>
                                                <div className="h-4 w-48 bg-slate-200 rounded-full mb-3" />
                                                <div className="h-2 w-28 bg-slate-100 rounded-full" />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-8">
                                            {[
                                                { label: "Beneficiary Name", placeholder: profile?.name || "..." },
                                                { label: "Identity Number", placeholder: "7488-XXXX-XXXX" },
                                                { label: "Annual Income", placeholder: profile?.incomeRange || "..." },
                                                { label: "Present State", placeholder: profile?.state || "..." }
                                            ].map((field, i) => (
                                                <div key={i} className="space-y-3 relative">
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{field.label}</span>
                                                    <div className={clsx("h-14 w-full rounded-2xl border-2 transition-all duration-[800ms] flex items-center px-5 font-bold text-xs shadow-sm",
                                                        currentStep >= 4 && i <= currentStep - 4 ? "border-emerald-400 bg-emerald-50/50 text-emerald-700" : "border-slate-100 text-slate-300 bg-slate-50/50")}>
                                                        {currentStep >= 4 && i <= currentStep - 4 ? field.placeholder : "Awaiting input..."}
                                                        {currentStep >= 4 && i === currentStep - 4 && <MousePointer2 className="w-4 h-4 absolute right-[-4px] bottom-[-4px] text-blue-600 animate-pulse" />}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className={clsx("h-[4.5rem] w-full rounded-[2rem] transition-all duration-700 flex items-center justify-center gap-3 shadow-2xl overflow-hidden relative group",
                                            currentStep >= 8 ? "bg-emerald-500 scale-100" : "bg-slate-900 scale-[0.98]")}>
                                            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                            {currentStep >= 8 ? (
                                                <><ShieldCheck className="w-6 h-6 text-white" /> <span className="text-white font-black text-sm tracking-tight uppercase">Application Fulfilled Successfully</span></>
                                            ) : (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                                    <span className="text-white/40 font-bold text-xs uppercase tracking-widest font-mono">Filling form fields...</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 p-8 font-mono text-[10px] text-emerald-500/70 space-y-2 overflow-y-auto bg-black/40 custom-scrollbar-dark scroll-smooth">
                                    {executionLogs.map((log, i) => (
                                        <div key={i} className="flex gap-4 group">
                                            <span className="text-white/10 font-bold w-4 text-right">{i + 1}</span>
                                            <span className="text-white/20">│</span>
                                            <span className="flex-1 group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{log}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
