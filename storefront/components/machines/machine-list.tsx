"use client";

import React, { useState, useEffect } from "react";
import { Machine, MachineStatus, MachineProcessing, MachineProcessus, fetchMachines, deleteMachine } from "../../lib/api-machines";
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

const PROCESSUS_LABELS: Record<MachineProcessus, string> = {
    FORM: "Formulaire",
    JOB: "Job",
    BOTH: "Les deux"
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
            // Assuming fetchMachines now handles its own response checking and throws errors
            // as described in the instruction's `fetch` implementation part.
            // For example, if fetchMachines was:
            // async function fetchMachines() {
            //     const res = await fetch('/api/machines');
            //     if (!res.ok) {
            //         if (res.status === 401) throw new Error("Non autorisé. Veuillez vous connecter.");
            //         throw new Error(`Erreur ${res.status}: ${res.statusText}`);
            //     }
            //     return res.json();
            // }
            const data = await fetchMachines();
            setMachines(data);
            setError("");
        } catch (err: any) {
            setError(`Erreur lors du chargement : ${err.message || "Erreur inconnue"}.`);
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
                        {loading ? "Chargement..." : `${machines.length} résultat (s) trouvé (s)`}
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
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Date de création</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Emplacement</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Statut</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {machines.map((machine, index) => {
                                    const statusCfg = machine.status ? STATUS_CONFIG[machine.status] : null;
                                    return (
                                        <tr key={machine.id || index} className="border-b border-gray-50 hover:bg-gray-50/80 transition-colors last:border-0">
                                            <td className="py-4 px-6 font-medium text-gray-800">{machine.name}</td>
                                            <td className="py-4 px-6 text-center text-gray-500 text-sm">{formatDate(machine.createdAt)}</td>
                                            <td className="py-4 px-6 text-center text-gray-600">{machine.location || "Interne"}</td>
                                            <td className="py-4 px-6 text-center">
                                                {statusCfg ? (
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusCfg.color}`}>
                                                        {statusCfg.label}
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                                        Inconnu
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <div className="flex items-center justify-center gap-4">
                                                    <button
                                                        onClick={() => openEditModal(machine)}
                                                        className="text-blue-500 hover:text-blue-700 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        className="text-green-600 hover:text-green-800 transition-colors"
                                                        title="Exporter CSV"
                                                    >
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                                            <line x1="12" y1="8" x2="12" y2="16" />
                                                            <line x1="8" y1="12" x2="16" y2="12" />
                                                            <text x="8" y="16.5" fontSize="6px" fontWeight="bold" stroke="none" fill="currentColor">CSV</text>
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
