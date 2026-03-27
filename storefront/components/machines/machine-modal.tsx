"use client";

import { useState, useEffect } from "react";
import {
    Machine, CreateMachineRequest,
    MachineProcessing, MachineProcessus, MachineStatus, MachineSpeed, MachineWorkTimes, SpeedType,
    createMachine, updateMachine, deleteMachine
} from "../../lib/api-machines";

interface MachineModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    machine?: Machine | null;
}

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const SPEED_TYPES: SpeedType[] = ["SQUARE_METER_RANGE", "PIECES_RANGE", "METER", "METER_CIRCUMFERENCE"];
const PROCESSING_TYPES: MachineProcessing[] = ["PRINTING", "CUTTING", "COATING", "SEWING", "PACKAGING"];
const PROCESSUS_TYPES: MachineProcessus[] = ["FORM", "JOB", "BOTH"];
const STATUS_TYPES: MachineStatus[] = ["OPERATIONAL", "MAINTENANCE", "OFFLINE"];

const defaultSchedule = () => DAYS.map(day => ({ dayOfWeek: day, startTime: "08:00", endTime: "17:00", enabled: true }));

type DaySchedule = { dayOfWeek: string; startTime: string; endTime: string; enabled: boolean };

type SpeedRow = {
    qualityCode: string;
    speed: string;
    unit: string;
    speedType: SpeedType;
    efficiency: string;
    range: string;
};

