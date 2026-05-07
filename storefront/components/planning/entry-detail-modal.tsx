"use client";

import { PlanningEntry, deleteFormVersion } from "../../lib/api-production";
import { useState } from "react";

interface EntryDetailModalProps {
    entry: PlanningEntry | null;
    onClose: () => void;
    onDelete?: () => void;
}

const STATUS_CONFIG: Record<PlanningEntry["status"], { bg: string; border: string; text: string; dot: string; badge: string; label: string; gradient: string }> = {
    planned:     { bg: "bg-amber-50",   border: "border-amber-200",  text: "text-amber-700",   dot: "bg-amber-400",   badge: "bg-amber-100 text-amber-700 ring-amber-200",    label: "Planifié",     gradient: "from-amber-500 to-orange-500" },
    in_progress: { bg: "bg-blue-50",    border: "border-blue-200",   text: "text-blue-700",    dot: "bg-blue-400",    badge: "bg-blue-100 text-blue-700 ring-blue-200",       label: "En cours",     gradient: "from-blue-500 to-sky-600" },
    completed:   { bg: "bg-emerald-50", border: "border-emerald-200",text: "text-emerald-700", dot: "bg-emerald-400", badge: "bg-emerald-100 text-emerald-700 ring-emerald-200", label: "Terminé",      gradient: "from-emerald-500 to-teal-600" },
    cancelled:   { bg: "bg-gray-50",    border: "border-gray-200",   text: "text-gray-500",    dot: "bg-gray-400",    badge: "bg-gray-100 text-gray-500 ring-gray-200",       label: "Annulé",       gradient: "from-gray-400 to-gray-500" },
};

const STATUS_ICONS: Record<PlanningEntry["status"], JSX.Element> = {
    planned: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    ),
    in_progress: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
    ),
    completed: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    cancelled: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
};

function formatDate(dateStr: string | undefined): string {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 mt-4 px-1">
            {children}
        </h4>
    );
}

function InfoItem({ icon, label, value, colorClass = "text-gray-900" }: { icon: React.ReactNode; label: string; value: React.ReactNode; colorClass?: string }) {
    return (
        <div className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0">
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-none mb-1">{label}</p>
                <div className={`text-sm font-bold truncate ${colorClass}`}>{value || "—"}</div>
            </div>
        </div>
    );
}

