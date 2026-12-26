import { createClient, SupabaseClient, User } from "@supabase/supabase-js";
import { loadProgress } from "./progress";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}

export async function signInWithOAuthProvider(
  provider: "github" | "google"
): Promise<{ error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      error:
        "Supabase env vars (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured. Continuing in offline guest mode.",
    };
  }
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo:
        typeof window !== "undefined" ? window.location.href : undefined,
    },
  });
  return { error: error ? error.message : null };
}

export async function signOutSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function mergeLocalProgressToSupabase(user: User): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const mergeFlagKey = `iyaara.merged.${user.id}`;
  try {
    if (
      typeof window !== "undefined" &&
      window.localStorage.getItem(mergeFlagKey) === "true"
    ) {
      return;
    }
  } catch {
    // ignore
  }

  const local = loadProgress();

  // 1. Merge profile streak & metadata
  await client.from("profiles").upsert(
    {
      id: user.id,
      username:
        user.user_metadata?.user_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "learner",
      avatar_url: user.user_metadata?.avatar_url ?? null,
      streak_count: local.streakDays,
      last_active_date:
        local.lastActiveDate || new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  // 2. Merge local notes into user_notes
  const noteRows = Object.entries(local.notes)
    .filter(([, content]) => content.trim().length > 0)
    .map(([problem_id, content]) => ({
      user_id: user.id,
      problem_id,
      content,
      updated_at: new Date().toISOString(),
    }));

  if (noteRows.length > 0) {
    await client
      .from("user_notes")
      .upsert(noteRows, { onConflict: "user_id,problem_id" });
  }

  // 3. Merge solved problems as Accepted submissions if none exist yet
  if (local.solvedProblems.length > 0) {
    const { data: existing } = await client
      .from("submissions")
      .select("problem_id")
      .eq("user_id", user.id)
      .eq("status", "Accepted");

    const existingIds = new Set((existing ?? []).map((r) => r.problem_id));
    const missing = local.solvedProblems
      .filter((pid) => !existingIds.has(pid))
      .map((problem_id) => ({
        user_id: user.id,
        problem_id,
        status: "Accepted",
        code: "# Merged from offline guest session",
        runtime_ms: 0,
      }));

    if (missing.length > 0) {
      await client.from("submissions").insert(missing);
    }
  }

  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(mergeFlagKey, "true");
    }
  } catch {
    // ignore
  }
}

export async function recordCloudSubmission(params: {
  problemId: string;
  status: "Accepted" | "Wrong Answer" | "Error";
  code: string;
  runtimeMs: number;
}): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return;

  await client.from("submissions").insert({
    user_id: user.id,
    problem_id: params.problemId,
    status: params.status,
    code: params.code,
    runtime_ms: params.runtimeMs,
  });
}

export async function upsertCloudNote(
  problemId: string,
  content: string
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return;

  await client.from("user_notes").upsert(
    {
      user_id: user.id,
      problem_id: problemId,
      content,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,problem_id" }
  );
}
