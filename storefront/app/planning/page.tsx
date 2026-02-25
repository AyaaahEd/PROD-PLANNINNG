"use client";

import React, { useState, useEffect, useCallback } from "react";
import { FilterBar } from "../../components/planning/filter-bar";
import { TimelineGrid } from "../../components/planning/timeline-grid";
import { AddProductModal } from "../../components/planning/add-product-modal";
import { Machine, fetchMachines } from "../../lib/api-machines";
import { PlanningEntry, getPlanningEntries } from "../../lib/api-production";
import { AuthGuard } from "../../components/auth-guard";

type ViewMode = "day" | "week" | "month";

export default function PlanningPage() {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [entries, setEntries] = useState<PlanningEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0] || "");
    const [viewMode, setViewMode] = useState<ViewMode>("week");
    const [showAddModal, setShowAddModal] = useState(false);

    const loadEntries = useCallback(() => {
        setEntries(getPlanningEntries());
    }, []);

    useEffect(() => {
        async function load() {
            try {
                const data = await fetchMachines();
                setMachines(data);
            } catch (err) {
                console.error("Failed to load machines", err);
            } finally {
                setLoading(false);
            }
        }
        load();
        loadEntries();
    }, [loadEntries]);

    // Stats
    const totalEntries = entries.length;
    const plannedCount = entries.filter((e) => e.status === "planned").length;
    const inProgressCount = entries.filter((e) => e.status === "in_progress").length;
    const completedCount = entries.filter((e) => e.status === "completed").length;

    const stats = [
        { label: "Total produits", value: totalEntries, color: "from-indigo-500 to-purple-500", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
        { label: "Planifiés", value: plannedCount, color: "from-amber-400 to-orange-500", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
        { label: "En cours", value: inProgressCount, color: "from-blue-400 to-cyan-500", icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" },
        { label: "Terminés", value: completedCount, color: "from-emerald-400 to-teal-500", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
    ];

    return (
        <AuthGuard>
            <div className="w-full min-h-screen bg-gray-50">
                {/* Page Header */}
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="max-w-[1600px] mx-auto px-6 py-5">
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Planning de Production</h1>
                                <p className="text-sm text-gray-500 mt-0.5">Gérez et organisez vos produits par machine et par date</p>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {stats.map((stat) => (
                                <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
                                    <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm`}>
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                                        <div className="text-xs text-gray-500">{stat.label}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-[1600px] mx-auto px-6 py-6">
                    <FilterBar
                        selectedDate={selectedDate}
                        onDateChange={setSelectedDate}
                        viewMode={viewMode}
                        onViewModeChange={setViewMode}
                        onAddProduct={() => setShowAddModal(true)}
                    />

                    {loading ? (
                        <div className="flex items-center justify-center p-16">
                            <div className="text-center">
                                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                <p className="text-gray-500 text-sm">Chargement du planning...</p>
                            </div>
                        </div>
                    ) : (
                        <TimelineGrid
                            machines={machines}
                            selectedDate={selectedDate}
                            viewMode={viewMode}
                            entries={entries}
                            onEntriesChange={loadEntries}
                            onAddProduct={() => setShowAddModal(true)}
                        />
                    )}
                </div>

                {/* Add Product Modal */}
                <AddProductModal
                    isOpen={showAddModal}
                    onClose={() => setShowAddModal(false)}
                    machines={machines}
                    selectedDate={selectedDate}
                    onEntryAdded={() => {
                        loadEntries();
                    }}
                />
            </div>
        </AuthGuard>
    );
}