export function EntryDetailModal({ entry, onClose, onDelete }: EntryDetailModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    if (!entry) return null;

    const handleDelete = async () => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette planification ?")) return;
        
        try {
            setIsDeleting(true);
            await deleteFormVersion(entry.id);
            if (onDelete) onDelete();
            onClose();
        } catch (error) {
            console.error("Failed to delete entry:", error);
            alert("Erreur lors de la suppression");
        } finally {
            setIsDeleting(false);
        }
    };

    const cfg = STATUS_CONFIG[entry.status];
    const icon = STATUS_ICONS[entry.status];

    const timeDisplay = entry.startTime && entry.endTime
        ? `${entry.startTime} → ${entry.endTime}`
        : entry.startTime
        ? `Début à ${entry.startTime}`
        : "Non défini";

    const duration =
        entry.startTime && entry.endTime
            ? (() => {
                  const parts = entry.startTime.split(":").map(Number);
                  const sh = parts[0] ?? 0;
                  const sm = parts[1] ?? 0;
                  const eParts = entry.endTime!.split(":").map(Number);
                  const eh = eParts[0] ?? 0;
                  const em = eParts[1] ?? 0;
                  const totalMin = (eh * 60 + em) - (sh * 60 + sm);
                  if (totalMin <= 0) return null;
                  const h = Math.floor(totalMin / 60);
                  const m = totalMin % 60;
                  return h > 0 ? `${h}h${m > 0 ? m + "min" : ""}` : `${m}min`;
              })()
            : null;

    // Harmonisation "Viva"
    let displayQuality = entry.quality || "—";
    if (displayQuality.toUpperCase().includes("UNCOATED")) {
        displayQuality = "ELEGANCE";
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-md"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-lg bg-white rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                style={{ animation: "modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)" }}
            >
                {/* Header with status gradient */}
                <div className={`relative px-8 py-6 bg-gradient-to-br ${cfg.gradient}`}>
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/30 shadow-inner">
                                {icon}
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2.5 py-0.5 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/20">
                                        {cfg.label}
                                    </span>
                                    {entry.formNumber && (
                                        <span className="text-[10px] font-bold text-white/60 tracking-wider">
                                            #{entry.formNumber}
                                        </span>
                                    )}
                                </div>
                                <h2 className="text-2xl font-black text-white leading-tight drop-shadow-sm">
                                    {entry.productName}
                                </h2>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="h-10 px-4 bg-red-500/20 hover:bg-red-500 text-white border border-white/20 hover:border-red-500 rounded-xl text-xs font-bold transition-all flex items-center gap-2 backdrop-blur-md active:scale-95 disabled:opacity-50"
                            >
                                {isDeleting ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                )}
                                Supprimer
                            </button>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/10 transition-colors flex items-center justify-center backdrop-blur-md"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content Scrollable Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                    {entry.thumbnailUrl && (
                        <div className="bg-gray-50/50 p-8 flex justify-center border-b border-gray-100">
                            <div className="relative group">
                                <img 
                                    src={entry.thumbnailUrl} 
                                    alt={entry.productName} 
                                    className="w-56 h-56 object-contain rounded-3xl border border-gray-200 bg-white shadow-xl transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/5" />
                            </div>
                        </div>
                    )}

                    <div className="p-8 space-y-6">
                        {/* Section 1: Production */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <SectionTitle>Production & Planning</SectionTitle>
                            </div>
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                                label="Machine"
                                value={entry.machineName}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                                label="Date de production"
                                value={formatDate(entry.plannedDate)}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                                label="Créneau"
                                value={
                                    <div className="flex items-center gap-2">
                                        <span>{timeDisplay}</span>
                                        {duration && <span className="text-[10px] px-2 py-0.5 bg-sky-100 text-sky-600 rounded-full">{duration}</span>}
                                    </div>
                                }
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>}
                                label="Version"
                                value={<span className="font-mono text-gray-500">#{entry.formVersionId || entry.id}</span>}
                            />
                        </div>

                        {/* Section 2: Technical */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <SectionTitle>Spécifications Techniques</SectionTitle>
                            </div>
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                                label="Quantité"
                                value={`${entry.quantity} unité(s)`}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                                label="Répétition"
                                value={entry.repetition}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg>}
                                label="Qualité"
                                value={displayQuality}
                                colorClass={displayQuality === "ELEGANCE" ? "text-amber-600" : "text-gray-900"}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>}
                                label="Dimensions"
                                value={entry.dimensions}
                            />
                        </div>

                        {/* Section 3: Order */}
                        <div className="grid grid-cols-2 gap-4 pb-4">
                            <div className="col-span-2">
                                <SectionTitle>Commande & Client</SectionTitle>
                            </div>
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                                label="Client"
                                value={entry.customerName}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                                label="N° Commande"
                                value={entry.orderNumber}
                            />
                            <InfoItem
                                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                                label="Date Limite"
                                value={entry.dateNeeded ? new Date(entry.dateNeeded).toLocaleDateString('fr-FR') : "—"}
                                colorClass="text-red-600"
                            />
                        </div>
                    </div>
                </div>

                {/* Bottom Action */}
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="w-full h-12 bg-white hover:bg-gray-100 text-gray-900 border border-gray-200 rounded-2xl font-bold shadow-sm transition-all"
                    >
                        Fermer
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes modalIn {
                    from { opacity: 0; transform: scale(0.9) translateY(20px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e5e7eb;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #d1d5db;
                }
            `}</style>
        </div>
    );
}
