"use client";

import { useState } from "react";

type ViewMode = "day" | "week" | "month";

const DAY_INITIALS = ["D", "L", "M", "M", "J", "V", "S"];

interface FilterBarProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
    onAddProduct: () => void;
}

const MONTHS_FR = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

export function FilterBar({ selectedDate, onDateChange, viewMode, onViewModeChange, onAddProduct }: FilterBarProps) {
    const [showFilters, setShowFilters] = useState(false);
    const currentDate = new Date(selectedDate);
    const today = new Date();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const day = currentDate.getDate();

    // Get days in current month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    function navigateMonth(delta: number) {
        const newDate = new Date(year, month + delta, 1);
        onDateChange(formatDate(newDate));
    }

    function navigateDay(delta: number) {
        const newDate = new Date(year, month, day + delta);
        onDateChange(formatDate(newDate));
    }

    function navigateWeek(delta: number) {
        const newDate = new Date(year, month, day + delta * 7);
        onDateChange(formatDate(newDate));
    }

    function selectDay(d: number) {
        onDateChange(formatDate(new Date(year, month, d)));
    }

    function goToToday() {
        onDateChange(formatDate(today));
    }

    function formatDate(d: Date): string {
        return d.toISOString().split("T")[0] || "";
    }

    const isToday = (d: number) =>
        d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

    const isSelected = (d: number) => d === day;

    return (
        <div className="mb-6 space-y-3">
            {/* Main Navigation Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 px-4 py-3">
                {/* Row 1: Date + Controls — all inline */}
                <div className="flex items-center gap-3">
                    {/* Date Navigation */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => navigateMonth(-1)} className="p-1 rounded-md hover:bg-gray-100 text-gray-400 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <span className="text-sm font-bold text-gray-800 whitespace-nowrap">
                            {day} {MONTHS_FR[month]} {year}
                        </span>
                        <button onClick={() => navigateMonth(1)} className="p-1 rounded-md hover:bg-gray-100 text-gray-400 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    <button onClick={goToToday} className="px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors flex-shrink-0">
                        Aujourd&apos;hui
                    </button>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-0.5 bg-gray-100 rounded-lg p-0.5 flex-shrink-0">
                        {([["day", "Jour"], ["week", "Sem."], ["month", "Mois"]] as [ViewMode, string][]).map(
                            ([mode, label]) => (
                                <button
                                    key={mode}
                                    onClick={() => onViewModeChange(mode)}
                                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${viewMode === mode
                                        ? "bg-white text-indigo-700 shadow-sm"
                                        : "text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    {label}
                                </button>
                            )
                        )}
                    </div>

                    {/* Filters + Add */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 bg-gray-50 rounded-md hover:bg-gray-100 border border-gray-200 transition-all flex-shrink-0"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        Filtres
                    </button>
                    <button
                        onClick={onAddProduct}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-md hover:from-indigo-500 hover:to-purple-500 shadow-sm shadow-indigo-500/20 transition-all flex-shrink-0"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Ajouter
                    </button>
                </div>

                {/* Row 2: Day pills */}
                <div className="mt-2 flex items-center gap-1">
                    <button
                        onClick={() => viewMode === "day" ? navigateDay(-1) : viewMode === "week" ? navigateWeek(-1) : navigateMonth(-1)}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors flex-shrink-0"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <div className="flex-1 overflow-x-auto no-scrollbar">
                        <div className="flex gap-px">
                            {days.map((d) => {
                                const dayOfWeek = new Date(year, month, d).getDay();
                                const isMonday = dayOfWeek === 1 && d > 1;
                                return (
                                    <button
                                        key={d}
                                        onClick={() => selectDay(d)}
                                        className={`flex-shrink-0 w-6 h-8 rounded text-[10px] font-medium transition-all flex flex-col items-center justify-center leading-none ${isMonday ? "ml-1" : ""
                                            } ${isSelected(d)
                                                ? "bg-indigo-600 text-white shadow-sm"
                                                : isToday(d)
                                                    ? "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300"
                                                    : dayOfWeek === 0 || dayOfWeek === 6
                                                        ? "text-gray-400 hover:bg-gray-100"
                                                        : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        <span className="font-bold leading-none">{d}</span>
                                        <span className={`text-[7px] ${isSelected(d) ? "text-white/60" : "text-gray-400"}`}>{DAY_INITIALS[dayOfWeek]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        onClick={() => viewMode === "day" ? navigateDay(1) : viewMode === "week" ? navigateWeek(1) : navigateMonth(1)}
                        className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors flex-shrink-0"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Collapsible Filters */}
            {showFilters && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 animate-fade-in-up">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        {[
                            { label: "Form ID", placeholder: "Rechercher..." },
                            { label: "Version", placeholder: "Rechercher..." },
                            { label: "Job ID", placeholder: "Rechercher..." },
                            { label: "Client", placeholder: "Rechercher..." },
                            { label: "Design ID", placeholder: "Rechercher..." },
                            { label: "Commande", placeholder: "Rechercher..." },
                        ].map((field) => (
                            <div key={field.label}>
                                <label className="block text-xs font-medium text-gray-500 mb-1">{field.label}</label>
                                <input
                                    type="text"
                                    placeholder={field.placeholder}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
