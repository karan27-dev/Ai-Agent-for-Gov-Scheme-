import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";

function Hero() {
    const [titleNumber, setTitleNumber] = useState(0);
    const titles = useMemo(
        () => ["Schemes", "योजनाएं", "திட்டங்கள்", "പദ്ധതികൾ", "ਸਕੀਮਾਂ"],
        []
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (titleNumber === titles.length - 1) {
                setTitleNumber(0);
            } else {
                setTitleNumber(titleNumber + 1);
            }
        }, 2000);
        return () => clearTimeout(timeoutId);
    }, [titleNumber, titles]);

    const callTitles = useMemo(
        () => ["Jump on a call", "कॉल पर जुड़ें", "அழைப்பில் இணையுங்கள்", "വിളിക്കുക", "ਕਾਲ 'ਤੇ ਜੁੜੋ"],
        []
    );

    return (
        <div className="w-full">
            <div className="container mx-auto">
                <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
                    <div>
                        <Button variant="secondary" size="sm" className="gap-4">
                            Read our launch article <MoveRight className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="flex gap-4 flex-col">
                        <h1 className="text-5xl md:text-7xl max-w-2xl tracking-tighter text-center font-regular">
                            <span className="text-white">Intelligent AI Agents</span>
                            <br />
                            <span className="text-white/70">for Government</span>
                            <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                                &nbsp;
                                {titles.map((title, index) => (
                                    <motion.span
                                        key={index}
                                        className="absolute font-semibold text-primary"
                                        initial={{ opacity: 0, y: 100 }}
                                        transition={{ type: "spring", stiffness: 50 }}
                                        animate={
                                            titleNumber === index
                                                ? {
                                                    y: 0,
                                                    opacity: 1,
                                                }
                                                : {
                                                    y: titleNumber > index ? -100 : 100,
                                                    opacity: 0,
                                                }
                                        }
                                    >
                                        {title}
                                    </motion.span>
                                ))}
                            </span>
                        </h1>

                        <p className="text-lg md:text-xl leading-relaxed tracking-tight text-white/60 max-w-2xl text-center">
                            Sylithe Agent is the next-generation AI assistant for Indian citizens.
                            We simplify government document handling, scheme discovery, and application tracking
                            with intelligent, localized support.
                        </p>
                    </div>
                    <div className="flex flex-row gap-3">
                        <Button size="lg" className="gap-4 w-64 relative overflow-hidden flex items-center justify-center" variant="outline">
                            <PhoneCall className="w-4 h-4 flex-shrink-0" />
                            <span className="relative h-full flex items-center justify-center w-full overflow-hidden">
                                {callTitles.map((title, index) => (
                                    <motion.span
                                        key={index}
                                        className="absolute whitespace-nowrap font-medium text-center inset-x-0"
                                        initial={{ opacity: 0, y: 40 }}
                                        transition={{ type: "spring", stiffness: 50 }}
                                        animate={
                                            titleNumber === index
                                                ? {
                                                    y: 0,
                                                    opacity: 1,
                                                }
                                                : {
                                                    y: titleNumber > index ? -40 : 40,
                                                    opacity: 0,
                                                }
                                        }
                                    >
                                        {title}
                                    </motion.span>
                                ))}
                            </span>
                        </Button>
                        <Button
                            size="lg"
                            className="gap-4 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                            onClick={() => window.location.href = "/language-select"}
                        >
                            Get Started <MoveRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export { Hero };
