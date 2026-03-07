"use client";

import React, { useState, useEffect } from "react";
import { Machine, fetchMachines, deleteMachine } from "../../lib/api-machines";
import { MachineModal } from "./machine-modal";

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
            if (data.length === 0) {
                // Dummy data matching screenshot if DB is empty
                setMachines([
                    { machineId: "1", name: "Colaris", status: "AVAILABLE", location: "Interne", capabilities: [] },
                    { machineId: "2", name: "Coating", status: "AVAILABLE", location: "Interne", capabilities: [] },
                    { machineId: "3", name: "Cutting", status: "AVAILABLE", location: "Interne", capabilities: [] },
                    { machineId: "4", name: "Coating+in-line Cutting", status: "AVAILABLE", location: "Interne", capabilities: [] },
                    { machineId: "5", name: "EFI-printer", status: "AVAILABLE", location: "Interne", capabilities: [] },
                    { machineId: "6", name: "Sewing", status: "AVAILABLE", location: "Interne", capabilities: [] }
                ]);
            } else {
                setMachines(data);
            }
            setError("");
        } catch (err) {
            setError("Impossible de charger les machines. Vérifiez que le service backend est en marche.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMachines();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cette machine ?")) return;
        try {
            await deleteMachine(id);
            loadMachines();
        } catch {
            alert("Échec de la suppression de la machine");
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

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Machines</h1>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 bg-[#8b5cf6] hover:bg-[#008ecc] text-white px-5 py-2.5 rounded text-sm font-medium transition-colors shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Ajouter une nouvelle machine
                </button>
            </div>

            {/* Main Content Box */}
            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mb-4">
                {/* Results count */}
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-green-600 font-medium">
                        {loading ? "Chargement..." : `${machines.length} résultat (s) trouvé (s)`}
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 m-6 mb-0">
                        <p className="text-red-700 text-sm">{error}</p>
                    </div>
                )}

                {/* Table Area */}
                <div className="p-6">
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-8 h-8 border-4 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="border border-gray-100 rounded bg-white overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50/50 border-b border-gray-100">
                                        <th className="text-left py-4 px-6 font-semibold text-green-600 w-[25%]">Nom</th>
                                        <th className="text-center py-4 px-6 font-semibold text-green-600 w-[20%]">Date de création</th>
                                        <th className="text-center py-4 px-6 font-semibold text-green-600 w-[20%]">Emplacement</th>
                                        <th className="text-center py-4 px-6 font-semibold text-green-600 w-[15%]">Status</th>
                                        <th className="text-center py-4 px-6 font-semibold text-green-600 w-[20%]">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {machines.map((machine, index) => (
                                        <tr key={machine.machineId || index} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                                            <td className="py-4 px-6 text-green-700">{machine.name}</td>
                                            <td className="py-4 px-6 text-center text-green-600">07/10/2020</td>
                                            <td className="py-4 px-6 text-center text-green-600">{machine.location || "Interne"}</td>
                                            <td className="py-4 px-6 text-center">
                                                {/* Status Check Icon */}
                                                <svg className="w-5 h-5 text-[#22a835] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <div className="flex items-center justify-center gap-4">
                                                    {/* Edit Pencil Icon */}
                                                    <button
                                                        onClick={() => openEditModal(machine)}
                                                        className="text-[#8b5cf6] hover:text-blue-700 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                                                    </button>
                                                    {/* Actions Document CSV Icon (Green) */}
                                                    <button
                                                        className="text-[#22a835] hover:text-green-700 transition-colors"
                                                        title="Exporter CSV de la machine"
                                                    >
                                                        <svg className="w-[20px] h-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                                            <polyline points="14 2 14 8 20 8"></polyline>
                                                            <text x="6" y="16.5" fontSize="6.5" fontWeight="bold" stroke="none" fill="currentColor" fontFamily="sans-serif">CSV</text>
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {machines.length === 0 && !loading && !error && (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-green-500">
                                                Aucune machine trouvée.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions Footer */}
            <div className="flex justify-end mt-2">
                <button className="flex items-center gap-2 bg-[#22a835] hover:bg-green-600 text-white px-5 py-2.5 rounded text-sm font-medium transition-colors shadow-sm">
                    <svg className="w-[20px] h-[20px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <text x="6" y="16.5" fontSize="6.5" fontWeight="bold" stroke="none" fill="currentColor" fontFamily="sans-serif">CSV</text>
                    </svg>
                    Exporter la capacité CSV
                </button>
            </div>

            {/* Modal */}
            <MachineModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadMachines}
                machine={selectedMachine}
            />
        </div>
    );
}
