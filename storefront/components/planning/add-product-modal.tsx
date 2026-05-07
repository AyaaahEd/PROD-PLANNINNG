"use client";

import { useState, useEffect } from "react";
import { Machine } from "../../lib/api-machines";
import { 
    PlanningEntry, savePlanningEntry, checkPlanningConflict, ConflictResult,
    fetchForms, createFormVersion, Form
} from "../../lib/api-production";

interface AddProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    machines: Machine[];
    selectedDate: string;
    initialMachineId?: string;
    initialStartTime?: string;
    initialFormId?: string;
    onEntryAdded: (entry: PlanningEntry) => void;
}

export function AddProductModal({ isOpen, onClose, machines, selectedDate, initialMachineId, initialStartTime, initialFormId, onEntryAdded }: AddProductModalProps) {
    const [productName, setProductName] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [machineId, setMachineId] = useState(initialMachineId || "");
    const [plannedDate, setPlannedDate] = useState(selectedDate);
    const [startTime, setStartTime] = useState(initialStartTime || "");
    const [endTime, setEndTime] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState<PlanningEntry["status"]>("planned");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [conflict, setConflict] = useState<ConflictResult | null>(null);
    const [confirming, setConfirming] = useState(false);

    // New states for backend sync
    const [forms, setForms] = useState<Form[]>([]);
    const [selectedFormId, setSelectedFormId] = useState("");
    const [loadingForms, setLoadingForms] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoadingForms(true);
            fetchForms()
                .then(data => {
                    // Filter forms to only show those that are not completed
                    const activeForms = data.filter(f => f.state !== "DONE");
                    setForms(activeForms);
                })
                .catch(err => console.error("Failed to load forms", err))
                .finally(() => setLoadingForms(false));
            
            // Set initial values from props
            if (initialMachineId) setMachineId(initialMachineId);
            if (initialStartTime) setStartTime(initialStartTime);
            if (selectedDate) setPlannedDate(selectedDate);
            if (initialFormId) setSelectedFormId(initialFormId);
        }
    }, [isOpen, initialMachineId, initialStartTime, selectedDate]);

    // Update product name when a form is selected
    const handleFormChange = (id: string) => {
        setSelectedFormId(id);
        const form = forms.find(f => f.id === id);
        if (form) {
            setProductName(form.formNumber || form.id);
            if (form.repetition) setQuantity(form.repetition);
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!productName.trim()) {
            setError("Le nom du produit est requis");
            return;
        }
        if (!machineId) {
            setError("Veuillez sélectionner une machine");
            return;
        }

        // ── Conflict detection (only when times are provided) ──
        if (startTime && endTime && !confirming) {
            const result = checkPlanningConflict(machineId, plannedDate, startTime, endTime);
            if (result.hasConflict) {
                // Auto-adjust times and ask for confirmation
                setConflict(result);
                setStartTime(result.suggestedStartTime ?? startTime);
                setEndTime(result.suggestedEndTime ?? endTime);
                setConfirming(true);
                return;
            }
        }

        setSaving(true);
        try {
            const selectedMachine = machines.find((m) => m.id === machineId);
            
            let entry: PlanningEntry;

            if (selectedFormId) {
                // ── BACKEND PERSISTENCE ──
                // Map status to Backend state
                const targetState = status === "completed" ? "DONE" : status === "in_progress" ? "IN_PROGRESS" : "PLANNED";
                
                const res = await createFormVersion({
                    formId: selectedFormId,
                    state: targetState,
                    planning: {
                        machineId,
                        machineName: selectedMachine?.name || "Inconnue",
                        machineLocation: selectedMachine?.location,
                        startDate: `${plannedDate}T${startTime || "00:00"}:00`,
                        plannedQuantity: quantity,
                        status: targetState
                    }
                });

                // Map result to a PlanningEntry to notify the parent
                // Note: The UI might prefer to reload all entries from backend anyway
                entry = {
                    id: res.id,
                    formVersionId: res.id,
                    isBackend: true,
                    productName: res.formNumber || productName,
                    quantity: res.planning?.plannedQuantity || quantity,
                    machineId,
                    machineName: selectedMachine?.name || "Inconnue",
                    plannedDate,
                    startTime: startTime || undefined,
                    endTime: res.planning?.endDate ? new Date(res.planning.endDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : undefined,
                    status: status,
                    createdAt: res.createdAt || new Date().toISOString()
                };
            } else {
                // ── LOCAL FALLBACK ──
                entry = savePlanningEntry({
                    productName: productName.trim(),
                    quantity,
                    machineId,
                    machineName: selectedMachine?.name || "Inconnue",
                    plannedDate,
                    startTime: startTime || undefined,
                    endTime: endTime || undefined,
                    status,
                    notes: notes.trim() || undefined,
                });
            }

            onEntryAdded(entry);
            // Reset form
            setProductName("");
            setSelectedFormId("");
            setQuantity(1);
            setMachineId("");
            setStartTime("");
            setEndTime("");
            setNotes("");
            setStatus("planned");
            setConflict(null);
            setConfirming(false);
            onClose();
        } catch (err) {
            console.error(err);
            setError("Erreur lors de l'enregistrement dans la base de données");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl animate-fade-in-up overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Ajouter un produit
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Conflict Warning Banner */}
                    {conflict && conflict.hasConflict && (
                        <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-sm">
                            <div className="flex items-start gap-2">
                                <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <div className="flex-1">
                                    <p className="font-bold text-amber-700">Conflit de créneau détecté !</p>
                                    <p className="text-amber-600 mt-0.5">
                                        <span className="font-semibold">{conflict.conflictingEntry?.productName}</span>
                                        {" "}est déjà planifié de{" "}
                                        <span className="font-semibold">{conflict.conflictingEntry?.startTime}</span>
                                        {" "}à{" "}
                                        <span className="font-semibold">{conflict.conflictingEntry?.endTime}</span>
                                        {" "}sur cette machine.
                                    </p>
                                    <p className="text-amber-700 font-medium mt-1.5">
                                        ✅ Votre produit a été automatiquement reprogrammé à :
                                        <span className="ml-1 px-2 py-0.5 bg-amber-200 rounded-full font-bold">
                                            {startTime} → {endTime}
                                        </span>
                                    </p>
                                    <p className="text-amber-600 text-xs mt-1">Cliquez sur <strong>Confirmer</strong> pour enregistrer avec ce nouveau créneau.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {/* Form Selection */}
                    <div>
                        <label className="block text-sm font-medium text-green-700 mb-1">
                            Lier à un Formulaire {loadingForms && <span className="text-xs font-normal text-gray-400 font-mono">(chargement...)</span>}
                        </label>
                        <select
                            value={selectedFormId}
                            onChange={(e) => handleFormChange(e.target.value)}
                            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white"
                        >
                            <option value="">-- Aucun (Réservation simple) --</option>
                            {forms.map(f => (
                                <option key={f.id} value={f.id}>
                                    {f.formNumber} {f.quality ? `(${f.quality})` : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Product Name */}
                    <div>
                        <label className="block text-sm font-medium text-green-700 mb-1">Nom du produit *</label>
                        <input
                            type="text"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            placeholder="Ex: Affiche A3, Banner XL..."
                            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            readOnly={!!selectedFormId}
                        />
                    </div>

                    {/* Quantity + Machine (side by side) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Quantité *</label>
                            <input
                                type="number"
                                min={1}
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Machine *</label>
                            <select
                                value={machineId}
                                onChange={(e) => setMachineId(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white"
                            >
                                <option value="">Sélectionner...</option>
                                {machines.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} {m.status ? `(${m.status})` : ""}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Date + Status (side by side) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Date planifiée *</label>
                            <input
                                type="date"
                                value={plannedDate}
                                onChange={(e) => setPlannedDate(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Statut</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as PlanningEntry["status"])}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white"
                            >
                                <option value="planned">Planifié</option>
                                <option value="in_progress">En cours</option>
                                <option value="completed">Terminé</option>
                                <option value="cancelled">Annulé</option>
                            </select>
                        </div>
                    </div>

                    {/* Time (side by side) */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Heure de début</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-green-700 mb-1">Heure de fin</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            />
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-green-700 mb-1">Notes</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={2}
                            placeholder="Notes optionnelles..."
                            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => {
                                setConflict(null);
                                setConfirming(false);
                                onClose();
                            }}
                            className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 text-sm font-medium text-green-700 hover:bg-gray-50 transition-all"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-white shadow-md transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 ${
                                confirming
                                    ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-amber-500/20"
                                    : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/20"
                            }`}
                        >
                            {saving ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Enregistrement...
                                </span>
                            ) : confirming ? (
                                <span className="flex items-center justify-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Confirmer le nouveau créneau
                                </span>
                            ) : (
                                "Enregistrer"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
