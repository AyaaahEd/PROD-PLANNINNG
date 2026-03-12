"use client";

import { useState, useEffect } from "react";
import {
    Form, CreateFormRequest, FormStep, FormSize, FormCapacityTime,
    FileMeta, ConfigurationProperty,
    createForm, updateForm
} from "../../lib/api-production";

interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    form?: Form | null;
}

type StepRow = { name: string; order: string; state: FormStep["state"] };
type ConfigRow = { type: string; code: string; label: string };

const STEP_STATES: FormStep["state"][] = ["PENDING", "IN_PROGRESS", "COMPLETED", "SKIPPED"];

export function FormModal({ isOpen, onClose, onSave, form }: FormModalProps) {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Tab 1 – Général
    const [repetition, setRepetition] = useState("1");
    const [reprint, setReprint] = useState(false);

    // Tab 2 – Dimensions
    const [width, setWidth] = useState("");
    const [height, setHeight] = useState("");
    const [sizeUnit, setSizeUnit] = useState("mm");

    // Tab 3 – Temps / Étapes
    const [printingTime, setPrintingTime] = useState("0");
    const [cuttingTime, setCuttingTime] = useState("0");
    const [sewingTime, setSewingTime] = useState("0");
    const [coatingTime, setCoatingTime] = useState("0");
    const [timeUnit, setTimeUnit] = useState("Minutes");
    const [steps, setSteps] = useState<StepRow[]>([
        { name: "", order: "1", state: "PENDING" },
    ]);

    // Tab 4 – Config Properties
    const [configProps, setConfigProps] = useState<ConfigRow[]>([
        { type: "", code: "", label: "" },
    ]);

    useEffect(() => {
        if (form) {
            setRepetition(form.repetition?.toString() || "1");
            setReprint(form.reprint ?? false);
            setWidth(form.size?.width?.toString() || "");
            setHeight(form.size?.height?.toString() || "");
            setSizeUnit(form.size?.unit || "mm");
            setPrintingTime(form.capacityTime?.printingTime?.toString() || "0");
            setCuttingTime(form.capacityTime?.cuttingTime?.toString() || "0");
            setSewingTime(form.capacityTime?.sewingTime?.toString() || "0");
            setCoatingTime(form.capacityTime?.coatingTime?.toString() || "0");
            setTimeUnit(form.capacityTime?.unit || "Minutes");
            setSteps(
                form.steps && form.steps.length > 0
                    ? form.steps.map((s) => ({
                          name: s.name,
                          order: s.order?.toString() || "1",
                          state: s.state || "PENDING",
                      }))
                    : [{ name: "", order: "1", state: "PENDING" }]
            );
            setConfigProps(
                form.configurationProperties && form.configurationProperties.length > 0
                    ? form.configurationProperties.map((c) => ({
                          type: c.type || "",
                          code: c.code || "",
                          label: c.label || "",
                      }))
                    : [{ type: "", code: "", label: "" }]
            );
        } else {
            setRepetition("1");
            setReprint(false);
            setWidth("");
            setHeight("");
            setSizeUnit("mm");
            setPrintingTime("0");
            setCuttingTime("0");
            setSewingTime("0");
            setCoatingTime("0");
            setTimeUnit("Minutes");
            setSteps([{ name: "", order: "1", state: "PENDING" }]);
            setConfigProps([{ type: "", code: "", label: "" }]);
        }
        setError("");
        setActiveTab(0);
    }, [form, isOpen]);

    if (!isOpen) return null;

    // ── Step helpers ──
    const addStep = () =>
        setSteps([...steps, { name: "", order: (steps.length + 1).toString(), state: "PENDING" }]);
    const removeStep = (i: number) => setSteps(steps.filter((_, idx) => idx !== i));
    const updateStep = (i: number, field: keyof StepRow, value: string) => {
        const copy = [...steps];
        (copy[i] as any)[field] = value;
        setSteps(copy);
    };

    // ── Config helpers ──
    const addConfig = () => setConfigProps([...configProps, { type: "", code: "", label: "" }]);
    const removeConfig = (i: number) =>
        setConfigProps(configProps.filter((_, idx) => idx !== i));
    const updateConfig = (i: number, field: keyof ConfigRow, value: string) => {
        const copy = [...configProps];
        (copy[i] as any)[field] = value;
        setConfigProps(copy);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const builtSteps: FormStep[] = steps
            .filter((s) => s.name.trim())
            .map((s, idx) => ({
                name: s.name.trim(),
                order: parseInt(s.order) || idx + 1,
                state: s.state,
            }));

        const builtConfig: ConfigurationProperty[] = configProps
            .filter((c) => c.code.trim())
            .map((c) => ({ type: c.type, code: c.code, label: c.label }));

        const thumbnail: FileMeta = {};
        const size: FormSize = {
            width: parseFloat(width) || undefined,
            height: parseFloat(height) || undefined,
            unit: sizeUnit,
        };
        const capacityTime: FormCapacityTime = {
            printingTime: parseInt(printingTime) || 0,
            cuttingTime: parseInt(cuttingTime) || 0,
            sewingTime: parseInt(sewingTime) || 0,
            coatingTime: parseInt(coatingTime) || 0,
            unit: timeUnit,
        };

        const payload: CreateFormRequest = {
            thumbnail,
            repetition: parseInt(repetition) || 1,
            size,
            capacityTime,
            steps: builtSteps,
            configurationProperties: builtConfig,
            reprint,
        };

        try {
            if (form && form.id) {
                await updateForm(form.id, payload);
            } else {
                await createForm(payload);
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

    const tabs = ["Général", "Dimensions", "Temps / Étapes", "Configuration"];

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl my-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">
                        {form ? "Modifier le formulaire" : "Nouveau formulaire"}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100 px-6 overflow-x-auto">
                    {tabs.map((tab, idx) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(idx)}
                            className={`py-3 px-3 text-sm font-medium border-b-2 transition-colors mr-1 whitespace-nowrap ${
                                activeTab === idx
                                    ? "border-green-500 text-green-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            <span
                                className={`mr-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                                    activeTab === idx
                                        ? "bg-green-100 text-green-600"
                                        : "bg-gray-100 text-gray-500"
                                }`}
                            >
                                {idx + 1}
                            </span>
                            {tab}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-6 py-5 min-h-[340px]">
                        {error && (
                            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* ── TAB 1: Général ───────────────────────────── */}
                        {activeTab === 0 && (
                            <div className="space-y-5">
                                {form && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Numéro de formulaire
                                        </label>
                                        <input
                                            type="text"
                                            readOnly
                                            value={form.formNumber || "—"}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Répétition <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={repetition}
                                        onChange={(e) => setRepetition(e.target.value)}
                                        placeholder="ex: 1"
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <label className="text-sm font-medium text-gray-700">Reprint</label>
                                    <button
                                        type="button"
                                        onClick={() => setReprint(!reprint)}
                                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${
                                            reprint ? "bg-green-500" : "bg-gray-300"
                                        }`}
                                    >
                                        <span
                                            className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform absolute left-1 ${
                                                reprint ? "translate-x-5" : "translate-x-0"
                                            }`}
                                        />
                                    </button>
                                    <span className="text-sm text-gray-500">
                                        {reprint ? "Oui" : "Non"}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* ── TAB 2: Dimensions ────────────────────────── */}
                        {activeTab === 1 && (
                            <div className="space-y-5">
                                <p className="text-xs text-gray-500">
                                    Dimensions de la feuille d'impression. La classification S/M/XL est calculée automatiquement (S &lt; 200mm, M &lt; 350mm, XL ≥ 350mm).
                                </p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Largeur (width)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            value={width}
                                            onChange={(e) => setWidth(e.target.value)}
                                            placeholder="ex: 420"
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Hauteur (height)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            value={height}
                                            onChange={(e) => setHeight(e.target.value)}
                                            placeholder="ex: 297"
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Unité
                                    </label>
                                    <select
                                        value={sizeUnit}
                                        onChange={(e) => setSizeUnit(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none bg-white"
                                    >
                                        <option value="mm">mm</option>
                                        <option value="cm">cm</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* ── TAB 3: Temps / Étapes ──────────────────── */}
                        {activeTab === 2 && (
                            <div className="space-y-5">
                                {/* Capacity time */}
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                        Temps de capacité
                                    </p>
                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                        {[
                                            { label: "Impression", value: printingTime, setter: setPrintingTime },
                                            { label: "Découpe", value: cuttingTime, setter: setCuttingTime },
                                            { label: "Couture", value: sewingTime, setter: setSewingTime },
                                            { label: "Enduction", value: coatingTime, setter: setCoatingTime },
                                        ].map(({ label, value, setter }) => (
                                            <div key={label}>
                                                <label className="block text-xs text-gray-600 mb-0.5">{label}</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={value}
                                                    onChange={(e) => setter(e.target.value)}
                                                    className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-0.5">Unité</label>
                                        <select
                                            value={timeUnit}
                                            onChange={(e) => setTimeUnit(e.target.value)}
                                            className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:ring-1 focus:ring-green-500 outline-none"
                                        >
                                            <option>Minutes</option>
                                            <option>Heures</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Steps */}
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                        Étapes
                                    </p>
                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                        {steps.map((s, i) => (
                                            <div
                                                key={i}
                                                className="bg-gray-50 rounded-xl p-2 border border-gray-100 grid grid-cols-[1fr_60px_120px_auto] gap-2 items-center"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Nom de l'étape"
                                                    value={s.name}
                                                    onChange={(e) => updateStep(i, "name", e.target.value)}
                                                    className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                                />
                                                <input
                                                    type="number"
                                                    min="1"
                                                    placeholder="Ordre"
                                                    value={s.order}
                                                    onChange={(e) => updateStep(i, "order", e.target.value)}
                                                    className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                                />
                                                <select
                                                    value={s.state}
                                                    onChange={(e) => updateStep(i, "state", e.target.value)}
                                                    className="border border-gray-300 rounded px-1 py-1 text-xs bg-white focus:ring-1 focus:ring-green-500 outline-none"
                                                >
                                                    {STEP_STATES.map((st) => (
                                                        <option key={st} value={st}>
                                                            {st}
                                                        </option>
                                                    ))}
                                                </select>
                                                {steps.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeStep(i)}
                                                        className="text-red-400 hover:text-red-600 text-xs"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addStep}
                                        className="mt-2 flex items-center gap-1 text-sm text-green-600 hover:text-green-800 font-medium"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Ajouter une étape
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── TAB 4: Configuration ──────────────────────── */}
                        {activeTab === 3 && (
                            <div>
                                <p className="text-xs text-gray-500 mb-3">
                                    Propriétés de configuration (qualité, finition, etc.) liées à ce formulaire.
                                </p>
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                    {configProps.map((c, i) => (
                                        <div
                                            key={i}
                                            className="bg-gray-50 rounded-xl p-2 border border-gray-100 grid grid-cols-[100px_1fr_1fr_auto] gap-2 items-center"
                                        >
                                            <input
                                                type="text"
                                                placeholder="Type"
                                                value={c.type}
                                                onChange={(e) => updateConfig(i, "type", e.target.value)}
                                                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Code"
                                                value={c.code}
                                                onChange={(e) => updateConfig(i, "code", e.target.value)}
                                                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Libellé"
                                                value={c.label}
                                                onChange={(e) => updateConfig(i, "label", e.target.value)}
                                                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-green-500 outline-none"
                                            />
                                            {configProps.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeConfig(i)}
                                                    className="text-red-400 hover:text-red-600 text-xs"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={addConfig}
                                    className="mt-3 flex items-center gap-1 text-sm text-green-600 hover:text-green-800 font-medium"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Ajouter une propriété
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                        <div className="flex gap-2">
                            {activeTab > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab(activeTab - 1)}
                                    className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    ← Précédent
                                </button>
                            )}
                            {activeTab < tabs.length - 1 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab(activeTab + 1)}
                                    className="px-4 py-2 text-sm text-green-600 border border-green-300 rounded-lg hover:bg-green-50 transition-colors"
                                >
                                    Suivant →
                                </button>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors"
                                disabled={loading}
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-5 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                {loading ? "Sauvegarde..." : form ? "Modifier" : "Créer le formulaire"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