export function MachineModal({ isOpen, onClose, onSave, machine }: MachineModalProps) {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Tab 1 - Basic info
    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [status, setStatus] = useState<MachineStatus>("OPERATIONAL");
    const [processus, setProcessus] = useState<MachineProcessus>("BOTH");
    const [processing, setProcessing] = useState<MachineProcessing>("PRINTING");
    const [efficiency, setEfficiency] = useState("100");
    const [setupTime, setSetupTime] = useState("0");
    const [setupUnit, setSetupUnit] = useState("Minutes");

    // Tab 2 - Speeds
    const [speeds, setSpeeds] = useState<SpeedRow[]>([
        { qualityCode: "", speed: "", unit: "m/h", speedType: "METER", efficiency: "0.85", range: "" }
    ]);

    // Tab 3 - Work schedule
    const [schedule, setSchedule] = useState<DaySchedule[]>(defaultSchedule());

    useEffect(() => {
        if (machine) {
            setName(machine.name);
            setLocation(machine.location || "");
            setStatus(machine.status || "OPERATIONAL");
            setProcessus(machine.processus || "BOTH");
            setProcessing(machine.processing || "PRINTING");
            setEfficiency(machine.efficiency ? machine.efficiency.toString() : "100");
            setSetupTime(machine.setup?.setupTime?.toString() || "0");
            setSetupUnit(machine.setup?.unit || "Minutes");

            if (machine.speeds && machine.speeds.length > 0) {
                setSpeeds(machine.speeds.map(s => ({
                    qualityCode: s.qualityCode,
                    speed: s.speed.toString(),
                    unit: s.unit || "m/h",
                    speedType: s.speedType,
                    efficiency: s.efficiency?.toString() || "0.85",
                    range: s.range?.toString() || "",
                })));
            } else {
                setSpeeds([{ qualityCode: "", speed: "", unit: "m/h", speedType: "METER", efficiency: "0.85", range: "" }]);
            }

            if (machine.workTimes?.regular && machine.workTimes.regular.length > 0) {
                const loaded = DAYS.map(day => {
                    const existing = machine.workTimes!.regular!.find(r => r.dayOfWeek === day);
                    if (existing) return { dayOfWeek: day, startTime: existing.startTime, endTime: existing.endTime, enabled: true };
                    return { dayOfWeek: day, startTime: "08:00", endTime: "17:00", enabled: false };
                });
                setSchedule(loaded);
            } else {
                setSchedule(defaultSchedule());
            }
        } else {
            setName(""); setLocation(""); setStatus("OPERATIONAL"); setProcessus("BOTH");
            setProcessing("PRINTING"); setEfficiency("100");
            setSetupTime("0"); setSetupUnit("Minutes");
            setSpeeds([{ qualityCode: "", speed: "", unit: "m/h", speedType: "METER", efficiency: "0.85", range: "" }]);
            setSchedule(defaultSchedule());
        }
        setError("");
        setActiveTab(0);
    }, [machine, isOpen]);

    if (!isOpen) return null;

    const addSpeedRow = () => setSpeeds([...speeds, { qualityCode: "", speed: "", unit: "m/h", speedType: "METER", efficiency: "0.85", range: "" }]);
    const removeSpeedRow = (i: number) => setSpeeds(speeds.filter((_, idx) => idx !== i));
    const updateSpeed = (i: number, field: keyof SpeedRow, value: string) => {
        const copy = [...speeds];
        (copy[i] as any)[field] = value;
        setSpeeds(copy);
    };
    const updateScheduleDay = (i: number, field: keyof DaySchedule, value: any) => {
        const copy = [...schedule];
        (copy[i] as any)[field] = value;
        setSchedule(copy);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const validSpeeds: MachineSpeed[] = speeds
            .filter(s => s.qualityCode && s.speed)
            .map(s => ({
                qualityCode: s.qualityCode,
                speed: parseFloat(s.speed),
                unit: s.unit,
                speedType: s.speedType,
                efficiency: s.efficiency ? parseFloat(s.efficiency) : 0.85,
                range: s.range ? parseFloat(s.range) : undefined,
            }));

        const workTimes: MachineWorkTimes = {
            regular: schedule.filter(d => d.enabled).map(d => ({
                dayOfWeek: d.dayOfWeek,
                startTime: d.startTime,
                endTime: d.endTime,
            })),
        };

        const payload: CreateMachineRequest = {
            name,
            location: location || undefined,
            status,
            processus,
            processing,
            efficiency: efficiency ? parseFloat(efficiency) : undefined,
            setup: { setupTime: parseInt(setupTime) || 0, unit: setupUnit },
            speeds: validSpeeds,
            workTimes,
        };

        try {
            if (machine) {
                await updateMachine(machine.id, payload);
            } else {
                await createMachine(payload);
            }
            onSave();
            onClose();
        } catch (err) {
            setError("Échec de la sauvegarde. Vérifiez que le backend est disponible.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!machine || !confirm(`Êtes-vous sûr de vouloir supprimer la machine "${machine.name}" ?`)) return;
        setLoading(true);
        try {
            await deleteMachine(machine.id);
            onSave();
            onClose();
        } catch (err) {
            setError("Échec de la suppression. Vérifiez que le backend est disponible.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const tabs = ["Info de base", "Vitesses", "Horaires"];

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl my-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">
                        {machine ? "Modifier la machine" : "Nouvelle machine"}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100 px-6">
                    {tabs.map((tab, idx) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(idx)}
                            className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors mr-1 ${
                                activeTab === idx
                                    ? "border-violet-500 text-violet-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            <span className={`mr-2 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                                activeTab === idx ? "bg-violet-100 text-violet-600" : "bg-gray-100 text-gray-500"
                            }`}>{idx + 1}</span>
                            {tab}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-6 py-5 min-h-[340px]">
                        {error && (
                            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
                        )}

                        {/* ── TAB 1: Info de base ─────────────────────────── */}
                        {activeTab === 0 && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la machine <span className="text-red-500">*</span></label>
                                    <input
                                        type="text" required value={name}
                                        onChange={e => setName(e.target.value)}
                                        placeholder="ex: Colaris Printer 1"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Emplacement</label>
                                    <input
                                        type="text" value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        placeholder="ex: Atelier A, Hall 2..."
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type de machine <span className="text-red-500">*</span></label>
                                        <select
                                            value={processing} required
                                            onChange={e => setProcessing(e.target.value as MachineProcessing)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none bg-white"
                                        >
                                            {PROCESSING_TYPES.map(p => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Statut <span className="text-red-500">*</span></label>
                                        <select
                                            value={status} required
                                            onChange={e => setStatus(e.target.value as MachineStatus)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none bg-white"
                                        >
                                            {STATUS_TYPES.map(p => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Processus <span className="text-red-500">*</span></label>
                                        <select
                                            value={processus} required
                                            onChange={e => setProcessus(e.target.value as MachineProcessus)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none bg-white"
                                        >
                                            {PROCESSUS_TYPES.map(p => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Efficacité (%)</label>
                                        <input
                                            type="number" min="0" max="100" value={efficiency}
                                            onChange={e => setEfficiency(e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Temps de préparation</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="number" min="0" value={setupTime}
                                                onChange={e => setSetupTime(e.target.value)}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                                            />
                                            <select
                                                value={setupUnit}
                                                onChange={e => setSetupUnit(e.target.value)}
                                                className="border border-gray-300 rounded-lg px-2 py-2.5 text-sm bg-white focus:ring-2 focus:ring-violet-500 outline-none"
                                            >
                                                <option>Minutes</option>
                                                <option>Heures</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── TAB 2: Vitesses ─────────────────────────────── */}
                        {activeTab === 1 && (
                            <div>
                                <p className="text-xs text-gray-500 mb-3">Configurez les vitesses par code qualité. Ces données sont utilisées pour le calcul de capacité.</p>
                                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                                    {speeds.map((s, i) => (
                                        <div key={i} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-semibold text-gray-500">Vitesse #{i + 1}</span>
                                                {speeds.length > 1 && (
                                                    <button type="button" onClick={() => removeSpeedRow(i)} className="text-red-400 hover:text-red-600 text-xs">
                                                        Supprimer
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="text-xs text-gray-600 mb-0.5 block">Code qualité</label>
                                                    <input type="text" value={s.qualityCode} placeholder="ex: QL_001"
                                                        onChange={e => updateSpeed(i, "qualityCode", e.target.value)}
                                                        className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-600 mb-0.5 block">Vitesse</label>
                                                    <div className="flex gap-1">
                                                        <input type="number" value={s.speed} placeholder="0"
                                                            onChange={e => updateSpeed(i, "speed", e.target.value)}
                                                            className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                        />
                                                        <select value={s.unit} onChange={e => updateSpeed(i, "unit", e.target.value)}
                                                            className="border border-gray-300 rounded-lg px-1 py-1.5 text-xs bg-white focus:ring-1 focus:ring-violet-500 outline-none">
                                                            <option>m/h</option>
                                                            <option>units/h</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-600 mb-0.5 block">Type de formule</label>
                                                    <select value={s.speedType} onChange={e => updateSpeed(i, "speedType", e.target.value)}
                                                        className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:ring-1 focus:ring-violet-500 outline-none">
                                                        {SPEED_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-600 mb-0.5 block">Efficacité (0–1)</label>
                                                    <input type="number" value={s.efficiency} step="0.01" min="0" max="1" placeholder="0.85"
                                                        onChange={e => updateSpeed(i, "efficiency", e.target.value)}
                                                        className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                    />
                                                </div>
                                                {(s.speedType === "SQUARE_METER_RANGE" || s.speedType === "PIECES_RANGE") && (
                                                    <div className="col-span-2">
                                                        <label className="text-xs text-gray-600 mb-0.5 block">Range (diviseur)</label>
                                                        <input type="number" value={s.range} placeholder="1"
                                                            onChange={e => updateSpeed(i, "range", e.target.value)}
                                                            className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={addSpeedRow}
                                    className="mt-3 flex items-center gap-1 text-sm text-violet-600 hover:text-violet-800 font-medium">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Ajouter une vitesse
                                </button>
                            </div>
                        )}

                        {/* ── TAB 3: Horaires ──────────────────────────────── */}
                        {activeTab === 2 && (
                            <div>
                                <p className="text-xs text-gray-500 mb-3">Définissez les heures de travail régulières. Ces horaires sont utilisés pour le calcul des dates de fin.</p>
                                <div className="space-y-2">
                                    {schedule.map((day, i) => (
                                        <div key={day.dayOfWeek} className={`flex items-center gap-3 p-2 rounded-lg border ${day.enabled ? "border-violet-200 bg-violet-50/50" : "border-gray-100 bg-gray-50"}`}>
                                            <input type="checkbox" checked={day.enabled}
                                                onChange={e => updateScheduleDay(i, "enabled", e.target.checked)}
                                                className="w-4 h-4 accent-violet-600"
                                            />
                                            <span className={`text-xs font-medium w-24 ${day.enabled ? "text-violet-700" : "text-gray-400"}`}>
                                                {day.dayOfWeek}
                                            </span>
                                            {day.enabled ? (
                                                <>
                                                    <input type="time" value={day.startTime}
                                                        onChange={e => updateScheduleDay(i, "startTime", e.target.value)}
                                                        className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                    />
                                                    <span className="text-gray-400 text-xs">→</span>
                                                    <input type="time" value={day.endTime}
                                                        onChange={e => updateScheduleDay(i, "endTime", e.target.value)}
                                                        className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
                                                    />
                                                </>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">— Jour non travaillé</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                        <div className="flex gap-2">
                            {activeTab > 0 && (
                                <button type="button" onClick={() => setActiveTab(activeTab - 1)}
                                    className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                                    ← Précédent
                                </button>
                            )}
                            {activeTab < tabs.length - 1 && (
                                <button type="button" onClick={() => setActiveTab(activeTab + 1)}
                                    className="px-4 py-2 text-sm text-violet-600 border border-violet-300 rounded-lg hover:bg-violet-50 transition-colors">
                                    Suivant →
                                </button>
                            )}
                        </div>
                        <div className="flex gap-3">
                            {machine && (
                                <button type="button" onClick={handleDelete} disabled={loading}
                                    className="px-4 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 font-medium transition-colors disabled:opacity-50">
                                    🗑 Supprimer
                                </button>
                            )}
                            <button type="button" onClick={onClose}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors" disabled={loading}>
                                Annuler
                            </button>
                            <button type="submit" disabled={loading}
                                className="px-5 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors shadow-sm">
                                {loading ? "Sauvegarde..." : machine ? "Modifier" : "Créer la machine"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
