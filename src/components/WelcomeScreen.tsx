import React from "react";
import { Sparkles, Mail, Code, Lightbulb, MessageSquare, ArrowRight } from "lucide-react";

interface WelcomeScreenProps {
  onSelectPrompt: (promptText: string) => void;
  userName?: string;
}

interface PromptCard {
  text: string;
  category: string;
  icon: React.ReactNode;
}

export default function WelcomeScreen({ onSelectPrompt, userName = "Taufique" }: WelcomeScreenProps) {
  const suggestions: PromptCard[] = [
    {
      text: "Explain standard React state hooks to a total beginner.",
      category: "Explanation",
      icon: <Sparkles className="h-5 w-5 text-emerald-500" />,
    },
    {
      text: "Draft an elegant invitation email for a tech product launch conference.",
      category: "Writing",
      icon: <Mail className="h-5 w-5 text-blue-500" />,
    },
    {
      text: "Write a TypeScript helper function to deeply clone a complex object.",
      category: "Coding",
      icon: <Code className="h-5 w-5 text-purple-500" />,
    },
    {
      text: "Brainstorm 5 unique, catchy brand names for an organic coffee business.",
      category: "Creative",
      icon: <Lightbulb className="h-5 w-5 text-amber-500" />,
    },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 max-w-4xl mx-auto w-full text-center">
      {/* Animated Greeting */}
      <div className="animate-fade-in space-y-3 mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-indigo-600 dark:from-emerald-400 dark:via-teal-400 dark:to-indigo-400 bg-clip-text text-transparent">
            Hello, {userName}
          </span>
        </h1>
        <p className="text-xl md:text-2xl font-semibold text-slate-400 dark:text-slate-500 max-w-lg mx-auto leading-relaxed">
          How can I help you bring your ideas to life today?
        </p>
      </div>

      {/* Suggested Prompts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {suggestions.map((card, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(card.text)}
            className="group flex flex-col justify-between items-start text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:shadow-md transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-start justify-between w-full mb-3">
              <span className="text-xs font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                {card.category}
              </span>
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/40 transition-colors">
                {card.icon}
              </div>
            </div>
            
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed mb-4">
              {card.text}
            </p>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              <span>Ask assistant</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        ))}
      </div>

      {/* Trust & Policy Note */}
      <div className="mt-12 text-xs text-slate-400 dark:text-slate-600 max-w-sm">
        Responses are powered by the Gemini 3.5 Flash model with Search Grounding capabilities enabled.
      </div>
    </div>
  );
}
