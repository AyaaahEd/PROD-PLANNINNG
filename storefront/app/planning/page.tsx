"use client";

import React, { useState, useEffect, useCallback } from "react";
import { FilterBar } from "../../components/planning/filter-bar";
import { TimelineGrid } from "../../components/planning/timeline-grid";
import { AddProductModal } from "../../components/planning/add-product-modal";
import { EntryDetailModal } from "../../components/planning/entry-detail-modal";
import { Machine, fetchMachines } from "../../lib/api-machines";
import { 
    PlanningEntry, getPlanningEntries, getFormVersions, mapFormVersionToPlanningEntry 
} from "../../lib/api-production";

type ViewMode = "day" | "week" | "month";

const MONTHS_FR = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];
const DAYS_FR_FULL = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export default function PlanningPage() {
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
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<PlanningEntry | null>(null);
    const [initialMachineId, setInitialMachineId] = useState<string | undefined>(undefined);
    const [initialStartTime, setInitialStartTime] = useState<string | undefined>(undefined);

    const loadEntries = useCallback(async () => {
        const localEntries = getPlanningEntries();
        try {
            const versions = await getFormVersions();
            const backendEntries = versions
                .map(v => mapFormVersionToPlanningEntry(v))
                .filter((e): e is PlanningEntry => e !== null);
            
            setEntries([...localEntries, ...backendEntries]);
        } catch (error) {
            console.error("Failed to load backend versions for planning:", error);
            setEntries(localEntries);
        }
    }, []);

    useEffect(() => {
        async function load() {
            try {
                const data = await fetchMachines();
                // Filter machines to only include 'colaris'
                const colarisMachines = data.filter(m => m.name.toLowerCase().includes('colaris'));
                setMachines(colarisMachines.length > 0 ? colarisMachines : data);
            } catch (err) {
                console.error("Failed to load machines", err);
            } finally {
                setLoading(false);
            }
        }
        load();
        loadEntries();
    }, [loadEntries]);

    const handleCellClick = (machine: Machine, date: string, hour: number) => {
        setSelectedDate(date);
        setInitialMachineId(machine.id);
        setInitialStartTime(`${hour.toString().padStart(2, '0')}:00`);
        setShowAddModal(true);
    };

    const totalEntries = entries.length;
    const currentDate = new Date(selectedDate);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const day = currentDate.getDate();
    const dayOfWeek = currentDate.getDay();
    const fullDateStr = `${DAYS_FR_FULL[dayOfWeek]}, ${MONTHS_FR[month]} ${day}, ${year}`;

    function navigate(delta: number) {
        const d = new Date(currentDate);
        if (viewMode === "day") d.setDate(d.getDate() + delta);
        else if (viewMode === "week") d.setDate(d.getDate() + delta * 7);
        else d.setMonth(d.getMonth() + delta);
        setSelectedDate(d.toISOString().split("T")[0] || "");
    }

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-gray-50">
            {/* ── Title + Add button ── */}
            <div className="px-6 pt-6 pb-2">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900">Planning</h1>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-green-700 rounded-lg hover:bg-green-600 shadow-md transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Ajouter une réservation
                    </button>
                </div>
            </div>

            <div className="px-6 py-4 space-y-5">
                {/* ── 1. Filters Box ── */}
                <FilterBar onAddProduct={() => setShowAddModal(true)} />

                {/* ── 2. Results counter ── */}
                <div className="px-1">
                    <span className="text-sm font-medium text-green-500 italic">
                        {totalEntries} résultat(s) trouvé(s)
                    </span>
                </div>

                {/* ── 3. Navigation Bar ── */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    {/* Left: Précédent / Suivant */}
                    <div className="flex items-center gap-0">
                        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-600 border border-gray-300 rounded-l bg-white hover:bg-gray-50 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                            Précédent
                        </button>
                        <button onClick={() => navigate(1)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-600 border border-l-0 border-gray-300 rounded-r bg-white hover:bg-gray-50 transition-colors">
                            Suivant
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>
                    </div>

                    {/* Center: Date picker */}
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="border border-gray-300 rounded px-3 py-2 text-sm text-green-500 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 bg-white"
                    />

                    {/* Right: Jour / Semaine / Mois */}
                    <div className="flex items-center gap-0">
                        {([["day", "Jour"], ["week", "Semaine"], ["month", "Mois"]] as [ViewMode, string][]).map(
                            ([mode, label], idx) => (
                                <button
                                    key={mode}
                                    onClick={() => setViewMode(mode)}
                                    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-gray-300 transition-colors ${idx === 0 ? "rounded-l" : idx === 2 ? "rounded-r" : ""
                                        } ${idx > 0 ? "border-l-0" : ""} ${viewMode === mode
                                            ? "bg-sky-500 text-white border-sky-500"
                                            : "text-green-600 bg-white hover:bg-gray-50"
                                        }`}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    {label}
                                </button>
                            )
                        )}
                    </div>
                </div>

                {/* ── 4. Full date display ── */}
                <div className="text-center py-1">
                    <h2 className="text-xl font-bold text-green-800">{fullDateStr}</h2>
                </div>

                {/* ── 5. Timeline ── */}
                {loading ? (
                    <div className="flex items-center justify-center p-16">
                        <div className="text-center">
                            <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-green-500 text-sm">Chargement du planning...</p>
                        </div>
                    </div>
                ) : (
                    <TimelineGrid
                        machines={machines}
                        selectedDate={selectedDate}
                        viewMode={viewMode}
                        entries={entries}
                        onEntriesChange={loadEntries}
                        onAddProduct={() => {
                            setInitialMachineId(undefined);
                            setInitialStartTime(undefined);
                            setShowAddModal(true);
                        }}
                        onEntryClick={(entry) => setSelectedEntry(entry)}
                        onCellClick={handleCellClick}
                    />
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 mt-8">
                <div className="px-6 py-4">
                    <p className="text-xs text-emerald-600 font-medium">
                        Copyright © {new Date().getFullYear()}. Mercury Flooring Shop. All rights reserved
                    </p>
                </div>
            </div>

            {/* Modal */}
            <AddProductModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                machines={machines}
                selectedDate={selectedDate}
                initialMachineId={initialMachineId}
                initialStartTime={initialStartTime}
                onEntryAdded={() => { loadEntries(); }}
            />

            {/* Entry Detail Modal */}
            <EntryDetailModal
                entry={selectedEntry}
                onClose={() => setSelectedEntry(null)}
                onDelete={loadEntries}
            />
        </div>
    );
}
