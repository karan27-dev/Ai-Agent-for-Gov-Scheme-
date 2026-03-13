"use client";

import { HeroSection } from "@/components/ui/hero-section-with-smooth-bg-shader";
import { Languages, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

export default function LanguageSelect() {
    const { language, setLanguage } = useLanguage();
    const t = translations[language].languageSelect;

    return (
        <HeroSection colors={["#00d4aa", "#0080ff", "#72b9bb", "#b5d9d9", "#8cc5b8"]}>
            <div className="relative z-10 w-full max-w-2xl mx-auto py-12 px-6 text-center">
                <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-8 backdrop-blur-xl animate-scale-in">
                    <Languages className="w-8 h-8 text-white" />
                </div>

                <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">{t.title}</h1>
                <p className="text-white/70 text-lg mb-12">{t.desc}</p>

                <div className="grid md:grid-cols-2 gap-8">
                    <Link
                        href="/onboarding"
                        onClick={() => setLanguage("en")}
                        className="group relative overflow-hidden px-10 py-12 rounded-[40px] bg-white/5 border border-white/10 hover:border-white/40 transition-all backdrop-blur-3xl text-left hover:scale-[1.05] hover:bg-white/10 animate-slide-up shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
                        style={{ animationDelay: "100ms" }}
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-30 transition-opacity">
                            <span className="text-6xl font-black">EN</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white mb-3">English</h3>
                        <p className="text-white/40 text-sm mb-8 font-medium leading-relaxed">{t.englishDesc}</p>
                        <div className="flex items-center gap-2 text-accent-teal font-bold uppercase tracking-widest text-xs">
                            Select Language <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                        </div>
                    </Link>

                    <Link
                        href="/onboarding"
                        onClick={() => setLanguage("hi")}
                        className="group relative overflow-hidden px-10 py-12 rounded-[40px] bg-white/5 border border-white/10 hover:border-white/40 transition-all backdrop-blur-3xl text-left hover:scale-[1.05] hover:bg-white/10 animate-slide-up shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
                        style={{ animationDelay: "200ms" }}
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-30 transition-opacity">
                            <span className="text-6xl font-black">हिं</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white mb-3">हिंदी (Hindi)</h3>
                        <p className="text-white/40 text-sm mb-8 font-medium leading-relaxed">{t.hindiDesc}</p>
                        <div className="flex items-center gap-2 text-accent-teal font-bold uppercase tracking-widest text-xs">
                            भाषा चुनें <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                        </div>
                    </Link>
                </div>

                <p className="text-[10px] text-white/40 mt-16 uppercase tracking-widest font-mono">
                    Localized Agent Interface · Multi-lingual Support
                </p>
            </div>
        </HeroSection>
    );
}
