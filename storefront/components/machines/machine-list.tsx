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
            setMachines(data);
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
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-gray-50 flex flex-col">
            {/* Breadcrumb */}
            <div className="px-6 pt-4 pb-1">
                <div className="flex items-center gap-1.5 text-sm">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-gray-500">Planning Production</span>
                    <span className="text-gray-400">{'>'}</span>
                    <span className="text-sky-600 font-medium">Machines</span>
                </div>
            </div>

            {/* Header */}
            <div className="px-6 pt-2 pb-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-800">Machines</h1>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded text-sm font-semibold transition-colors shadow-sm"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        Ajouter une nouvelle machine
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="px-6 flex-1">
                <div className="bg-white rounded border border-gray-200 p-5">
                    {/* Results count */}
                    <p className="text-sm text-gray-600 mb-4">
                        {machines.length} résultat(s) trouvé(s)
                    </p>

                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : machines.length === 0 && !error ? (
                        <div className="text-center py-12 border border-dashed border-gray-300 rounded">
                            <p className="text-gray-500">Aucune machine trouvée.</p>
                            <button onClick={openAddModal} className="text-sky-600 hover:underline mt-2 text-sm">
                                Créer votre première machine
                            </button>
                        </div>
                    ) : (
                        /* Table */
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 bg-gray-50">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-600 w-[20%]">Nom</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-600 w-[20%]">Date de création</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-600 w-[20%]">Emplacement</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-600 w-[15%]">Status</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-600 w-[25%]">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {machines.map((machine) => (
                                        <tr key={machine.machineId} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="py-3.5 px-4 text-gray-800 font-medium">{machine.name}</td>
                                            <td className="py-3.5 px-4 text-center text-gray-600">07/10/2020</td>
                                            <td className="py-3.5 px-4 text-center text-gray-600">{machine.location || "Interne"}</td>
                                            <td className="py-3.5 px-4 text-center">
                                                {machine.status === "AVAILABLE" ? (
                                                    <svg className="w-6 h-6 text-emerald-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                ) : machine.status === "MAINTENANCE" ? (
                                                    <svg className="w-6 h-6 text-amber-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
                                                ) : (
                                                    <svg className="w-6 h-6 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(machine)}
                                                        className="text-sky-500 hover:text-sky-700 p-1.5 rounded hover:bg-sky-50 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(machine.machineId)}
                                                        className="text-red-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 mt-auto flex items-center justify-between">
                <p className="text-xs text-gray-400">Copyright © 2026. MercuryFlooring Shop. Tous droits réservés</p>
                <button className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded text-sm font-medium transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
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
