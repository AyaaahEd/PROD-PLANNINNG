"use client";

import React, { useState, useEffect } from "react";
import { Machine, MachineStatus, MachineProcessing, fetchMachines, deleteMachine } from "../../lib/api-machines";
import { MachineModal } from "./machine-modal";

const STATUS_CONFIG: Record<MachineStatus, { label: string; color: string }> = {
    OPERATIONAL: { label: "Opérationnel", color: "bg-green-100 text-green-700" },
    MAINTENANCE:  { label: "Maintenance",   color: "bg-amber-100 text-amber-700" },
    OFFLINE:      { label: "Hors service",  color: "bg-red-100 text-red-600" },
};

const PROCESSING_LABELS: Record<MachineProcessing, string> = {
    PRINTING:  "Impression",
    CUTTING:   "Découpe",
    COATING:   "Enduction",
    SEWING:    "Couture",
    PACKAGING: "Emballage",
};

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

    useEffect(() => { loadMachines(); }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cette machine ?")) return;
        try {
            await deleteMachine(id);
            loadMachines();
        } catch {
            alert("Échec de la suppression de la machine");
        }
    };

    const openAddModal = () => { setSelectedMachine(null); setIsModalOpen(true); };
    const openEditModal = (machine: Machine) => { setSelectedMachine(machine); setIsModalOpen(true); };

    const formatDate = (iso?: string) => iso ? new Date(iso).toLocaleDateString("fr-FR") : "—";

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-gray-800">Machines</h1>
                <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Ajouter une machine
                </button>
            </div>

            {/* Main Content Box */}
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl flex flex-col mb-4 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-gray-500 font-medium">
                        {loading ? "Chargement..." : `${machines.length} machine(s) trouvée(s)`}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 m-6 mb-0 rounded-r-lg">
                        <p className="text-red-700 text-sm">{error}</p>
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="text-left py-4 px-6 font-semibold text-gray-600">Nom</th>
                                    <th className="text-left py-4 px-6 font-semibold text-gray-600">Traitement</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Emplacement</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Date de création</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Statut</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Vitesses</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {machines.map((machine, index) => {
                                    const statusCfg = machine.status ? STATUS_CONFIG[machine.status] : null;
                                    return (
                                        <tr key={machine.id || index} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors last:border-0">
                                            <td className="py-4 px-6 font-medium text-gray-800">{machine.name}</td>
                                            <td className="py-4 px-6">
                                                {machine.processing ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium">
                                                        {PROCESSING_LABELS[machine.processing] || machine.processing}
                                                    </span>
                                                ) : "—"}
                                            </td>
                                            <td className="py-4 px-6 text-center text-gray-600">{machine.location || "—"}</td>
                                            <td className="py-4 px-6 text-center text-gray-500 text-xs">{formatDate(machine.createdAt)}</td>
                                            <td className="py-4 px-6 text-center">
                                                {statusCfg ? (
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusCfg.color}`}>
                                                        {statusCfg.label}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                                                        Inconnu
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-center text-gray-500 text-xs">
                                                {machine.speeds && machine.speeds.length > 0
                                                    ? `${machine.speeds.length} config(s)`
                                                    : "—"}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => openEditModal(machine)}
                                                        className="text-violet-500 hover:text-violet-700 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(machine.id)}
                                                        className="text-red-400 hover:text-red-600 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="3 6 5 6 21 6" />
                                                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                            <path d="M10 11v6M14 11v6" />
                                                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {machines.length === 0 && !loading && !error && (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-gray-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                                <span className="text-sm">Aucune machine trouvée. Ajoutez votre première machine.</span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <MachineModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadMachines}
                machine={selectedMachine}
            />
        </div>
    );
}
