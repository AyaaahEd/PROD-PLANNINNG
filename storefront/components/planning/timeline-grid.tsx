"use client";

import { Machine } from "../../lib/api-machines";
import { PlanningEntry, deletePlanningEntry } from "../../lib/api-production";

type ViewMode = "day" | "week" | "month";

interface TimelineGridProps {
    machines: Machine[];
    selectedDate: string;
    viewMode: ViewMode;
    entries: PlanningEntry[];
    onEntriesChange: () => void;
    onAddProduct: () => void;
}

const STATUS_CONFIG: Record<PlanningEntry["status"], { bg: string; text: string; dot: string; label: string }> = {
    planned: { bg: "bg-amber-50 border-amber-200", text: "text-amber-700", dot: "bg-amber-400", label: "Planifié" },
    in_progress: { bg: "bg-blue-50 border-blue-200", text: "text-blue-700", dot: "bg-blue-400", label: "En cours" },
    completed: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-400", label: "Terminé" },
    cancelled: { bg: "bg-gray-50 border-gray-200", text: "text-gray-500", dot: "bg-gray-400", label: "Annulé" },
};

const DAYS_FR = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export function TimelineGrid({ machines, selectedDate, viewMode, entries, onEntriesChange, onAddProduct }: TimelineGridProps) {
    const currentDate = new Date(selectedDate);

    function getColumns(): { key: string; label: string; sublabel?: string }[] {
        if (viewMode === "day") {
            return Array.from({ length: 24 }, (_, i) => ({
                key: `h${i}`,
                label: `${i.toString().padStart(2, "0")}:00`,
            }));
        }
        if (viewMode === "week") {
            const startOfWeek = new Date(currentDate);
            const dayOfWeek = startOfWeek.getDay();
            startOfWeek.setDate(startOfWeek.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
            return Array.from({ length: 7 }, (_, i) => {
                const d = new Date(startOfWeek);
                d.setDate(d.getDate() + i);
                return {
                    key: d.toISOString().split("T")[0] || "",
                    label: DAYS_FR[d.getDay()] || "",
                    sublabel: d.getDate().toString(),
                };
            });
        }
        // month view — days of the month
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        return Array.from({ length: daysInMonth }, (_, i) => {
            const d = new Date(year, month, i + 1);
            return {
                key: d.toISOString().split("T")[0] || "",
                label: (i + 1).toString(),
                sublabel: DAYS_FR[d.getDay()],
            };
        });
    }

    function getEntriesForMachineAndColumn(machineId: string, columnKey: string): PlanningEntry[] {
        return entries.filter((e) => {
            if (e.machineId !== machineId) return false;
            if (viewMode === "day") {
                return e.plannedDate === selectedDate;
            }
            return e.plannedDate === columnKey;
        });
    }

    function handleDelete(entryId: string) {
        deletePlanningEntry(entryId);
        onEntriesChange();
    }

    const columns = getColumns();
    const today = new Date().toISOString().split("T")[0];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Grid Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span> Planifié
                        <span className="w-2 h-2 rounded-full bg-blue-400 ml-2"></span> En cours
                        <span className="w-2 h-2 rounded-full bg-emerald-400 ml-2"></span> Terminé
                    </div>
                </div>
                <div className="text-sm font-medium text-gray-600">
                    {machines.length} machine{machines.length !== 1 ? "s" : ""} · {entries.length} produit{entries.length !== 1 ? "s" : ""}
                </div>
            </div>

            {/* Scrollable grid */}
            <div className="overflow-x-auto">
                <div className={`${viewMode === "month" ? "min-w-[1600px]" : viewMode === "day" ? "min-w-[1400px]" : "min-w-[900px]"}`}>
                    {/* Column Headers */}
                    <div className="flex border-b border-gray-200 sticky top-0 z-20 bg-white">
                        <div className="w-36 min-w-[9rem] p-2 font-semibold text-xs text-gray-700 bg-gray-50 border-r border-gray-200 sticky left-0 z-30 flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            </svg>
                            Machines
                        </div>
                        {columns.map((col) => {
                            const isCurrentDay = col.key === today || (viewMode === "day" && selectedDate === today);
                            return (
                                <div key={col.key} className={`flex-1 min-w-[40px] p-2 text-center border-r border-gray-100 ${isCurrentDay ? "bg-indigo-50" : ""}`}>
                                    <div className={`text-xs font-semibold ${isCurrentDay ? "text-indigo-600" : "text-gray-500"}`}>
                                        {col.label}
                                    </div>
                                    {col.sublabel && (
                                        <div className={`text-[10px] ${isCurrentDay ? "text-indigo-400" : "text-gray-400"}`}>
                                            {col.sublabel}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Machine Rows */}
                    {machines.map((machine) => (
                        <div key={machine.machineId} className="flex border-b border-gray-100 group hover:bg-gray-50/50 transition-colors">
                            <div className="w-36 min-w-[9rem] p-2 border-r border-gray-200 bg-white sticky left-0 z-10">
                                <div className="flex items-center gap-1.5">
                                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${machine.status === "AVAILABLE" ? "bg-emerald-400" :
                                        machine.status === "BUSY" ? "bg-blue-400" :
                                            machine.status === "MAINTENANCE" ? "bg-amber-400" : "bg-red-400"
                                        }`} />
                                    <span className="text-xs font-medium text-gray-900 truncate">{machine.name}</span>
                                </div>
                                <div className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wider">{machine.status}</div>
                            </div>
                            {columns.map((col) => {
                                const cellEntries = getEntriesForMachineAndColumn(machine.machineId, col.key);
                                const isCurrentDay = col.key === today;
                                return (
                                    <div
                                        key={col.key}
                                        className={`flex-1 min-w-[36px] border-r border-dashed border-gray-100 min-h-[40px] relative cursor-pointer hover:bg-indigo-50/20 transition-colors ${isCurrentDay ? "bg-indigo-50/10" : ""
                                            }`}
                                        onClick={() => cellEntries.length === 0 && onAddProduct()}
                                    >
                                        {cellEntries.map((entry) => {
                                            const config = STATUS_CONFIG[entry.status];
                                            return (
                                                <div
                                                    key={entry.id}
                                                    className={`${config.bg} border rounded m-px group/entry relative overflow-hidden`}
                                                    title={`${entry.productName} (x${entry.quantity}) — ${config.label}`}
                                                >
                                                    {/* Product info — single line */}
                                                    <div className="flex items-center gap-px px-1 py-px">
                                                        <span className={`w-1 h-1 rounded-full flex-shrink-0 ${config.dot}`} />
                                                        <span className={`text-[7px] font-semibold truncate ${config.text}`}>
                                                            {entry.productName}
                                                        </span>
                                                    </div>
                                                    {/* Actions — visible on hover */}
                                                    <div className="hidden group-hover/entry:flex items-center justify-end gap-px absolute top-0 right-0 bg-white/90 rounded-bl px-0.5 py-px">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                                                            className="w-3 h-3 flex items-center justify-center rounded bg-red-100 hover:bg-red-200 text-red-500 transition-colors"
                                                            title="Supprimer"
                                                        >
                                                            <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {/* Add hint on hover for empty cells */}
                                        {cellEntries.length === 0 && (
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                <svg className="w-3 h-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}

                    {/* Empty state */}
                    {machines.length === 0 && (
                        <div className="p-12 text-center">
                            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            </svg>
                            <p className="text-gray-500 font-medium">Aucune machine configurée</p>
                            <p className="text-gray-400 text-sm mt-1">Allez dans la page Machines pour en ajouter.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
