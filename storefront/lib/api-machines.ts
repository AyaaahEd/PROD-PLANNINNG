import { apiFetch } from "./fetch";
const API_URL = "http://localhost:8080/api/production/machines";

// ─── Enums ────────────────────────────────────────────────────────────────────
export type MachineStatus = "OPERATIONAL" | "MAINTENANCE" | "OFFLINE";
export type MachineProcessus = "FORM" | "JOB" | "BOTH";
export type MachineProcessing = "PRINTING" | "CUTTING" | "COATING" | "SEWING" | "PACKAGING";
export type SpeedType = "SQUARE_METER_RANGE" | "PIECES_RANGE" | "METER" | "METER_CIRCUMFERENCE";

// ─── Nested Types ─────────────────────────────────────────────────────────────
export interface MachineSetup {
    setupTime?: number;
    unit?: string; // "Minutes"
}

export interface MachineSpeed {
    qualityCode: string;
    speed: number;
    unit?: string; // "m/h", "units/h"
    speedType: SpeedType;
    efficiency?: number; // 0.0–1.0
    range?: number;
}

export interface RegularWorkTime {
    dayOfWeek: string; // "MONDAY", "TUESDAY", etc.
    startTime: string; // "HH:mm"
    endTime: string;   // "HH:mm"
}

export interface OtherWorkTime {
    date: string;      // ISO date string
    type: string;      // "HOLIDAY" | "OVERTIME" | "MAINTENANCE"
    startTime: string;
    endTime: string;
}

export interface MachineWorkTimes {
    regular?: RegularWorkTime[];
    other?: OtherWorkTime[];
}

export interface MachineReservation {
    id?: string;
    startDate: string;
    endDate: string;
    reason?: string;
    createdBy?: string;
}

// ─── Main Types ───────────────────────────────────────────────────────────────
export interface Machine {
    id: string;
    name: string;
    status?: MachineStatus;
    location?: string;
    processus?: MachineProcessus;
    processing?: MachineProcessing;
    efficiency?: number;
    setup?: MachineSetup;
    speeds?: MachineSpeed[];
    workTimes?: MachineWorkTimes;
    reservations?: MachineReservation[];
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateMachineRequest {
    name: string;
    location?: string;
    status?: MachineStatus;
    processus?: MachineProcessus;
    processing: MachineProcessing;
    efficiency?: number;
    setup?: MachineSetup;
    speeds?: MachineSpeed[];
    workTimes?: MachineWorkTimes;
}

// ─── API Functions ─────────────────────────────────────────────────────────────
export async function fetchMachines(): Promise<Machine[]> {
    console.log("[api-machines] Fetching machines...");
    const res = await apiFetch(API_URL);
    if (!res.ok) {
        console.error("[api-machines] Failed to fetch machines:", res.status, res.statusText);
        if (res.status === 401) throw new Error("Non autorisé. Veuillez vous connecter.");
        throw new Error(`Erreur ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    console.log("[api-machines] Machines fetched:", data.length);
    return data;
}

export async function fetchMachineById(id: string): Promise<Machine> {
    console.log(`[api-machines] Fetching machine ${id}...`);
    const res = await apiFetch(`${API_URL}/${id}`);
    if (!res.ok) {
        console.error(`[api-machines] Failed to fetch machine ${id}:`, res.status, res.statusText);
        throw new Error("Failed to fetch machine");
    }
    return res.json();
}

export async function createMachine(machine: CreateMachineRequest): Promise<Machine> {
    const res = await apiFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(machine),
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create machine");
    }
    return res.json();
}

export async function updateMachine(id: string, machine: CreateMachineRequest): Promise<Machine> {
    const res = await apiFetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(machine),
    });
    if (!res.ok) throw new Error("Failed to update machine");
    return res.json();
}

export async function updateMachineSchedule(id: string, workTimes: MachineWorkTimes): Promise<Machine> {
    const res = await apiFetch(`${API_URL}/${id}/schedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workTimes),
    });
    if (!res.ok) throw new Error("Failed to update machine schedule");
    return res.json();
}

export async function addReservation(id: string, reservation: MachineReservation): Promise<Machine> {
    const res = await apiFetch(`${API_URL}/${id}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservation),
    });
    if (!res.ok) throw new Error("Failed to add reservation");
    return res.json();
}

export async function deleteMachine(id: string): Promise<void> {
    const res = await apiFetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete machine");
}
