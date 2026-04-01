"use client";

import { PlanningEntry } from "../../lib/api-production";

interface EntryDetailModalProps {
    entry: PlanningEntry | null;
    onClose: () => void;
}

const STATUS_CONFIG: Record<PlanningEntry["status"], { bg: string; border: string; text: string; dot: string; badge: string; label: string }> = {
    planned:     { bg: "bg-amber-50",   border: "border-amber-200",  text: "text-amber-700",   dot: "bg-amber-400",   badge: "bg-amber-100 text-amber-700 ring-amber-200",    label: "Planifié" },
    in_progress: { bg: "bg-blue-50",    border: "border-blue-200",   text: "text-blue-700",    dot: "bg-blue-400",    badge: "bg-blue-100 text-blue-700 ring-blue-200",       label: "En cours" },
    completed:   { bg: "bg-emerald-50", border: "border-emerald-200",text: "text-emerald-700", dot: "bg-emerald-400", badge: "bg-emerald-100 text-emerald-700 ring-emerald-200", label: "Terminé" },
    cancelled:   { bg: "bg-gray-50",    border: "border-gray-200",   text: "text-gray-500",    dot: "bg-gray-400",    badge: "bg-gray-100 text-gray-500 ring-gray-200",       label: "Annulé" },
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

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-500 mt-0.5">
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
                <p className="text-sm font-semibold text-gray-800 break-words">{value || "—"}</p>
            </div>
        </div>
    );
}

export function EntryDetailModal({ entry, onClose }: EntryDetailModalProps) {
    if (!entry) return null;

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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
                style={{ animation: "fadeInScale 0.2s ease-out" }}
            >
                {/* Header with gradient based on status */}
                <div
                    className={`relative px-6 py-5 ${
                        entry.status === "planned"     ? "bg-gradient-to-r from-amber-500 to-orange-500" :
                        entry.status === "in_progress" ? "bg-gradient-to-r from-blue-500 to-sky-600" :
                        entry.status === "completed"   ? "bg-gradient-to-r from-emerald-500 to-teal-600" :
                                                         "bg-gradient-to-r from-gray-400 to-gray-500"
                    }`}
                >
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {/* Status badge + icon */}
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white">
                            {icon}
                        </div>
                        <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold text-white tracking-wide uppercase">
                            {cfg.label}
                        </span>
                    </div>

                    {/* Product name */}
                    <h2 className="text-xl font-bold text-white leading-tight pr-8">
                        {entry.productName}
                    </h2>
                    <p className="text-white/70 text-sm mt-1">
                        Réservation de production
                    </p>
                </div>

                {/* Body */}
                <div className="px-6 py-2 divide-y divide-gray-100">
                    <InfoRow
                        icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                        }
                        label="Machine"
                        value={entry.machineName}
                    />

                    <InfoRow
                        icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        }
                        label="Quantité"
                        value={
                            <span className="inline-flex items-center gap-1.5">
                                <span className="text-lg font-bold text-gray-900">{entry.quantity}</span>
                                <span className="text-gray-400 font-normal text-xs">unité(s)</span>
                            </span>
                        }
                    />

                    <InfoRow
                        icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        }
                        label="Date planifiée"
                        value={formatDate(entry.plannedDate)}
                    />

                    <InfoRow
                        icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                        label="Créneau horaire"
                        value={
                            <span className="flex items-center gap-2">
                                <span>{timeDisplay}</span>
                                {duration && (
                                    <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full font-medium">
                                        {duration}
                                    </span>
                                )}
                            </span>
                        }
                    />

                    {entry.notes && (
                        <InfoRow
                            icon={
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            }
                            label="Notes"
                            value={entry.notes}
                        />
                    )}

                    <InfoRow
                        icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                            </svg>
                        }
                        label="ID de réservation"
                        value={
                            <span className="font-mono text-xs text-gray-500">{entry.id}</span>
                        }
                    />
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 px-4 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-all"
                    >
                        Fermer
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeInScale {
                    from { opacity: 0; transform: scale(0.95) translateY(8px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
            `}</style>
        </div>
    );
}
