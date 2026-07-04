import React, { useState } from "react";
import { Plus, MessageSquare, Trash2, Sun, Moon, Sparkles, LogOut, ChevronLeft, Menu } from "lucide-react";
import { Session, Theme } from "../types";

interface SidebarProps {
  sessions: Session[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
  onDeleteSession: (id: string) => void;
  onClearSessions: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  userEmail?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  onClearSessions,
  theme,
  onToggleTheme,
  userEmail = "taufiqueraza6363@gmail.com",
  isOpen,
  onClose,
}: SidebarProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div
      className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 dark:bg-emerald-500 shadow-sm">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            Gemini Assistant
          </span>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white md:hidden"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-4 py-2">
        <button
          onClick={() => {
            onCreateSession();
            if (window.innerWidth < 768) onClose();
          }}
          className="flex w-full items-center gap-3 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 px-5 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/75 dark:hover:bg-emerald-900/60 hover:shadow-sm transition-all duration-200 active:scale-98 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Recent Chats Section */}
      <div className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        <div className="px-4 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Recent Chats
        </div>
        {sessions.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-400 dark:text-slate-500">
            No recent sessions
          </div>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                className={`group flex items-center justify-between rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-slate-200/80 dark:bg-slate-800/80 text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <button
                  onClick={() => {
                    onSelectSession(session.id);
                    if (window.innerWidth < 768) onClose();
                  }}
                  className="flex flex-1 items-center gap-3 overflow-hidden text-left"
                >
                  <MessageSquare className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                  <span className="truncate pr-2">{session.title}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-slate-300/40 dark:hover:bg-slate-800/40 transition-all cursor-pointer"
                  title="Delete chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Actions & Configuration */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-2 bg-slate-100/30 dark:bg-slate-950/30">
        {/* Toggle Theme */}
        <button
          onClick={onToggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          {theme === "light" ? (
            <>
              <Moon className="h-4.5 w-4.5 text-slate-500" />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun className="h-4.5 w-4.5 text-amber-500" />
              <span>Light Mode</span>
            </>
          )}
        </button>

        {/* Clear History */}
        {sessions.length > 0 && (
          <button
            onClick={() => {
              if (confirmClear) {
                onClearSessions();
                setConfirmClear(false);
              } else {
                setConfirmClear(true);
                setTimeout(() => setConfirmClear(false), 3000);
              }
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              confirmClear
                ? "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/40"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Trash2 className={`h-4.5 w-4.5 ${confirmClear ? 'text-rose-500' : 'text-slate-500'}`} />
            <span>{confirmClear ? "Click again to confirm" : "Clear All Chats"}</span>
          </button>
        )}

        {/* Profile Footer */}
        <div className="flex items-center gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 mt-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-sm border border-emerald-200 dark:border-emerald-900">
            {userEmail.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
              User Account
            </div>
            <div className="truncate text-[10px] text-slate-400 dark:text-slate-500">
              {userEmail}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
