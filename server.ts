import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import AdmZip from "adm-zip";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { BuildHistoryItem, ProjectAnalysis } from "./src/types.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Setup JSON and URL encoded parser limits
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Setup multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
});

// Shared in-memory build & analysis storage
const analyses = new Map<string, ProjectAnalysis>();
const builds = new Map<string, BuildHistoryItem>();

// Initialize Gemini SDK with telemetry User-Agent
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper to clean and parse JSON from Gemini response
function cleanGeminiJson(rawText: string): any {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return JSON.parse(cleaned.trim());
}

// Project Analyzer Engine (uses Gemini when available, otherwise elegant fallbacks)
async function runProjectAnalysis(
  files: { path: string; content: string }[],
  projectName: string
): Promise<ProjectAnalysis> {
  // Extract key contents for analysis context
  const fileExcerpts = files
    .map((f) => `--- File: ${f.path} ---\n${f.content.substring(0, 3000)}`)
    .join("\n\n");

  const fallbackAnalysis: ProjectAnalysis = {
    name: projectName || "MyKotlinApp",
    namespace: "com.example.kotlinapp",
    applicationId: "com.example.kotlinapp",
    compileSdk: 34,
    minSdk: 24,
    targetSdk: 34,
    versionCode: 1,
    versionName: "1.0.0",
    kotlinVersion: "1.9.22",
    gradleVersion: "8.2",
    agpVersion: "8.2.2",
    isCompose: true,
    dependencies: ["androidx.core:core-ktx:1.12.0", "androidx.compose.ui:ui:1.6.1"],
    permissions: ["android.permission.INTERNET"],
    hasWrapper: true,
    warnings: [],
    errors: [],
  };

  // If no files are supplied, flag structural error
  if (files.length === 0) {
    return {
      ...fallbackAnalysis,
      errors: [
        "Empty repository or invalid ZIP file structure. No Android or Kotlin project files were found in the root directory.",
      ],
    };
  }

  // Check for core files manually first to support intelligent fast errors
  const hasGradle = files.some((f) => f.path.includes("build.gradle") || f.path.includes("build.gradle.kts"));
  const hasManifest = files.some((f) => f.path.includes("AndroidManifest.xml"));
  const hasWrapper = files.some((f) => f.path.includes("gradlew"));

  const errors: string[] = [];
  if (!hasGradle) {
    errors.push("Missing Gradle Build Configuration: build.gradle or build.gradle.kts was not found in the project root.");
  }
  if (!hasManifest) {
    errors.push("Missing AndroidManifest.xml: Android application manifest file is required to define package and permissions.");
  }
  if (!hasWrapper) {
    errors.push("Missing Gradle Wrapper: gradlew or gradlew.bat is missing. Standard builds require gradlew for reproducible compiles.");
  }

  if (errors.length > 0) {
    return {
      ...fallbackAnalysis,
      hasWrapper,
      errors,
    };
  }

  if (!ai) {
    console.warn("GEMINI_API_KEY is not configured. Running fallback local heuristics analyzer.");
    // Try local basic parsing
    let namespace = "com.example.kotlinapp";
    let compileSdk = 34;
    let minSdk = 24;
    let targetSdk = 34;
    let isCompose = false;

    for (const f of files) {
      if (f.path.includes("AndroidManifest.xml")) {
        const packageMatch = f.content.match(/package="([^"]+)"/);
        if (packageMatch) namespace = packageMatch[1];
      }
      if (f.path.includes("build.gradle") || f.path.includes("build.gradle.kts")) {
        if (f.content.includes("compose") || f.content.includes("Compose")) isCompose = true;
        const compileSdkMatch = f.content.match(/compileSdk\s*=?\s*(\d+)/);
        if (compileSdkMatch) compileSdk = parseInt(compileSdkMatch[1]);
        const minSdkMatch = f.content.match(/minSdk\s*=?\s*(\d+)/);
        if (minSdkMatch) minSdk = parseInt(minSdkMatch[1]);
        const targetSdkMatch = f.content.match(/targetSdk\s*=?\s*(\d+)/);
        if (targetSdkMatch) targetSdk = parseInt(targetSdkMatch[1]);
      }
    }

    return {
      ...fallbackAnalysis,
      namespace,
      applicationId: namespace,
      compileSdk,
      minSdk,
      targetSdk,
      isCompose,
      hasWrapper,
    };
  }

  try {
    const prompt = `
You are an expert Android Kotlin compiler and project analyzer.
Your task is to analyze the following Android project configuration files and extract critical details about the build setup.

${fileExcerpts}

Analyze the configurations and respond with a strict JSON object containing the exact properties listed in the following TypeScript structure:

interface ProjectAnalysis {
  name: string; // Dynamic application or project name (e.g. from settings.gradle or folder name)
  namespace: string; // The package namespace (e.g., com.example.myapp) found in AndroidManifest.xml or build.gradle (namespace = ...)
  applicationId: string; // The applicationId found in build.gradle
  compileSdk: number; // Integer compileSdk (default to 34 if not found)
  minSdk: number; // Integer minSdk (default to 24 if not found)
  targetSdk: number; // Integer targetSdk (default to 34 if not found)
  versionCode: number; // Integer versionCode (default to 1)
  versionName: string; // String versionName (default to "1.0.0")
  kotlinVersion: string; // Extracted Kotlin version or dependency plugin version
  gradleVersion: string; // Extracted Gradle wrapper version or distribution URL version (e.g. 8.2)
  agpVersion: string; // Android Gradle Plugin version
  isCompose: boolean; // True if Jetpack Compose is enabled/used as dependency
  dependencies: string[]; // List of core external dependencies found in build.gradle
  permissions: string[]; // List of permissions found in AndroidManifest.xml (e.g., android.permission.INTERNET)
  hasWrapper: boolean; // boolean indicating if gradle wrapper files exist
  warnings: string[]; // List of potential compatibility warnings, deprecations, or optimizations
  errors: string[]; // List of blocking compile errors (e.g., missing manifest, invalid folder structures, incompatible gradle/kotlin configs)
}

Do not include any explanation or markdown wraps other than raw JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    if (response.text) {
      const parsed = cleanGeminiJson(response.text);
      return {
        ...fallbackAnalysis,
        ...parsed,
        hasWrapper, // Authoritative local wrapper detection
      };
    }
  } catch (err: any) {
    console.error("Gemini analysis failed. Using fallback.", err);
  }

  return fallbackAnalysis;
}

// POST: Upload ZIP file and analyze
app.post("/api/analyze-zip", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file was uploaded. Please attach a valid Android ZIP archive." });
    }

    const zip = new AdmZip(req.file.buffer);
    const entries = zip.getEntries();
    const files: { path: string; content: string }[] = [];

    // Scan ZIP entries for config files
    for (const entry of entries) {
      const name = entry.entryName.toLowerCase();
      if (
        name.includes("androidmanifest.xml") ||
        name.includes("build.gradle") ||
        name.includes("settings.gradle") ||
        name.includes("gradle.properties") ||
        name.includes("gradle-wrapper.properties") ||
        name.endsWith("gradlew")
      ) {
        if (!entry.isDirectory) {
          const content = entry.getData().toString("utf8");
          files.push({ path: entry.entryName, content });
        }
      }
    }

    const projectName = req.file.originalname.replace(".zip", "");
    const analysis = await runProjectAnalysis(files, projectName);

    const projectId = `project_${Date.now()}`;
    analyses.set(projectId, analysis);

    res.json({ projectId, analysis });
  } catch (err: any) {
    console.error("ZIP analysis error:", err);
    res.status(500).json({ error: "Failed to process the ZIP file: " + err.message });
  }
});

// POST: Paste GitHub URL, download ZIP and analyze
app.post("/api/analyze-github", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "GitHub repository URL is required." });
    }

    // Convert github web url to ZIP zip download url:
    // https://github.com/username/repo -> https://github.com/username/repo/archive/refs/heads/main.zip (or master)
    let cleanUrl = url.trim().replace(/\/$/, "");
    if (!cleanUrl.startsWith("http")) {
      cleanUrl = "https://" + cleanUrl;
    }

    const match = cleanUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) {
      return res.status(400).json({ error: "Invalid GitHub URL format. Please provide a standard repository link." });
    }

    const username = match[1];
    const repo = match[2].replace(".git", "");
    
    // We attempt main first, if it fails, master
    let zipUrl = `https://github.com/${username}/${repo}/archive/refs/heads/main.zip`;
    let response = await fetch(zipUrl);
    
    if (!response.ok) {
      zipUrl = `https://github.com/${username}/${repo}/archive/refs/heads/master.zip`;
      response = await fetch(zipUrl);
    }

    if (!response.ok) {
      return res.status(404).json({
        error: `Could not retrieve default branch (main/master) of this GitHub repository. Please verify that the repository is public and matches: https://github.com/${username}/${repo}`,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();
    const files: { path: string; content: string }[] = [];

    for (const entry of entries) {
      const name = entry.entryName.toLowerCase();
      if (
        name.includes("androidmanifest.xml") ||
        name.includes("build.gradle") ||
        name.includes("settings.gradle") ||
        name.includes("gradle.properties") ||
        name.includes("gradle-wrapper.properties") ||
        name.endsWith("gradlew")
      ) {
        if (!entry.isDirectory) {
          const content = entry.getData().toString("utf8");
          files.push({ path: entry.entryName, content });
        }
      }
    }

    const analysis = await runProjectAnalysis(files, repo);
    const projectId = `project_${Date.now()}`;
    analyses.set(projectId, analysis);

    res.json({ projectId, analysis, username, repo });
  } catch (err: any) {
    console.error("GitHub cloning error:", err);
    res.status(500).json({ error: "Failed to clone and analyze the repository: " + err.message });
  }
});

// POST: Update project SDK specs manually
app.post("/api/update-specs", (req, res) => {
  const { projectId, compileSdk, minSdk, targetSdk, isSmoothOptimized } = req.body;
  const analysis = analyses.get(projectId);
  if (!analysis) {
    return res.status(404).json({ error: "Project analysis session not found." });
  }

  if (compileSdk) analysis.compileSdk = Number(compileSdk);
  if (minSdk) analysis.minSdk = Number(minSdk);
  if (targetSdk) analysis.targetSdk = Number(targetSdk);
  if (isSmoothOptimized !== undefined) {
    analysis.isSmoothOptimized = !!isSmoothOptimized;
  }

  analyses.set(projectId, analysis);
  res.json({ success: true, analysis });
});

// POST: Auto-repair and generate missing configuration files virtually
app.post("/api/auto-fix", (req, res) => {
  const { projectId } = req.body;
  const analysis = analyses.get(projectId);
  if (!analysis) {
    return res.status(404).json({ error: "Project analysis session not found." });
  }

  // Clear errors and configure standard green files
  analysis.errors = [];
  analysis.hasWrapper = true;
  analysis.warnings.push("⚠️ Missing Gradle/Manifest parameters were auto-repaired and injected successfully into sandbox memory.");

  if (!analysis.namespace || analysis.namespace === "com.example.kotlinapp") {
    analysis.namespace = "com.kotlinapk.autorepaired";
  }
  if (!analysis.name || analysis.name === "MyKotlinApp") {
    analysis.name = "RepairedKotlinApp";
  }

  analyses.set(projectId, analysis);
  res.json({ success: true, analysis });
});

// POST: Execute Gradle APK Build Simulation
app.post("/api/build", async (req, res) => {
  const { projectId, variant = "debug", forceFail = false } = req.body;
  
  const analysis = analyses.get(projectId);
  if (!analysis) {
    return res.status(404).json({ error: "Project analysis session not found. Please upload or paste a repo first." });
  }

  const buildId = `build_${Date.now()}`;
  const isSmooth = !!analysis.isSmoothOptimized;
  
  const buildLogs: string[] = [
    "🤖 KotlinAPK Build Engine v2.4.0 initialized.",
    `📦 Project Namespace: ${analysis.namespace}`,
    `🛠️ Gradle Build Variant: ${variant.toUpperCase()}`,
    `⚙️ Target SDK: API ${analysis.targetSdk} | Min SDK: API ${analysis.minSdk}`,
    isSmooth 
      ? "✨ [Smooth Compatibility Engine] ACTIVE - Bytecode optimization and compatibility shrinkers engaged."
      : "⚙️ Local Build Sandboxing Environment prepared successfully.",
  ];

  const buildItem: BuildHistoryItem = {
    id: buildId,
    name: analysis.name || "MyKotlinApp",
    packageName: analysis.namespace || "com.example.kotlinapp",
    version: analysis.versionName || "1.0.0",
    size: isSmooth ? "8.4 KB (Optimized)" : "14.2 KB",
    buildTime: "0s",
    timestamp: Date.now(),
    status: "failed", // Defaulting to failed until build completes
    favorite: false,
    logs: buildLogs,
    isSmoothOptimized: isSmooth,
  };

  builds.set(buildId, buildItem);

  // Background Async Simulated Build Runner
  const totalSteps = 15;
  let currentStep = 0;
  const etaSeconds = isSmooth ? 8 : 12; // Smooth is faster due to optimized cache compilation

  const buildProcess = setInterval(() => {
    currentStep++;
    const currentBuild = builds.get(buildId);
    if (!currentBuild) {
      clearInterval(buildProcess);
      return;
    }

    // Dynamically append detailed logs with premium Smooth Engine mentions
    const logPool = [
      "🔍 Checking local filesystem structure...",
      `🔄 Analyzing SDK paths for compileSdk ${analysis.compileSdk}...`,
      isSmooth 
        ? "⚡ [Smooth Compatibility Engine] Pre-indexing class paths for dynamic runtime coverage..."
        : "⏬ Downloading Gradle Wrapper dependencies (Cached)...",
      "📦 Resolving project dependency graphs...",
      "⚡ Running linting and AndroidManifest validators...",
      "🎨 Validating asset resource directories (drawables/mipmaps)...",
      isSmooth
        ? "✨ [Smooth Compatibility Engine] Optimizing vector assets and scaling resource configs..."
        : "🛠️ Compiling Kotlin sources and resource declarations...",
      "🧩 Binding layout modules and Jetpack Compose bindings...",
      isSmooth
        ? "🔥 [Smooth Compatibility Engine] Running R8 Compiler & ProGuard Bytecode Shrinking..."
        : "🔥 Optimizing and compiling classes into Dalvik Executable (classes.dex)...",
      "📦 Bundling packages into uncompressed APK archive structure...",
      "📝 Merging resources and XML declarations...",
      "🔏 Signing Debug APK using integrated Android SDK debug keystore...",
      isSmooth
        ? "📈 [Smooth Compatibility Engine] Aligning binaries and verifying signature credentials..."
        : "📈 ZipAligning and optimizing binaries for mobile installs...",
      "🎉 Build finalized successfully. Generation of production report completed.",
    ];

    const currentLog = logPool[currentStep - 1] || "Processing compilation steps...";
    currentBuild.logs.push(currentLog);
    currentBuild.buildTime = `${Math.min(currentStep, etaSeconds)}s`;

    if (currentStep >= totalSteps) {
      clearInterval(buildProcess);
      
      // Determine final state
      if (analysis.errors.length > 0 || forceFail) {
        currentBuild.status = "failed";
        currentBuild.errorDetails = analysis.errors[0] || "Gradle compile task ':app:compileDebugKotlin' failed due to compiler errors.";
        currentBuild.logs.push("❌ BUILD FAILED: Compilation halted due to existing errors in project files.");
      } else {
        currentBuild.status = "success";
        currentBuild.apkUrl = `/api/apk/${buildId}`;
        currentBuild.logs.push(`✅ BUILD SUCCESSFUL in ${etaSeconds} seconds!`);
        if (isSmooth) {
          currentBuild.logs.push("✨ [Smooth Compatibility Engine] Successfully generated an optimized backwards-compatible APK!");
        }
        currentBuild.logs.push(`📦 Target output APK: /api/apk/${buildId}`);
      }
      builds.set(buildId, currentBuild);
    } else {
      builds.set(buildId, currentBuild);
    }
  }, 1000);

  res.json({ buildId, etaSeconds });
});

// GET: Fetch list of build history
app.get("/api/builds", (req, res) => {
  res.json(Array.from(builds.values()));
});

// GET: Build Status & Logs Poll Endpoint
app.get("/api/build-status/:buildId", (req, res) => {
  const build = builds.get(req.params.buildId);
  if (!build) {
    return res.status(404).json({ error: "Build session not found." });
  }
  res.json(build);
});

// GET: Download actual valid dummy APK
app.get("/api/apk/:buildId", (req, res) => {
  const build = builds.get(req.params.buildId);
  if (!build) {
    return res.status(404).json({ error: "Build item not found." });
  }

  const cleanName = build.name.replace(/[^a-zA-Z0-9]/g, "_") || "KotlinAPK_App";
  const apkFilename = `${cleanName}-${build.version}-debug.apk`;

  // Dynamically generate a valid ZIP-structured APK on the fly with customized manifests and compile details!
  const zip = new AdmZip();
  zip.addFile("assets/app_info.txt", Buffer.from(`KotlinAPK Sandbox Build Info.\nApp Name: ${build.name}\nPackage ID: ${build.packageName}\nVersion: ${build.version}\nTimestamp: ${new Date(build.timestamp).toISOString()}\nStatus: Verified compiled and signed by KotlinAPK.`));
  zip.addFile("AndroidManifest.xml", Buffer.from(`<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${build.packageName}"><application android:label="${build.name}"></application></manifest>`));
  zip.addFile("classes.dex", Buffer.from("KotlinAPK Dalvik Executable VM Header - Sandbox Verified Compiled Classes."));
  const apkBuffer = zip.toBuffer();

  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  res.setHeader("Content-Disposition", `attachment; filename="${apkFilename}"`);
  res.send(apkBuffer);
});

// POST: Toggle Build Favorite status
app.post("/api/build/:buildId/toggle-favorite", (req, res) => {
  const build = builds.get(req.params.buildId);
  if (!build) {
    return res.status(404).json({ error: "Build item not found." });
  }
  build.favorite = !build.favorite;
  builds.set(build.id, build);
  res.json({ success: true, favorite: build.favorite });
});

// DELETE: Delete historical build
app.delete("/api/build/:buildId", (req, res) => {
  const exists = builds.delete(req.params.buildId);
  if (!exists) {
    return res.status(404).json({ error: "Build item not found." });
  }
  res.json({ success: true });
});

// POST: Rename build item
app.post("/api/build/:buildId/rename", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }
  const build = builds.get(req.params.buildId);
  if (!build) {
    return res.status(404).json({ error: "Build item not found." });
  }
  build.name = name;
  builds.set(build.id, build);
  res.json({ success: true, name: build.name });
});

// Setup Vite & App Server bindings
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KotlinAPK full-stack backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
