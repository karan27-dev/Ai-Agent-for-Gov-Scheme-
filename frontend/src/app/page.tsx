"use client";
import Link from "next/link";
import { ArrowRight, Zap, Shield, BrainCircuit, Globe2, ChevronRight } from "lucide-react";
import { HeroSection } from "@/components/ui/hero-section-with-smooth-bg-shader";
import { Hero } from "@/components/ui/animated-hero";

const features = [
    { icon: Globe2, title: "Auto-Discovers Schemes", desc: "Agent crawls 2000+ central & state portals daily and indexes live scheme data." },
    { icon: BrainCircuit, title: "AI Eligibility Engine", desc: "LLM + rule-engine matches your profile to schemes with confidence scores and plain-English reasoning." },
    { icon: Zap, title: "Auto-Applies For You", desc: "Headless browser automation fills forms & submits applications without manual effort." },
    { icon: Shield, title: "OCR Document Validation", desc: "Upload once, AI extracts fields, validates, and maps to all scheme requirements." },
];

const stats = [
    { value: "2,400+", label: "Schemes Tracked" },
    { value: "₹18L", label: "Avg. Benefit Unlocked" },
    { value: "94%", label: "Eligibility Accuracy" },
    { value: "48h", label: "Avg. Application Time" },
];

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-bg-primary overflow-hidden">
            <HeroSection
                colors={["#00d4aa", "#0080ff", "#72b9bb", "#b5d9d9", "#8cc5b8"]}
                onButtonClick={() => window.location.href = "/language-select"}
            >
                <div className="relative z-10 w-full">
                    <Hero />
                </div>
            </HeroSection>

            {/* Features Section - Dark Theme */}
            <div className="py-24 bg-bg-primary relative z-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-sm font-bold text-primary uppercase tracking-widest font-mono mb-4">Core Intelligence</h2>
                        <h3 className="text-4xl font-bold text-white tracking-tight">Everything you need for scheme mastery</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, i) => (
                            <div key={i} className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all group">
                                <div className="p-3 rounded-2xl bg-primary/20 border border-primary/30 w-fit mb-6 group-hover:bg-primary transition-colors">
                                    <feature.icon className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                                </div>
                                <h4 className="text-xl font-bold text-white mb-3 tracking-tight">{feature.title}</h4>
                                <p className="text-white/60 leading-relaxed font-medium">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Stats Section - Dark Theme */}
            <div className="py-24 bg-bg-primary/50 relative z-10 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center">
                                <p className="text-5xl font-bold text-primary font-mono tracking-tighter mb-2">{stat.value}</p>
                                <p className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA Section - Dark Theme */}
            <div className="py-24 bg-primary relative z-10">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-4xl font-bold text-white tracking-tight mb-8">Ready to unlock your government benefits?</h2>
                    <button
                        onClick={() => window.location.href = "/language-select"}
                        className="px-10 py-5 rounded-full bg-white text-primary font-bold hover:bg-slate-50 transition-all shadow-2xl text-lg inline-flex items-center gap-2"
                    >
                        Get Started <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
