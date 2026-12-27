import fs from "fs";
import path from "path";
import { CODING_PROBLEMS, ProblemDefinition, getProblemBySlug } from "@/data/problems";
import { GUIDED_PROJECTS, GuidedProject, getGuidedProject } from "@/data/guided-projects";
import { RESEARCH_PAPERS, ResearchPaper, getPaperBySlug } from "@/data/papers";
import { SYSTEM_DESIGN_TOPICS, SystemDesignTopic, getSystemDesignTopic } from "@/data/system-design";

const CURRICULUM_ROOT = path.join(process.cwd(), "curriculum");

export interface LabDefinition {
  slug: string;
  title: string;
  subtitle: string;
  rosDistro: string;
  simulator: string;
  foxglovePort: number;
  codespacesUrl: string;
  topics: string[];
  devcontainerJson: string;
}

function safeReadFile(filePath: string): string | null {
  try {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, "utf8");
    }
  } catch {
    // ignore read errors
  }
  return null;
}

function safeReadJson<T>(filePath: string): T | null {
  const raw = safeReadFile(filePath);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getProblemSlugs(): string[] {
  const baseSlugs = CODING_PROBLEMS.map((p) => p.slug);
  return Array.from(new Set([...baseSlugs, "so3-rodrigues-rotation"]));
}

export function loadProblemContent(slug: string): ProblemDefinition {
  const resolvedSlug =
    slug === "so3-rodrigues-rotation" ? "rodrigues-rotation-formula" : slug;
  const base = getProblemBySlug(resolvedSlug);

  const dir = path.join(CURRICULUM_ROOT, "problems", slug);
  const meta = safeReadJson<Partial<ProblemDefinition>>(path.join(dir, "meta.json"));
  const starterPy = safeReadFile(path.join(dir, "starter.py"));

  if (!meta && !starterPy) {
    return base;
  }

  return {
    ...base,
    slug,
    title: meta?.title ?? base.title,
    track: meta?.track ?? base.track,
    difficulty: meta?.difficulty ?? base.difficulty,
    starterCode: starterPy ?? base.starterCode,
  };
}

export function getProjectSlugs(): string[] {
  const base = Object.keys(GUIDED_PROJECTS);
  return Array.from(
    new Set([
      ...base,
      "warehouse-logistics-2d",
      "differential-drive-vision",
      "autonomous-vehicle-stack",
      "amcl-warehouse-localization",
      "manipulator-control",
      "3d-perception-point-clouds",
      "quadruped-rl",
      "ros2-gazebo-systems",
      "sim-to-real-engineering",
    ])
  );
}

export function loadProjectContent(slug: string): GuidedProject {
  const base = getGuidedProject(slug);
  const dir = path.join(CURRICULUM_ROOT, "projects", slug);
  const meta = safeReadJson<Partial<GuidedProject>>(path.join(dir, "project.json"));

  if (!meta) return base;
  return {
    ...base,
    slug,
    title: meta.title ?? base.title,
    difficulty: meta.difficulty ?? base.difficulty,
    stack: meta.stack ?? base.stack,
  };
}

export function getPaperSlugs(): string[] {
  return RESEARCH_PAPERS.map((p) => p.slug);
}

export function loadPaperContent(slug: string): ResearchPaper {
  const base = getPaperBySlug(slug);
  const dir = path.join(CURRICULUM_ROOT, "papers", slug);
  const meta = safeReadJson<Partial<ResearchPaper>>(path.join(dir, "paper.json"));
  if (!meta) return base;
  return {
    ...base,
    ...meta,
    slug,
  };
}

export function getSystemDesignSlugs(): string[] {
  const base = SYSTEM_DESIGN_TOPICS.map((t) => t.slug);
  return Array.from(new Set([...base, "warehouse-amr-architecture"]));
}

export function loadSystemDesignContent(slug: string): SystemDesignTopic {
  const mappedSlug =
    slug === "warehouse-amr-architecture" ? "warehouse-amr-fleet" : slug;
  const base = getSystemDesignTopic(mappedSlug);
  const md = safeReadFile(
    path.join(CURRICULUM_ROOT, "system-design", `${slug}.md`)
  );
  if (!md) return base;

  const body = md.replace(/^---[\s\S]*?---\s*/, "").trim();
  if (!body) return base;
  return {
    ...base,
    slug,
    summary: body,
  };
}

export function loadLabContent(slug = "go-chase-it-ros2"): LabDefinition {
  const dir = path.join(CURRICULUM_ROOT, "labs", slug);
  const meta = safeReadJson<Omit<LabDefinition, "devcontainerJson">>(
    path.join(dir, "lab.json")
  );
  const devcontainer = safeReadFile(path.join(dir, "devcontainer.json"));

  return {
    slug: meta?.slug ?? slug,
    title: meta?.title ?? "Go Chase It — ROS 2 & Gazebo Harmonic Lab",
    subtitle:
      meta?.subtitle ??
      "Launch a differential-drive mobile robot in Gazebo Harmonic, stream /tf and /scan over Foxglove WebSocket (ws://localhost:8765), and tune closed-loop ball-chasing control.",
    rosDistro: meta?.rosDistro ?? "ROS 2 Jazzy",
    simulator: meta?.simulator ?? "Gazebo Harmonic",
    foxglovePort: meta?.foxglovePort ?? 8765,
    codespacesUrl:
      meta?.codespacesUrl ??
      "https://codespaces.new/iyaara-robotics/go-chase-it-ros2?quickstart=1",
    topics: meta?.topics ?? ["/tf", "/scan", "/cmd_vel", "/odom"],
    devcontainerJson:
      devcontainer ??
      JSON.stringify(
        {
          name: "Iyaara ROS 2 Jazzy + Gazebo Harmonic",
          image: "osrf/ros:jazzy-desktop-full",
          forwardPorts: [8765],
        },
        null,
        2
      ),
  };
}
