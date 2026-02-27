const API_URL = "http://localhost:8084/api/production/machines";

export interface Machine {
    machineId: string;
    name: string;
    location: string;
    status: string; // 'AVAILABLE', 'MAINTENANCE', 'BUSY', 'ERROR'
    capabilities: string[];
}

export async function fetchMachines(): Promise<Machine[]> {
    const res = await fetch(API_URL);
    if (!res.ok) {
        throw new Error("Failed to fetch machines");
    }
    return res.json();
}

export async function createMachine(machine: Omit<Machine, "machineId">): Promise<Machine> {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(machine),
    });
    if (!res.ok) {
        throw new Error("Failed to create machine");
    }
    return res.json();
}

export async function updateMachine(machineId: string, machine: Partial<Machine>): Promise<Machine> {
    const res = await fetch(`${API_URL}/${machineId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(machine),
    });
    if (!res.ok) {
        throw new Error("Failed to update machine");
    }
    return res.json();
}

export async function deleteMachine(machineId: string): Promise<void> {
    const res = await fetch(`${API_URL}/${machineId}`, {
        method: "DELETE",
    });
    if (!res.ok) {
        throw new Error("Failed to delete machine");
    }
}
