"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
    Form, BulkCreateFormVersionRequest, bulkPlanFormVersions, getPlanningEntries, 
    PlanningEntry, getFormVersions, mapFormVersionToPlanningEntry 
} from "../../lib/api-production";
import { Machine, fetchMachines } from "../../lib/api-machines";
import { TimelineGrid } from "../planning/timeline-grid";
import { FilterBar } from "../planning/filter-bar";

interface BulkPlanningViewProps {
    selectedForms: Form[];
    onCancel: () => void;
    onSuccess: () => void;
}

type ViewMode = "day" | "week" | "month";

const MONTHS_FR = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];
const DAYS_FR_FULL = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function BulkPlanningView({ selectedForms, onCancel, onSuccess }: BulkPlanningViewProps) {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [entries, setEntries] = useState<PlanningEntry[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Get today's date in YYYY-MM-DD format (Local Time)
    const getTodayLocal = () => {
        const d = new Date();
        return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
    };

    const [selectedDate, setSelectedDate] = useState<string>(getTodayLocal());
    const [viewMode, setViewMode] = useState<ViewMode>("day");
    const [isSaving, setIsSaving] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [recalculate, setRecalculate] = useState(true);
    const [lockVersion, setLockVersion] = useState(false);
    const [pendingSlot, setPendingSlot] = useState<{ machine: Machine, date: string, hour: number } | null>(null);
    
    // Filters for existing entries
    const [filters, setFilters] = useState({
        formId: "", formVersionId: "", jobId: "", subResultId: "", rollOutId: "", orderId: "",
        customer: "", designId: "", onlyReservations: false,
    });

    // Initial load
    useEffect(() => {
        async function load() {
            try {
                const [machinesData, versions] = await Promise.all([
                    fetchMachines(),
                    getFormVersions()
                ]);
                
                // Filter machines to only include 'colaris'
                const colarisMachines = machinesData.filter(m => m.name.toLowerCase().includes('colaris'));
                setMachines(colarisMachines.length > 0 ? colarisMachines : machinesData);
                
                // Map backend versions to entries
                const backendEntries = versions
                    .map(v => mapFormVersionToPlanningEntry(v))
                    .filter((e): e is PlanningEntry => e !== null);
                
                const localEntries = getPlanningEntries();
                setEntries([...localEntries, ...backendEntries]);
            } catch (err) {
                console.error("Failed to load bulkhead data", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    // Summary calculation
    const totalMinutes = useMemo(() => {
        return selectedForms.reduce((total, form) => {
            const time = form.capacityTime?.printingTime || 0;
            const qty = form.repetition || 1;
            return total + (time * qty);
        }, 0);
    }, [selectedForms]);

    // Filtered entries for the timeline
    const filteredEntries = useMemo(() => {
        return entries.filter(e => {
            if (filters.formId && !e.productName?.toLowerCase().includes(filters.formId.toLowerCase())) return false;
            // Add other filter mappings as needed based on PlanningEntry structure
            return true;
        });
    }, [entries, filters]);

    const formattedDate = useMemo(() => {
        const d = new Date(selectedDate);
        return `${DAYS_FR_FULL[d.getDay()]}, ${MONTHS_FR[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    }, [selectedDate]);

    const navigate = (delta: number) => {
        const d = new Date(selectedDate);
        if (viewMode === "day") d.setDate(d.getDate() + delta);
        else if (viewMode === "week") d.setDate(d.getDate() + delta * 7);
        else d.setMonth(d.getMonth() + delta);
        setSelectedDate(d.toISOString().split("T")[0] || "");
    };

    const handleCellClick = (machine: Machine, date: string, hour: number) => {
        if (isSaving) return;
        setPendingSlot({ machine, date, hour });
        setShowConfirmModal(true);
    };

    const handleConfirmSave = async () => {
        if (!pendingSlot || isSaving) return;
        const { machine, date, hour } = pendingSlot;
        const timeStr = `${hour.toString().padStart(2, '0')}:00`;

        try {
            setIsSaving(true);
            
            // Create the API request
            // Format startDate: 2026-03-30T10:00:00
            const startDateTime = `${date}T${timeStr}:00`;
            
            const request: BulkCreateFormVersionRequest = {
                formIds: selectedForms.map(f => f.id),
                startDate: startDateTime,
                machineId: machine.id,
                machineName: machine.name,
                machineLocation: machine.location,
                targetState: "PLANNED"
            };

            const result = await bulkPlanFormVersions(request);
            

            
            if (result.totalFailed > 0) {
                const errors = result.errors.map(e => `${e.formNumber}: ${e.reason}`).join('\n');
                alert(`Planification terminée avec des erreurs :\n${errors}\n\nVous allez être redirigé vers la liste des versions.`);
            } else {
                alert(`Succès ! ${result.totalCreated} versions de formulaires ont été planifiées.\n\nRedirection vers le tableau des versions...`);
            }
            
            setShowConfirmModal(false);
            onSuccess();
        } catch (error: any) {
            console.error("Bulk planning error", error);
            const msg = error.message || "Erreur inconnue";
            alert(`Erreur lors de la planification groupée : ${msg}`);
        } finally {
            setIsSaving(false);
        }
    };

    const formatFullDateTime = (dateStr: string, hour: number) => {
        return `${dateStr} ${hour.toString().padStart(2, '0')}:00:00`;
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 overflow-hidden relative">
            {/* Header section based on screenshot */}
            <div className="px-6 py-4 border-b border-gray-200 bg-white">
                <div className="flex items-center gap-2 text-sm text-sky-500 mb-1">
                    <span>Planning Production</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-600">Planning</span>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Version du form de planification groupée</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {selectedForms.length} form(s) ~ {totalMinutes} minute(s)
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleConfirmSave}
                            disabled={!pendingSlot || isSaving}
                            className="flex items-center justify-center gap-2 px-10 py-2.5 text-sm font-bold text-white bg-[#0095ff] rounded-lg shadow-lg shadow-blue-100 hover:bg-[#0081db] transition-all active:scale-95 disabled:opacity-50 disabled:bg-gray-300 disabled:shadow-none min-w-[140px]"
                        >
                            {isSaving ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                            Enregistrer
                        </button>

                        <button
                            onClick={onCancel}
                            className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-all active:scale-95"
                        >
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Annuler
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-6 overflow-auto bg-[#f8fafc]">
                {/* Filters Section (Filters existing reservations) */}
                <FilterBar 
                    onAddProduct={() => {}} 
                    onFilterChange={(newFilters) => setFilters(prev => ({ ...prev, ...newFilters }))}
                />

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                         <h2 className="text-sm font-medium text-gray-600 italic">
                            {filteredEntries.length} résultat (s) trouvé (s)
                        </h2>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm space-y-6">
                        <div className="text-sm text-gray-600 font-medium">
                            Sélectionnez la date de début en cliquant sur la cellule vide
                        </div>

                        {/* Navigation controls */}
                        <div className="flex items-center justify-between bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                            <div className="flex items-center">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-l-lg hover:bg-gray-50 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    Précédent
                                </button>
                                <button
                                    onClick={() => navigate(1)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-700 bg-white border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-50 transition-colors"
                                >
                                    Suivant
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>

                            <div className="relative">
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-bold text-gray-700 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none pr-10 shadow-sm"
                                />
                                <svg className="w-4 h-4 absolute right-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>

                            <div className="flex bg-white rounded-lg border border-gray-300 p-1 shadow-sm">
                                {([["day", "Jour"], ["week", "Semaine"], ["month", "Mois"]] as [ViewMode, string][]).map(([mode, label], idx) => (
                                    <button
                                        key={mode}
                                        onClick={() => setViewMode(mode)}
                                        className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all flex items-center gap-2 ${
                                            viewMode === mode ? "bg-sky-500 text-white shadow-md" : "text-gray-600 hover:bg-gray-50"
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Date Display */}
                        <div className="text-center py-4 border-b border-gray-100">
                            <h3 className="text-2xl font-bold text-gray-800 capitalize tracking-tight">{formattedDate}</h3>
                        </div>

                        {/* Interactive Timeline */}
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200">
                                <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-gray-500 font-medium">Chargement du planning...</p>
                            </div>
                        ) : (
                            <div className="relative border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
                                <div className="p-4 overflow-x-auto">
                                    <div className="min-w-[1000px]">
                                        <TimelineGrid
                                            machines={machines}
                                            selectedDate={selectedDate}
                                            viewMode={viewMode}
                                            entries={filteredEntries}
                                            onEntriesChange={() => setEntries(getPlanningEntries())}
                                            onAddProduct={() => {}}
                                            onEntryClick={() => {}}
                                            onCellClick={handleCellClick}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Custom Confirmation Modal */}
            {showConfirmModal && pendingSlot && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
                            <h3 className="text-lg font-bold text-gray-900 leading-none">
                                Version du form de planification groupée
                            </h3>
                            <button 
                                onClick={() => setShowConfirmModal(false)}
                                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6">
                            <p className="text-[15px] text-gray-600 leading-relaxed">
                                Êtes-vous sûr de planifier ce groupe des versions de form sur la machine <span className="font-bold text-gray-900">{pendingSlot.machine.name}</span> le <span className="font-bold text-gray-900">{formatFullDateTime(pendingSlot.date, pendingSlot.hour)}</span>?
                            </p>

                            <div className="bg-sky-50 border border-sky-100 rounded-lg p-3 flex flex-col gap-1">
                                <div className="flex justify-between items-center text-xs text-sky-700">
                                    <span className="font-medium uppercase tracking-wider text-[10px]">Machine</span>
                                    <span className="font-bold">{pendingSlot.machine.name}</span>
                                </div>
                                <div className="flex justify-between items-center text-[11px] text-sky-600/80">
                                    <span>Emplacement</span>
                                    <span className="font-medium">{pendingSlot.machine.location || "N/A"}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {/* Recalcul Switch */}
                                <div className="flex items-center gap-3 group">
                                    <button 
                                        onClick={() => setRecalculate(!recalculate)}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${recalculate ? 'bg-blue-600' : 'bg-gray-300'}`}
                                    >
                                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${recalculate ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                                    </button>
                                    <span className="text-sm font-medium text-gray-700 select-none cursor-pointer" onClick={() => setRecalculate(!recalculate)}>
                                        Recalcul
                                    </span>
                                </div>

                                {/* Lock Switch */}
                                <div className="flex items-center gap-3 group">
                                    <button 
                                        onClick={() => setLockVersion(!lockVersion)}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${lockVersion ? 'bg-blue-600' : 'bg-gray-300'}`}
                                    >
                                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${lockVersion ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                                    </button>
                                    <span className="text-sm font-medium text-gray-700 select-none cursor-pointer" onClick={() => setLockVersion(!lockVersion)}>
                                        Verrouiller la version du form
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-end gap-3 p-6 bg-gray-50/50 border-t border-gray-100">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="px-6 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all active:scale-95"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleConfirmSave}
                                disabled={isSaving}
                                className="px-8 py-2.5 text-sm font-bold text-white bg-[#0095ff] rounded-lg shadow-lg shadow-blue-200 hover:bg-[#0081db] transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center gap-2"
                            >
                                {isSaving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Loading Overlay */}
            {isSaving && !showConfirmModal && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center">
                    <div className="bg-white p-6 rounded-lg shadow-xl flex items-center gap-4">
                        <div className="w-6 h-6 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="font-medium text-gray-700">Planification en cours...</span>
                    </div>
                </div>
            )}
        </div>
    );
}
