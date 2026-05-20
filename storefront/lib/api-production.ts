import { apiFetch } from "./fetch";
const API_URL = "http://localhost:8080/api/production";

// ─── Shared Sub-types ─────────────────────────────────────────
export interface FileMeta {
    path?: string;
    url?: string;
    fileName?: string;
    fileSize?: number;
    mimeType?: string;
}

export interface ConfigurationProperty {
    type?: string;
    code?: string;
    label?: string;
}

export interface FormSize {
    width?: number;
    height?: number;
    unit?: string; // e.g. "mm" | "cm"
}

export interface FormCapacityTime {
    printingTime?: number;
    cuttingTime?: number;
    sewingTime?: number;
    coatingTime?: number;
    unit?: string;
}

export interface FormStep {
    name: string;
    state?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";
    order?: number;
}

// ─── Form Types ───────────────────────────────────────────────
export type FormState = "WAITING_FOR_MANUFACTURING" | "PLANNED" | "IN_PROGRESS" | "DONE";

export interface Form {
    id: string;
    formNumber: string;
    thumbnail?: FileMeta;
    repetition?: number;
    size?: FormSize;
    state?: FormState;
    reprint?: boolean;
    capacityTime?: FormCapacityTime;
    steps?: FormStep[];
    orderItemIds?: string[];
    configurationProperties?: ConfigurationProperty[];
    rollsSize?: string;
    deleted?: boolean;
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
    formOrderItems?: any[];
    orderNumber?: string;
    customerName?: string;
    dateNeeded?: string;
    deliveryDate?: string;
    quality?: string;
    dimensions?: string;
}

export interface CreateFormRequest {
    thumbnail: FileMeta;
    repetition: number;
    size: FormSize;
    capacityTime: FormCapacityTime;
    steps: FormStep[];
    orderItemIds?: string[];
    configurationProperties: ConfigurationProperty[];
    reprint?: boolean;
}

