const API_URL = "http://localhost:8084/api/production";

// ─── Form Types ───────────────────────────────────────────────
export interface Form {
    id: string;
    formNumber: string;
    name: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormRequest {
    name: string;
    description?: string;
}

// ─── Job Types ────────────────────────────────────────────────
export type JobState = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" | "CANCELLED";
export type StepState = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";

export interface StepTracking {
    stepName: string;
    state: StepState;
    machineId?: string;
    startDate?: string;
    endDate?: string;
    actualQuantity?: number;
    notes?: string;
}

export interface Job {
    id: string;
    jobNumber: string;
    orderItemId: string;
    orderItemNumber: string;
    formVersionId: string;
    formNumber: string;
    quantity: number;
    state: JobState;
    reprint?: boolean;
    groupedId?: string;
    stepTracking: StepTracking[];
    jobPaletteId?: string;
    deleted?: boolean;
    completionPercentage: number;
    createdBy?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateJobRequest {
    orderItemId: string;
    orderItemNumber: string;
    formVersionId: string;
    quantity: number;
    reprint?: boolean;
    groupedId?: string;
    jobPaletteId?: string;
}

// ─── Planning Entry (local-only for UI) ───────────────────────
export interface PlanningEntry {
    id: string;
    productName: string;
    quantity: number;
    machineId: string;
    machineName: string;
    plannedDate: string;  // ISO date string YYYY-MM-DD
    status: "planned" | "in_progress" | "completed" | "cancelled";
    notes?: string;
    createdAt: string;
}

// ─── Form API ─────────────────────────────────────────────────
export async function fetchForms(): Promise<Form[]> {
    const res = await fetch(`${API_URL}/forms`);
    if (!res.ok) throw new Error("Failed to fetch forms");
    return res.json();
}

export async function createForm(request: CreateFormRequest): Promise<Form> {
    const res = await fetch(`${API_URL}/forms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error("Failed to create form");
    return res.json();
}

// ─── Job API ──────────────────────────────────────────────────
export async function fetchJobs(): Promise<Job[]> {
    // The backend doesn't have a "get all jobs" endpoint yet,
    // so we'll return an empty array as fallback
    try {
        const res = await fetch(`${API_URL}/jobs`);
        if (!res.ok) return [];
        return res.json();
    } catch {
        return [];
    }
}

export async function createJob(request: CreateJobRequest): Promise<Job> {
    const res = await fetch(`${API_URL}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error("Failed to create job");
    return res.json();
}

// ─── Planning Entries (localStorage-based for now) ────────────
const STORAGE_KEY = "planning_entries";

export function getPlanningEntries(): PlanningEntry[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}

export function savePlanningEntry(entry: Omit<PlanningEntry, "id" | "createdAt">): PlanningEntry {
    const entries = getPlanningEntries();
    const newEntry: PlanningEntry = {
        ...entry,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
    };
    entries.push(newEntry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return newEntry;
}

export function updatePlanningEntry(id: string, updates: Partial<PlanningEntry>): PlanningEntry | null {
    const entries = getPlanningEntries();
    const idx = entries.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const existing = entries[idx] as PlanningEntry;
    const updated: PlanningEntry = { ...existing, ...updates };
    entries[idx] = updated;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return updated;
}

export function deletePlanningEntry(id: string): void {
    const entries = getPlanningEntries().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}
