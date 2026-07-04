export interface Source {
  title: string;
  url: string;
}

export interface Message {
  id: string;
  sender: "user" | "model";
  text: string;
  timestamp: string;
  attachment?: string; // Base64 data URL
  attachmentName?: string;
  sources?: Source[];
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: string;
}

export type Theme = "light" | "dark";

export const AVAILABLE_MODELS = [
  { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", desc: "Superfast and multimodal for everyday tasks" },
  { id: "gemini-3.1-pro-preview", name: "Gemini 3.1 Pro (Preview)", desc: "Advanced reasoning, math, and code" },
];