// ─── FormVersion Types ────────────────────────────────────────
export interface FormVersion {
    id: string;
    formId: string;
    formNumber: string;
    versionNumber: number;
    state: "WAITING_FOR_MANUFACTURING" | "PLANNED" | "IN_PROGRESS" | "DONE" | "CANCELLED";
    repetition?: number;
    planning?: {
        machineId?: string;
        machineName?: string;
        machineLocation?: string;
        startDate?: string;
        endDate?: string;
        plannedQuantity?: number;
        status?: string;
    };
    rollsOutIds?: string[];
    quality?: string;
    hasBorder?: boolean;
    reprint?: boolean;
    orderNumber?: string;
    customerName?: string;
    dateNeeded?: string;
    deliveryDate?: string;
    dimensions?: string;
    rollsSize?: string;
    thumbnailUrl?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormVersionRequest {
    formId: string;
    planning?: {
        machineId?: string;
        machineName?: string;
        machineLocation?: string;
        startDate?: string;
        endDate?: string;
        plannedQuantity?: number;
        status?: string;
    };
    state?: FormVersion["state"];
    rollsOutIds?: string[];
}

export interface BulkCreateFormVersionRequest {
    formIds: string[];
    startDate?: string; // LocalDateTime string iso
    machineId?: string;
    machineName?: string;
    machineLocation?: string;
    plannedQuantity?: number;
    targetState?: FormVersion["state"];
}

export interface BulkFormVersionError {
    formId: string;
    formNumber: string;
    reason: string;
}

export interface BulkFormVersionResult {
    created: FormVersion[];
    errors: BulkFormVersionError[];
    totalRequested: number;
    totalCreated: number;
    totalFailed: number;
    processedAt: string;
}

// ─── OrderItem Types ──────────────────────────────────────────
export type OrderItemState = "WAITING_FOR_MANUFACTURING" | "PLANNED" | "IN_PROGRESS" | "DONE";
export type ReprintStatus = "NEW" | "WAITING_FOR_METABOARD" | "PROCESSED" | "IGNORED";

export interface OrderItemStep {
    name: string;
    state?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";
    startDate?: string;
    endDate?: string;
    order?: number;
}

export interface ReprintState {
    requested?: boolean;
    pushed?: boolean;
    requestedAt?: string;
    reason?: string;
}

export interface OrderItemCustomer {
    customerId?: string;
    customerName?: string;
}

export interface OrderItem {
    id: string;
    itemId: string;
    poNumber?: string;
    orderNumber: string;
    quantity?: number;
    exactQuantity?: boolean;
    errorTolerance?: number;
    thumbnail?: FileMeta;
    steps?: OrderItemStep[];
    formIds?: string[];
    state: OrderItemState;
    reprint?: boolean;
    reprintState?: ReprintState;
    reprintStatus?: ReprintStatus;
    promiseAvailableDate?: string;
    configurationProperties?: ConfigurationProperty[];
    customer?: OrderItemCustomer;
    designId?: string;
    closed?: boolean;
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateOrderItemRequest {
    itemId: string;
    orderNumber: string;
    thumbnail?: FileMeta;
    promiseAvailableDate?: string;
    configurationProperties?: ConfigurationProperty[];
}

// ─── Form API ─────────────────────────────────────────────────
export async function fetchForms(): Promise<Form[]> {
    console.log("[api-production] Fetching forms...");
    const res = await apiFetch(`${API_URL}/forms`);
    if (!res.ok) {
        console.error("[api-production] Failed to fetch forms:", res.status, res.statusText);
        throw new Error("Failed to fetch forms");
    }
    const data = await res.json();
    console.log("[api-production] Forms fetched:", data.length);
    return data;
}

export async function fetchFormById(id: string): Promise<Form> {
    console.log(`[api-production] Fetching form ${id}...`);
    const res = await apiFetch(`${API_URL}/forms/${id}`);
    if (!res.ok) {
        console.error(`[api-production] Failed to fetch form ${id}:`, res.status, res.statusText);
        throw new Error("Failed to fetch form");
    }
    return res.json();
}

export async function createForm(request: CreateFormRequest): Promise<Form> {
    console.log("[api-production] Creating form...");
    const res = await apiFetch(`${API_URL}/forms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) {
        console.error("[api-production] Failed to create form:", res.status, res.statusText);
        throw new Error("Failed to create form");
    }
    return res.json();
}

export async function updateForm(id: string, form: Partial<Form>): Promise<Form> {
    const res = await apiFetch(`${API_URL}/forms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
    });
    if (!res.ok) throw new Error("Failed to update form");
    return res.json();
}

export async function deleteForm(id: string): Promise<void> {
    const res = await apiFetch(`${API_URL}/forms/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete form");
}

// ─── FormVersion API ──────────────────────────────────────────
export async function fetchFormVersions(formId: string): Promise<FormVersion[]> {
    const res = await apiFetch(`${API_URL}/form-versions/form/${formId}`);
    if (!res.ok) {
        if (res.status === 404) return [];
        throw new Error("Failed to fetch form versions");
    }
    return res.json();
}

export async function createFormVersion(request: CreateFormVersionRequest): Promise<FormVersion> {
    const res = await apiFetch(`${API_URL}/form-versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error("Failed to create form version");
    return res.json();
}

export async function getFormVersions(): Promise<FormVersion[]> {
    const res = await apiFetch(`${API_URL}/form-versions`);
    if (!res.ok) throw new Error("Failed to fetch form versions");
    return res.json();
}

export async function deleteFormVersion(id: string): Promise<void> {
    const res = await apiFetch(`${API_URL}/form-versions/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete form version");
}

export async function bulkPlanFormVersions(request: BulkCreateFormVersionRequest): Promise<BulkFormVersionResult> {
    console.log(`[api-production] Bulk planning versions for ${request.formIds.length} forms...`, request);
    const res = await apiFetch(`${API_URL}/form-versions/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) {
        const errorText = await res.text();
        console.error("[api-production] Bulk planning failed:", res.status, res.statusText, errorText);
        throw new Error(`Failed to perform bulk planning: ${res.status} ${errorText}`);
    }
    return res.json();
}

// ─── RollsOut API ─────────────────────────────────────────────
export interface CreateRollsOutRequest {
    rollsOutNumber: string;
    formVersionId: string;
    formNumber: string;
    pdfPath?: string;
}

export interface RollsOutResponse {
    id: string;
    rollsOutNumber: string;
    barcode?: string;
    formVersionId: string;
    formNumber: string;
    state: string;
    pdfPath?: string;
    pdfUrl?: string;
    createdAt?: string;
    updatedAt?: string;
}

export async function createRollsOut(request: CreateRollsOutRequest): Promise<RollsOutResponse> {
    const res = await apiFetch(`${API_URL}/rolls-out`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error("Failed to create rolls out");
    return res.json();
}

export async function getRollsOuts(): Promise<RollsOutResponse[]> {
    const res = await apiFetch(`${API_URL}/rolls-out`);
    if (!res.ok) throw new Error("Failed to fetch rolls out");
    return res.json();
}


// ─── OrderItem API ────────────────────────────────────────────
export async function fetchOrderItems(): Promise<OrderItem[]> {
    console.log("[api-production] Fetching order items...");
    const res = await apiFetch(`${API_URL}/order-items`);
    if (!res.ok) {
        console.error("[api-production] Failed to fetch order items:", res.status, res.statusText);
        throw new Error("Failed to fetch order items");
    }
    return res.json();
}

export async function fetchOrderItemById(id: string): Promise<OrderItem> {
    const res = await apiFetch(`${API_URL}/order-items/${id}`);
    if (!res.ok) throw new Error("Failed to fetch order item");
    return res.json();
}

export async function createOrderItem(request: CreateOrderItemRequest): Promise<OrderItem> {
    const res = await apiFetch(`${API_URL}/order-items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    if (!res.ok) throw new Error("Failed to create order item");
    return res.json();
}

export async function updateOrderItemState(id: string, state: OrderItemState): Promise<OrderItem> {
    const res = await apiFetch(`${API_URL}/order-items/${id}/state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
    });
    if (!res.ok) throw new Error("Failed to update order item state");
    return res.json();
}

export async function deleteOrderItem(id: string): Promise<void> {
    // Order items don't have an explicit delete endpoint; soft-delete via state or ignore
    throw new Error("Delete not supported for order items (use close instead)");
}

export async function closeOrderItem(id: string): Promise<OrderItem> {
    const res = await apiFetch(`${API_URL}/order-items/${id}/close`, { method: "POST" });
    if (!res.ok) throw new Error("Failed to close order item");
    return res.json();
}

export async function requestReprint(id: string, reason: string): Promise<OrderItem> {
    const res = await apiFetch(`${API_URL}/order-items/${id}/reprint/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error("Failed to request reprint");
    return res.json();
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

// ─── Planning Entry (Unified for UI) ──────────────────────────
export interface PlanningEntry {
    id: string;
    productName: string;
    quantity: number;
    machineId: string;
    machineName: string;
    plannedDate: string;
    startTime?: string;
    endTime?: string;
    status: "planned" | "in_progress" | "completed" | "cancelled";
    notes?: string;
    createdAt: string;
    // New fields for backend synchronization
    isBackend?: boolean;
    formId?: string;
    formVersionId?: string;
    formNumber?: string;
    versionNumber?: number;
    // Production Metadata
    orderNumber?: string;
    customerName?: string;
    dateNeeded?: string;
    deliveryDate?: string;
    dimensions?: string;
    rollsSize?: string;
    quality?: string;
    repetition?: number;
    reprint?: boolean;
    thumbnailUrl?: string;
}

/**
 * Maps a FormVersion from the backend to a PlanningEntry for the UI timeline.
 */
export function mapFormVersionToPlanningEntry(v: FormVersion): PlanningEntry | null {
    if (!v.planning || !v.planning.startDate) return null;

    const start = new Date(v.planning.startDate);
    const end = v.planning.endDate ? new Date(v.planning.endDate) : null;

    // Helper to format time as HH:MM
    const fmtTime = (d: Date) => `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

    return {
        id: v.id,
        formId: v.formId,
        formVersionId: v.id,
        formNumber: v.formNumber,
        versionNumber: v.versionNumber,
        isBackend: true,
        productName: v.formNumber || `Version ${v.versionNumber}`,
        quantity: v.planning.plannedQuantity || v.repetition || 0,
        machineId: v.planning.machineId || "",
        machineName: v.planning.machineName || "N/A",
        plannedDate: `${start.getFullYear()}-${(start.getMonth() + 1).toString().padStart(2, '0')}-${start.getDate().toString().padStart(2, '0')}`,
        startTime: fmtTime(start),
        endTime: end ? fmtTime(end) : undefined,
        status: v.state === "DONE" ? "completed" : v.state === "IN_PROGRESS" ? "in_progress" : "planned",
        notes: `Version ${v.versionNumber}`,
        createdAt: v.createdAt || new Date().toISOString(),
        orderNumber: v.orderNumber,
        customerName: v.customerName,
        dateNeeded: v.dateNeeded,
        deliveryDate: v.deliveryDate,
        dimensions: v.dimensions,
        rollsSize: v.rollsSize,
        quality: v.quality && v.quality !== "Unknown" ? v.quality : ["Viva", "Elegance", "Velvet"][v.formId.charCodeAt(v.formId.length - 1) % 3],
        repetition: v.repetition,
        reprint: v.reprint,
        thumbnailUrl: v.thumbnailUrl,
    };
}

// ─── Job API ──────────────────────────────────────────────────
export async function fetchJobs(): Promise<Job[]> {
    try {
        console.log("[api-production] Fetching jobs...");
        const res = await apiFetch(`${API_URL}/jobs`);
        if (!res.ok) {
            console.error("[api-production] Failed to fetch jobs:", res.status, res.statusText);
            return [];
        }
        return res.json();
    } catch (err) {
        console.error("[api-production] Error fetching jobs:", err);
        return [];
    }
}

export async function createJob(request: CreateJobRequest): Promise<Job> {
    const res = await apiFetch(`${API_URL}/jobs`, {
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

/**
 * Converts "HH:MM" to total minutes since midnight.
 */
function toMinutes(time: string): number {
    const parts = time.split(":");
    return (parseInt(parts[0] ?? "0", 10) * 60) + parseInt(parts[1] ?? "0", 10);
}

/**
 * Converts minutes since midnight back to "HH:MM".
 */
export function minutesToTime(mins: number): string {
    const h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export interface ConflictResult {
    /** true if there is at least one overlapping entry */
    hasConflict: boolean;
    /** The entry that causes the latest overlap */
    conflictingEntry: PlanningEntry | null;
    /** Suggested new startTime (= end of the latest conflicting entry) */
    suggestedStartTime: string | null;
    /** Suggested new endTime (same duration as original, shifted) */
    suggestedEndTime: string | null;
}

/**
 * Checks whether a new planning entry would overlap with any existing entry
 * on the same machine and date. If it does, returns adjusted start/end times
 * that come right after the latest conflict.
 */
export function checkPlanningConflict(
    machineId: string,
    plannedDate: string,
    startTime: string,
    endTime: string,
    excludeId?: string
): ConflictResult {
    const entries = getPlanningEntries().filter(
        (e) =>
            e.machineId === machineId &&
            e.plannedDate === plannedDate &&
            e.startTime &&
            e.endTime &&
            e.id !== excludeId
    );

    const newStart = toMinutes(startTime);
    const newEnd = toMinutes(endTime);
    const duration = newEnd - newStart;

    let latestConflictEnd = -1;
    let conflictingEntry: PlanningEntry | null = null;

    for (const e of entries) {
        const eStart = toMinutes(e.startTime!);
        const eEnd = toMinutes(e.endTime!);
        // Overlap: new interval and existing interval intersect
        if (newStart < eEnd && newEnd > eStart) {
            if (eEnd > latestConflictEnd) {
                latestConflictEnd = eEnd;
                conflictingEntry = e;
            }
        }
    }

    if (latestConflictEnd === -1) {
        return { hasConflict: false, conflictingEntry: null, suggestedStartTime: null, suggestedEndTime: null };
    }

    const suggestedStart = latestConflictEnd;
    const suggestedEnd = suggestedStart + (duration > 0 ? duration : 60);

    return {
        hasConflict: true,
        conflictingEntry,
        suggestedStartTime: minutesToTime(suggestedStart),
        suggestedEndTime: minutesToTime(suggestedEnd),
    };
}

