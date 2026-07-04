import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Globe,
  Image as ImageIcon,
  Send,
  X,
  Sparkles,
  Link as LinkIcon,
  AlertCircle,
  Loader2,
  ChevronDown
} from "lucide-react";
import { Session, Message, AVAILABLE_MODELS } from "../types";
import MarkdownRenderer from "./MarkdownRenderer";
import WelcomeScreen from "./WelcomeScreen";

interface ChatWindowProps {
  activeSession: Session | null;
  isGenerating: boolean;
  googleSearch: boolean;
  onToggleSearch: () => void;
  selectedModel: string;
  onChangeModel: (modelId: string) => void;
  onSendMessage: (text: string, imageBase64?: string, imageName?: string) => void;
  onToggleSidebar: () => void;
  hasApiKey: boolean;
  onSelectPrompt: (promptText: string) => void;
}

export default function ChatWindow({
  activeSession,
  isGenerating,
  googleSearch,
  onToggleSearch,
  selectedModel,
  onChangeModel,
  onSendMessage,
  onToggleSidebar,
  hasApiKey,
  onSelectPrompt,
}: ChatWindowProps) {
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, isGenerating]);

  // Click outside model dropdown to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowModelDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image must be smaller than 5MB");
        return;
      }
      setImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            setImageName("pasted-image.png");
            const reader = new FileReader();
            reader.onloadend = () => {
              setSelectedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
          }
        }
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedImage) return;

    onSendMessage(inputText, selectedImage || undefined, imageName || undefined);
    setInputText("");
    setSelectedImage(null);
    setImageName(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit(e);
    }
  };

  const activeModel = AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  return (
    <div className="flex flex-1 flex-col h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
      {/* Top Header */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/85 backdrop-blur-md px-4 md:px-6 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 transition-all active:scale-95 cursor-pointer"
            title="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Model Selector */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowModelDropdown(!showModelDropdown)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              <span>{activeModel.name}</span>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${showModelDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showModelDropdown && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 shadow-xl animate-fade-in z-50">
                {AVAILABLE_MODELS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => {
                      onChangeModel(model.id);
                      setShowModelDropdown(false);
                    }}
                    className={`flex w-full flex-col text-left rounded-xl p-3 transition-colors text-xs cursor-pointer ${
                      model.id === selectedModel
                        ? "bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40"
                    }`}
                  >
                    <span className="font-semibold text-sm mb-0.5">{model.name}</span>
                    <span className="text-slate-400 dark:text-slate-500 leading-normal">{model.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* API Key warning indicator */}
        {!hasApiKey && (
          <div className="flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 px-3.5 py-1 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-3.5 w-3.5" />
            <span className="font-medium">No API Key configured</span>
          </div>
        )}
      </header>

      {/* Main Chat Feed Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-6">
        {!activeSession || activeSession.messages.length === 0 ? (
          <WelcomeScreen onSelectPrompt={onSelectPrompt} />
        ) : (
          <div className="max-w-3xl mx-auto space-y-8 pb-32">
            {activeSession.messages.map((message) => {
              const isUser = message.sender === "user";
              return (
                <div
                  key={message.id}
                  className={`flex gap-4 md:gap-6 animate-fade-in ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {/* Avatar left side for Model */}
                  {!isUser && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}

                  {/* Message body */}
                  <div className={`flex flex-col max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
                    {/* Timestamp or Name */}
                    <div className="mb-1 text-xs text-slate-400 dark:text-slate-500 px-1">
                      {isUser ? "You" : "Gemini"} • {message.timestamp}
                    </div>

                    {/* Chat Bubble card */}
                    <div
                      className={`rounded-2xl px-5 py-4 shadow-sm leading-relaxed text-sm ${
                        isUser
                          ? "bg-emerald-600 text-white rounded-tr-none dark:bg-emerald-700"
                          : "bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none"
                      }`}
                    >
                      {/* Image Thumbnail inside bubble */}
                      {message.attachment && (
                        <div className="mb-3 overflow-hidden rounded-lg max-w-sm border border-slate-200 dark:border-slate-800">
                          <img
                            src={message.attachment}
                            alt={message.attachmentName || "Attachment"}
                            className="max-h-72 w-auto object-contain bg-slate-100 dark:bg-slate-900"
                          />
                        </div>
                      )}

                      {/* Message text / markdown rendering */}
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{message.text}</p>
                      ) : (
                        <MarkdownRenderer content={message.text} />
                      )}
                    </div>

                    {/* Grounding Search Sources */}
                    {!isUser && message.sources && message.sources.length > 0 && (
                      <div className="mt-3 w-full">
                        <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                          <Globe className="h-3 w-3" />
                          <span>Sources & Search Grounding</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {message.sources.map((source, idx) => (
                            <a
                              key={idx}
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700 text-xs px-3.5 py-1.5 text-slate-600 dark:text-slate-400 font-medium transition-all shadow-sm"
                            >
                              <LinkIcon className="h-3 w-3 text-emerald-500" />
                              <span className="truncate max-w-[180px]">{source.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Avatar right side for User */}
                  {isUser && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm border border-slate-300 dark:border-slate-700">
                      T
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI is thinking indicator */}
            {isGenerating && (
              <div className="flex gap-4 md:gap-6 items-start">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30 animate-pulse">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex flex-col space-y-2 max-w-[85%] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                    <span>Gemini is composing a reply...</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-full w-48 animate-pulse" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-full w-64 animate-pulse" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-full w-32 animate-pulse" />
                  </div>
                </div>
              </div>
            )}
            <div ref={feedEndRef} />
          </div>
        )}
      </div>

      {/* Floating Prompt Input Form container */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent dark:from-slate-900 dark:via-slate-900/95 p-4 md:p-6 z-10">
        <div className="max-w-3xl mx-auto">
          {/* Selected image thumbnail pre-flight preview */}
          {selectedImage && (
            <div className="flex items-center gap-3 p-3 mb-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit max-w-md animate-fade-in shadow-sm">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <img src={selectedImage} alt="Thumbnail" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {imageName}
                </div>
                <div className="text-[10px] text-slate-400">Ready to upload & analyze</div>
              </div>
              <button
                onClick={() => {
                  setSelectedImage(null);
                  setImageName(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Prompt Form */}
          <form
            onSubmit={handleFormSubmit}
            onPaste={handlePaste}
            className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-md focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all"
          >
            {/* Hidden Input File */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Gemini, attach images, or paste screenshots..."
              rows={2}
              className="w-full resize-none bg-transparent py-4 pl-4 pr-24 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none min-h-[56px]"
            />

            {/* Input Action Panel buttons on right bottom */}
            <div className="absolute right-3 bottom-3 flex items-center gap-2">
              {/* Google Search Grounding toggle */}
              <button
                type="button"
                onClick={onToggleSearch}
                className={`p-2 rounded-xl transition-all border cursor-pointer ${
                  googleSearch
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "bg-transparent border-transparent text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title={`${googleSearch ? "Disable" : "Enable"} live Google Search Grounding`}
              >
                <Globe className="h-4.5 w-4.5" />
              </button>

              {/* Attach Image Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-900 dark:hover:text-slate-300 transition-all border border-transparent cursor-pointer"
                title="Attach picture"
              >
                <ImageIcon className="h-4.5 w-4.5" />
              </button>

              {/* Submit send button */}
              <button
                type="submit"
                disabled={(!inputText.trim() && !selectedImage) || isGenerating}
                className="p-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 shadow-sm disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                title="Send message"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>

          {/* Subtitle footer description */}
          <div className="mt-2 text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            Google Search Grounding can provide real-time web facts. Check response details.
          </div>
        </div>
      </div>
    </div>
  );
}
