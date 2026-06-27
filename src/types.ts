export type BuildStatus = "idle" | "analyzing" | "analyzed" | "queued" | "building" | "success" | "failed";

export interface ProjectAnalysis {
  name: string;
  namespace: string;
  applicationId: string;
  compileSdk: number;
  minSdk: number;
  targetSdk: number;
  versionCode: number;
  versionName: string;
  kotlinVersion: string;
  gradleVersion: string;
  agpVersion: string;
  isCompose: boolean;
  dependencies: string[];
  permissions: string[];
  hasWrapper: boolean;
  warnings: string[];
  errors: string[];
  isSmoothOptimized?: boolean;
}

export interface BuildHistoryItem {
  id: string;
  name: string;
  packageName: string;
  version: string;
  size: string;
  buildTime: string;
  timestamp: number;
  status: "success" | "failed";
  githubUrl?: string;
  fileName?: string;
  favorite: boolean;
  logs: string[];
  errorDetails?: string;
  apkUrl?: string;
  isSmoothOptimized?: boolean;
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  pastelTheme: "pink" | "blue" | "purple" | "mint" | "peach" | "lavender" | "sky" | "coral" | "green";
  animations: boolean;
  notifications: boolean;
  language: "en" | "es" | "kr" | "jp";
}

export interface FixSuggestion {
  problem: string;
  why: string;
  fix: string;
  solution: string;
  command?: string;
}
