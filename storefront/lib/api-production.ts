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
    version: number;
    state: "DRAFT" | "ACTIVE" | "ARCHIVED";
    planningFile?: any;
    stepTracking?: any[];
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormVersionRequest {
    formId: string;
    metaboardXml?: string;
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

// ─── Planning Entry (local-only for UI) ───────────────────────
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
