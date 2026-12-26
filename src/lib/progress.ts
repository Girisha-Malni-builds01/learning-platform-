export interface ProgressState {
  solvedProblems: string[];
  projectSteps: Record<string, string[]>;
  paperSteps: Record<string, number[]>;
  notes: Record<string, string>;
  streakDays: number;
  lastActiveDate: string;
}

const STORAGE_KEY = "iyaara.progress.v1";

const DEFAULT_STATE: ProgressState = {
  solvedProblems: [],
  projectSteps: {},
  paperSteps: {},
  notes: {},
  streakDays: 7,
  lastActiveDate: "",
};

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      solvedProblems: Array.isArray(parsed.solvedProblems)
        ? parsed.solvedProblems
        : [],
      projectSteps: parsed.projectSteps ?? {},
      paperSteps: parsed.paperSteps ?? {},
      notes: parsed.notes ?? {},
      streakDays:
        typeof parsed.streakDays === "number" ? parsed.streakDays : 7,
      lastActiveDate: parsed.lastActiveDate ?? "",
    };
  } catch {
    return DEFAULT_STATE;
  }
}

async function syncToSupabaseIfConfigured(state: ProgressState): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return;

  try {
    await fetch(`${url}/rest/v1/user_progress`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        id: "local-learner",
        payload: state,
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Offline-first: ignore remote sync failures silently
  }
}

export function saveProgress(next: ProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    void syncToSupabaseIfConfigured(next);
  } catch {
    // ignore storage quota errors
  }
}

export function markProblemSolved(problemSlug: string): ProgressState {
  const state = loadProgress();
  const today = new Date().toISOString().slice(0, 10);
  const solved = Array.from(new Set([...state.solvedProblems, problemSlug]));
  const streakDays =
    state.lastActiveDate && state.lastActiveDate !== today
      ? state.streakDays + 1
      : Math.max(1, state.streakDays);

  const next: ProgressState = {
    ...state,
    solvedProblems: solved,
    streakDays,
    lastActiveDate: today,
  };
  saveProgress(next);
  return next;
}

export function markProjectStepDone(
  projectSlug: string,
  stepNumber: string
): string[] {
  const state = loadProgress();
  const existing = state.projectSteps[projectSlug] ?? [];
  const updated = Array.from(new Set([...existing, stepNumber]));
  saveProgress({
    ...state,
    projectSteps: { ...state.projectSteps, [projectSlug]: updated },
  });
  return updated;
}

export function markPaperStepDone(
  paperSlug: string,
  stepNumber: number
): number[] {
  const state = loadProgress();
  const existing = state.paperSteps[paperSlug] ?? [];
  const updated = Array.from(new Set([...existing, stepNumber]));
  saveProgress({
    ...state,
    paperSteps: { ...state.paperSteps, [paperSlug]: updated },
  });
  return updated;
}

export function saveProblemNote(problemSlug: string, note: string): void {
  const state = loadProgress();
  saveProgress({
    ...state,
    notes: { ...state.notes, [problemSlug]: note },
  });
}
