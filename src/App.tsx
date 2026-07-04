import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import { Session, Message, Theme } from "./types";

export default function App() {
  // --- Persistent Root States ---
  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem("gemini_sessions");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return localStorage.getItem("gemini_active_session_id") || "";
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("gemini_theme");
    return (saved as Theme) || "light";
  });

  const [googleSearch, setGoogleSearch] = useState<boolean>(() => {
    const saved = localStorage.getItem("gemini_google_search");
    return saved ? JSON.parse(saved) : false;
  });

  const [selectedModel, setSelectedModel] = useState<string>(() => {
    return localStorage.getItem("gemini_selected_model") || "gemini-3.5-flash";
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  // --- LocalStorage Sync ---
  useEffect(() => {
    localStorage.setItem("gemini_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("gemini_active_session_id", activeSessionId);
  }, [activeSessionId]);

  useEffect(() => {
    localStorage.setItem("gemini_google_search", JSON.stringify(googleSearch));
  }, [googleSearch]);

  useEffect(() => {
    localStorage.setItem("gemini_selected_model", selectedModel);
  }, [selectedModel]);

  // --- Theme Controller ---
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("gemini_theme", theme);
  }, [theme]);

  // --- API Key Check ---
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        setHasApiKey(data.hasApiKey);
      })
      .catch((err) => {
        console.error("Failed to check backend configuration:", err);
      });
  }, []);

  // --- Sidebar width handling for auto responsiveness ---
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    handleResize(); // run on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleCreateSession = (initialTitle: string = "New Chat") => {
    const newId = crypto.randomUUID();
    const newSession: Session = {
      id: newId,
      title: initialTitle,
      messages: [],
      model: selectedModel,
      createdAt: new Date().toLocaleDateString(),
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    return newSession;
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      const remaining = sessions.filter((s) => s.id !== id);
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].id);
      } else {
        setActiveSessionId("");
      }
    }
  };

  const handleClearSessions = () => {
    setSessions([]);
    setActiveSessionId("");
  };

  const formatTime = () => {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSendMessage = async (text: string, imageBase64?: string, imageName?: string) => {
    let currentSession = sessions.find((s) => s.id === activeSessionId);
    
    // Create new session on-the-fly if none is active
    if (!currentSession) {
      // Auto-name title from prompt
      const autoTitle = text.trim() 
        ? text.substring(0, 26) + (text.length > 26 ? "..." : "")
        : "Image Chat";
      currentSession = handleCreateSession(autoTitle);
    } else if (currentSession.messages.length === 0 && text.trim()) {
      // Auto-update first empty session title based on prompt
      const autoTitle = text.substring(0, 26) + (text.length > 26 ? "..." : "");
      setSessions((prev) =>
        prev.map((s) => (s.id === currentSession!.id ? { ...s, title: autoTitle } : s))
      );
    }

    const newUserMsg: Message = {
      id: crypto.randomUUID(),
      sender: "user",
      text: text,
      timestamp: formatTime(),
      attachment: imageBase64,
      attachmentName: imageName,
    };

    // Optimistically update UI
    const updatedMessages = [...currentSession.messages, newUserMsg];
    setSessions((prev) =>
      prev.map((s) => (s.id === currentSession!.id ? { ...s, messages: updatedMessages } : s))
    );

    setIsGenerating(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
          model: selectedModel,
          googleSearch: googleSearch,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate AI response.");
      }

      const aiReplyMsg: Message = {
        id: crypto.randomUUID(),
        sender: "model",
        text: data.reply,
        timestamp: formatTime(),
        sources: data.sources,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSession!.id ? { ...s, messages: [...updatedMessages, aiReplyMsg] } : s
        )
      );
    } catch (err: any) {
      console.error("Chat generation failed:", err);
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        sender: "model",
        text: `⚠️ **Error generating reply**\n\n${
          err.message || "An unexpected error occurred. Please check your backend connection."
        }\n\n*Make sure your GEMINI_API_KEY is properly saved in the **Secrets** panel.*`,
        timestamp: formatTime(),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSession!.id ? { ...s, messages: [...updatedMessages, errorMsg] } : s
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectPrompt = (promptText: string) => {
    handleSendMessage(promptText);
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-900 font-sans text-slate-800 dark:text-slate-100">
      {/* Sidebar Navigation */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onCreateSession={() => handleCreateSession()}
        onDeleteSession={handleDeleteSession}
        onClearSessions={handleClearSessions}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Backdrop overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Main Chat Workspace */}
      <div className="flex flex-1 flex-col md:pl-72 h-full w-full">
        <ChatWindow
          activeSession={activeSession}
          isGenerating={isGenerating}
          googleSearch={googleSearch}
          onToggleSearch={() => setGoogleSearch(!googleSearch)}
          selectedModel={selectedModel}
          onChangeModel={setSelectedModel}
          onSendMessage={handleSendMessage}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          hasApiKey={hasApiKey}
          onSelectPrompt={handleSelectPrompt}
        />
      </div>
    </div>
  );
}
