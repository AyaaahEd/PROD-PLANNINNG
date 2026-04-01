"use client";

import { useState } from "react";

interface FilterBarProps {
    onAddProduct: () => void;
    onFilterChange?: (filters: any) => void;
}

const INPUT_CLASS = "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 bg-white placeholder-gray-400";

export function FilterBar({ onAddProduct, onFilterChange }: FilterBarProps) {
    const [filters, setFilters] = useState({
        formId: "", formVersionId: "", jobId: "", subResultId: "", rollOutId: "", orderId: "",
        customer: "", designId: "", onlyReservations: false,
    });

    const updateFilter = (key: string, value: any) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        if (onFilterChange) onFilterChange(newFilters);
    };

    return (
        <div className="bg-white rounded border border-gray-200">
            <div className="px-4 py-2.5 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-green-800 italic">Filtres</h3>
            </div>
            <div className="px-4 py-4">
                {/* Row 1: 6 fields evenly spaced */}
                <div className="flex flex-wrap gap-4 mb-4">
                    <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">Form ID</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.formId} onChange={(e) => updateFilter("formId", e.target.value)} />
                    </div>
                    <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">Form version ID</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.formVersionId} onChange={(e) => updateFilter("formVersionId", e.target.value)} />
                    </div>
                    <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">Job ID</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.jobId} onChange={(e) => updateFilter("jobId", e.target.value)} />
                    </div>
                    <div className="flex-1 min-w-[140px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">ID de résultat du travail</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.subResultId} onChange={(e) => updateFilter("subResultId", e.target.value)} />
                    </div>
                    <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">Roll Out ID</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.rollOutId} onChange={(e) => updateFilter("rollOutId", e.target.value)} />
                    </div>
                    <div className="flex-1 min-w-[130px]">
                        <label className="block text-xs font-semibold text-green-700 mb-1">Numéro de commande</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.orderId} onChange={(e) => updateFilter("orderId", e.target.value)} />
                    </div>
                </div>
                {/* Row 2: Client, Design ID, Only reservations */}
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="min-w-[120px]" style={{ flex: "0 0 auto", width: "calc((100% - 5 * 1rem) / 6)" }}>
                        <label className="block text-xs font-semibold text-green-700 mb-1">Client</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.customer} onChange={(e) => updateFilter("customer", e.target.value)} />
                    </div>
                    <div className="min-w-[120px]" style={{ flex: "0 0 auto", width: "calc((100% - 5 * 1rem) / 6)" }}>
                        <label className="block text-xs font-semibold text-green-700 mb-1">Design ID</label>
                        <input type="text" placeholder="Rechercher" className={INPUT_CLASS} value={filters.designId} onChange={(e) => updateFilter("designId", e.target.value)} />
                    </div>
                    <div className="flex items-center gap-2.5 pb-1">
                        <span className="text-xs font-semibold text-green-600 italic whitespace-nowrap">Only reservations</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={filters.onlyReservations}
                                onChange={(e) => updateFilter("onlyReservations", e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-colors"></div>
                            <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
