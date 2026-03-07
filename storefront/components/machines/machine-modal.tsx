"use client";

import { useState, useEffect } from "react";
import { Machine, createMachine, updateMachine } from "../../lib/api-machines";

interface MachineModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    machine?: Machine | null;
}

export function MachineModal({ isOpen, onClose, onSave, machine }: MachineModalProps) {
    const [name, setName] = useState("");
    const [status, setStatus] = useState("AVAILABLE");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (machine) {
            setName(machine.name);
            setStatus(machine.status);
        } else {
            setName("");
            setStatus("AVAILABLE");
        }
        setError("");
    }, [machine, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (machine) {
                await updateMachine(machine.machineId, { name, status });
            } else {
                await createMachine({ name, status, capabilities: [] });
            }
            onSave();
            onClose();
        } catch (err) {
            setError("Failed to save machine. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                <h2 className="text-xl font-bold mb-4">
                    {machine ? "Edit Machine" : "Add Machine"}
                </h2>

                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-green-700 mb-1">
                            Machine Name
                        </label>
                        <input
                            type="text"
                            required
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Printer A"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-green-700 mb-1">
                            Status
                        </label>
                        <select
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="AVAILABLE">Available</option>
                            <option value="MAINTENANCE">Maintenance</option>
                            <option value="BUSY">Busy</option>
                            <option value="ERROR">Error</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-green-600 hover:text-green-800 font-medium"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
