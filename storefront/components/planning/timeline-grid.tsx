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
    onEntryClick: (entry: PlanningEntry) => void;
    onCellClick?: (machine: Machine, date: string, hour: number) => void;
}

const STATUS_CONFIG: Record<PlanningEntry["status"], { bg: string; border: string; text: string; dot: string; label: string }> = {
    planned: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-700", dot: "bg-amber-400", label: "Planifié" },
    in_progress: { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-700", dot: "bg-blue-400", label: "En cours" },
    completed: { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-700", dot: "bg-emerald-400", label: "Terminé" },
    cancelled: { bg: "bg-gray-50", border: "border-gray-300", text: "text-green-500", dot: "bg-gray-400", label: "Annulé" },
};

const DAYS_FR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function TimelineGrid({ machines, selectedDate, viewMode, entries, onEntriesChange, onAddProduct, onEntryClick, onCellClick }: TimelineGridProps) {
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
                if (e.plannedDate !== selectedDate) return false;
                if (!e.startTime) return true;
                
                const columnHour = parseInt(columnKey.substring(1));
                const startHour = e.startTime ? parseInt(e.startTime.split(':')[0] || '0') : 0;
                const endHour = e.endTime ? parseInt(e.endTime.split(':')[0] || startHour.toString()) : startHour;
                
                return columnHour >= startHour && columnHour <= endHour;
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
        <div className="bg-white rounded border border-gray-300 overflow-hidden">
            {/* Scrollable grid */}
            <div className="overflow-x-auto">
                <div className={`${viewMode === "month" ? "min-w-[2400px]" : viewMode === "day" ? "min-w-[2000px]" : "min-w-[1200px]"}`}>
                    {/* Column Headers */}
                    <div className="flex border-b border-gray-300 sticky top-0 z-20">
                        {/* Machine Column Header */}
                        <div className="w-64 min-w-[16rem] px-4 py-3 font-bold text-sm text-green-800 bg-gray-50 border-r border-gray-300 sticky left-0 z-30">
                            Machines
                        </div>
                        {/* Time/Date Column Headers */}
                        {columns.map((col) => {
                            const isCurrentDay = col.key === today || (viewMode === "day" && selectedDate === today);
                            return (
                                <div
                                    key={col.key}
                                    className={`flex-1 min-w-[80px] px-1 py-3 text-center border-r border-gray-200 ${isCurrentDay ? "bg-blue-50" : "bg-gray-50"}`}
                                >
                                    <div className={`text-xs font-bold ${isCurrentDay ? "text-blue-600" : "text-green-600"}`}>
                                        {col.label}
                                    </div>
                                    {col.sublabel && (
                                        <div className={`text-[11px] mt-0.5 font-medium ${isCurrentDay ? "text-blue-400" : "text-gray-400"}`}>
                                            {col.sublabel}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Machine Rows */}
                    {machines.map((machine) => (
                        <div key={machine.id} className="flex border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                            {/* Machine Name */}
                            <div className="w-64 min-w-[16rem] px-4 py-3 border-r border-gray-300 bg-white sticky left-0 z-10 flex items-center">
                                <span className="text-sm font-medium text-green-800">{machine.name}</span>
                            </div>

                            {/* Timeline Cells */}
                            {columns.map((col) => {
                                const cellEntries = getEntriesForMachineAndColumn(machine.id, col.key);
                                const isCurrentDay = col.key === today;
                                const isPlanningDisabled = machine.name.toLowerCase().includes("cutting") || machine.name.toLowerCase().includes("coating");
                                
                                return (
                                    <div
                                        key={col.key}
                                        className={`flex-1 min-w-[80px] border-r border-gray-200 min-h-[100px] relative transition-colors ${isCurrentDay ? "bg-blue-50/20" : ""} ${isPlanningDisabled ? "cursor-not-allowed bg-gray-50/30" : "cursor-pointer hover:bg-gray-50"}`}
                                        onClick={() => {
                                            if (isPlanningDisabled) return;
                                            if (cellEntries.length === 0) {
                                                if (onCellClick && viewMode === "day") {
                                                    const hour = parseInt(col.key.substring(1));
                                                    onCellClick(machine, selectedDate, hour);
                                                } else {
                                                    onAddProduct();
                                                }
                                            }
                                        }}
                                    >
                                        {cellEntries.map((entry) => {
                                            const config = STATUS_CONFIG[entry.status];
                                            const timeStr = entry.startTime && entry.endTime ? ` [${entry.startTime} - ${entry.endTime}]` : entry.startTime ? ` [${entry.startTime}]` : "";

                                            let displayText = entry.productName;
                                            let badgeColor = "";

                                            if (entry.quality) {
                                                let q = entry.quality.toLowerCase();
                                                displayText = entry.quality;
                                                
                                                if (q.includes("uncoated")) {
                                                    displayText = "Elegance";
                                                    q = "elegance";
                                                }
                                                
                                                if (q.includes("viva")) {
                                                    badgeColor = "bg-pink-500";
                                                } else if (q.includes("elegance")) {
                                                    badgeColor = "bg-amber-500";
                                                } else if (q.includes("velvet")) {
                                                    badgeColor = "bg-[#7000b2]";
                                                } else {
                                                    badgeColor = "bg-gray-500";
                                                }
                                            }

                                            return (
                                                <div
                                                    key={entry.id}
                                                    className={`${config.bg} ${config.border} border rounded m-0.5 group/entry relative overflow-hidden cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-150 flex items-center min-h-[32px]`}
                                                    title={`${entry.productName} (x${entry.quantity})${timeStr} — ${config.label} — ${entry.quality || 'N/A'}`}
                                                    onClick={(e) => { e.stopPropagation(); onEntryClick(entry); }}
                                                >
                                                    {/* Ligne verticale de couleur pour la qualité */}
                                                    {badgeColor && (
                                                        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${badgeColor} shadow-[1px_0_2px_rgba(0,0,0,0.1)]`} />
                                                    )}
                                                    
                                                    {/* Contenu textuel */}
                                                    <div className={`flex items-center gap-1.5 py-1.5 px-2 ${badgeColor ? 'ml-1.5' : ''} w-full`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
                                                        <span className={`text-[10px] font-bold truncate ${config.text}`}>
                                                            {displayText}
                                                        </span>
                                                    </div>
                                                    <div className="hidden group-hover/entry:flex items-center gap-0.5 absolute top-0 right-0 bg-white/90 rounded-bl px-1 py-0.5">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); onEntryClick(entry); }}
                                                            className="w-4 h-4 flex items-center justify-center rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-500 transition-colors"
                                                            title="Voir détails"
                                                        >
                                                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                                                            className="w-4 h-4 flex items-center justify-center rounded bg-red-100 hover:bg-red-200 text-red-500 transition-colors"
                                                            title="Supprimer"
                                                        >
                                                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {cellEntries.length === 0 && !isPlanningDisabled && (
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                            </div>
                                        )}
                                        {isPlanningDisabled && cellEntries.length === 0 && (
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                <svg className="w-4 h-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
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
                        <div className="p-16 text-center">
                            <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            </svg>
                            <p className="text-green-500 font-semibold">Aucune machine configurée</p>
                            <p className="text-gray-400 text-sm mt-1">Allez dans la page Machines pour en ajouter.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
