"use client";

import React, { useState, useEffect } from "react";
import { Machine, fetchMachines, deleteMachine } from "../../lib/api-machines";
import { MachineModal } from "./machine-modal";
import { Button } from "@repo/ui/button";

export function MachineList() {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);

    const loadMachines = async () => {
        try {
            setLoading(true);
            const data = await fetchMachines();
            setMachines(data);
            setError("");
        } catch (err) {
            setError("Failed to load machines. Backend might be down.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMachines();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this machine?")) return;
        try {
            await deleteMachine(id);
            loadMachines();
        } catch (err) {
            alert("Failed to delete machine");
        }
    };

    const openAddModal = () => {
        setSelectedMachine(null);
        setIsModalOpen(true);
    };

    const openEditModal = (machine: Machine) => {
        setSelectedMachine(machine);
        setIsModalOpen(true);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading machines...</div>;

    return (
        <div className="w-full max-w-5xl mx-auto p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Machine Management</h1>
                <Button
                    appName="storefront"
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow-sm"
                    onClick={openAddModal}
                >
                    + Add Machine
                </Button>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
                    <p className="text-red-700">{error}</p>
                    <p className="text-sm text-red-500 mt-1">Make sure production-service is running on port 8084.</p>
                </div>
            )}

            {machines.length === 0 && !error ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <p className="text-gray-500">No machines found.</p>
                    <button
                        onClick={openAddModal}
                        className="text-blue-600 hover:underline mt-2 text-sm"
                    >
                        Create your first machine
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {machines.map((machine: Machine) => (
                        <div
                            key={machine.machineId}
                            className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition p-5"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="text-lg font-semibold text-gray-900">{machine.name}</h3>
                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${machine.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
                                    machine.status === 'MAINTENANCE' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                    {machine.status}
                                </span>
                            </div>
                            <div className="text-sm text-gray-500 mb-4">
                                ID: {machine.machineId.substring(0, 8)}...
                            </div>

                            <div className="flex justify-end gap-2 border-t pt-3 mt-1">
                                <button
                                    onClick={() => openEditModal(machine)}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(machine.machineId)}
                                    className="text-sm text-red-600 hover:text-red-800 font-medium px-2 py-1 rounded hover:bg-red-50"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <MachineModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadMachines}
                machine={selectedMachine}
            />
        </div>
    );
}
