export type Platform = "threads" | "instagram" | "x";
export type Sentiment = "positive" | "negative" | "neutral" | "mixed" | "uncertain";

export interface ResearchProject {
  id: string;
  name: string;
  description: string | null;
  status: "active" | "archived" | "draft";
  created_at: string;
}

export interface PlatformHealth {
  platform: Platform;
  configured: boolean;
  status: "connected" | "disconnected" | "not_configured" | "error";
  detail: string;
}

export interface SentimentSummary {
  label: Sentiment;
  count: number;
}
