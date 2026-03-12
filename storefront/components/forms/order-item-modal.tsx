"use client";

import { useState, useEffect } from "react";
import {
    OrderItem,
    CreateOrderItemRequest,
    ConfigurationProperty,
    createOrderItem,
} from "../../lib/api-production";

interface OrderItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    orderItem?: OrderItem | null; // if provided, view-mode (read-only)
}

type ConfigRow = { type: string; code: string; label: string };

export function OrderItemModal({ isOpen, onClose, onSave, orderItem }: OrderItemModalProps) {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Tab 1 – Informations de base
    const [itemId, setItemId] = useState("");
    const [orderNumber, setOrderNumber] = useState("");
    const [promiseDate, setPromiseDate] = useState("");

    // Tab 2 – Configuration
    const [configProps, setConfigProps] = useState<ConfigRow[]>([
        { type: "", code: "", label: "" },
    ]);

    const isViewMode = !!orderItem;

    useEffect(() => {
        if (orderItem) {
            setItemId(orderItem.itemId || "");
            setOrderNumber(orderItem.orderNumber || "");
            setPromiseDate(
                orderItem.promiseAvailableDate
                    ? (orderItem.promiseAvailableDate.split("T")[0] ?? "")
                    : ""
            );
            setConfigProps(
                orderItem.configurationProperties && orderItem.configurationProperties.length > 0
                    ? orderItem.configurationProperties.map((c) => ({
                          type: c.type || "",
                          code: c.code || "",
                          label: c.label || "",
                      }))
                    : [{ type: "", code: "", label: "" }]
            );
        } else {
            setItemId("");
            setOrderNumber("");
            setPromiseDate("");
            setConfigProps([{ type: "", code: "", label: "" }]);
        }
        setError("");
        setActiveTab(0);
    }, [orderItem, isOpen]);

    if (!isOpen) return null;

    const addConfig = () => setConfigProps([...configProps, { type: "", code: "", label: "" }]);
    const removeConfig = (i: number) => setConfigProps(configProps.filter((_, idx) => idx !== i));
    const updateConfig = (i: number, field: keyof ConfigRow, value: string) => {
        const copy = [...configProps];
        (copy[i] as any)[field] = value;
        setConfigProps(copy);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const builtConfig: ConfigurationProperty[] = configProps
            .filter((c) => c.code.trim())
            .map((c) => ({ type: c.type, code: c.code, label: c.label }));

        const payload: CreateOrderItemRequest = {
            itemId: itemId.trim(),
            orderNumber: orderNumber.trim(),
            promiseAvailableDate: promiseDate ? `${promiseDate}T00:00:00` : undefined,
            configurationProperties: builtConfig.length > 0 ? builtConfig : undefined,
        };

        try {
            await createOrderItem(payload);
            onSave();
            onClose();
        } catch (err) {
            setError("Échec de la sauvegarde. Vérifiez les données saisies.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const tabs = ["Informations", "Configuration"];

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl my-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">
                        {isViewMode ? `Article de commande — ${orderItem.itemId}` : "Nouvel article de commande"}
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
                            className={`py-3 px-3 text-sm font-medium border-b-2 transition-colors mr-1 whitespace-nowrap ${
                                activeTab === idx
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            <span
                                className={`mr-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                                    activeTab === idx ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                                }`}
                            >
                                {idx + 1}
                            </span>
                            {tab}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-6 py-5 min-h-[280px]">
                        {error && (
                            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* ── TAB 1: Informations ───────────────────── */}
                        {activeTab === 0 && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        ID de l'article <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        readOnly={isViewMode}
                                        value={itemId}
                                        onChange={(e) => setItemId(e.target.value)}
                                        placeholder="ex: OI_12345"
                                        className={`w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none ${
                                            isViewMode ? "bg-gray-50 text-gray-600 cursor-not-allowed" : ""
                                        }`}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Numéro de commande <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        readOnly={isViewMode}
                                        value={orderNumber}
                                        onChange={(e) => setOrderNumber(e.target.value)}
                                        placeholder="ex: ORD-2024-001"
                                        className={`w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none ${
                                            isViewMode ? "bg-gray-50 text-gray-600 cursor-not-allowed" : ""
                                        }`}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Date de promesse
                                    </label>
                                    <input
                                        type="date"
                                        readOnly={isViewMode}
                                        value={promiseDate}
                                        onChange={(e) => setPromiseDate(e.target.value)}
                                        className={`w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none ${
                                            isViewMode ? "bg-gray-50 text-gray-600 cursor-not-allowed" : ""
                                        }`}
                                    />
                                </div>
                                {isViewMode && orderItem.state && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                                                {orderItem.state}
                                            </span>
                                            {orderItem.reprint && (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-700">
                                                    Reprint
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── TAB 2: Configuration ─────────────────── */}
                        {activeTab === 1 && (
                            <div>
                                <p className="text-xs text-gray-500 mb-3">
                                    Propriétés de configuration (qualité, finition, etc.) liées à cet article.
                                </p>
                                {configProps.length === 0 ? (
                                    <p className="text-sm text-gray-400 italic">Aucune propriété de configuration.</p>
                                ) : (
                                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                        {configProps.map((c, i) => (
                                            <div
                                                key={i}
                                                className="bg-gray-50 rounded-xl p-2 border border-gray-100 grid grid-cols-[100px_1fr_1fr_auto] gap-2 items-center"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Type"
                                                    readOnly={isViewMode}
                                                    value={c.type}
                                                    onChange={(e) => updateConfig(i, "type", e.target.value)}
                                                    className={`border border-gray-300 rounded px-2 py-1 text-xs outline-none ${isViewMode ? "bg-gray-50 cursor-not-allowed" : "focus:ring-1 focus:ring-blue-500"}`}
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Code"
                                                    readOnly={isViewMode}
                                                    value={c.code}
                                                    onChange={(e) => updateConfig(i, "code", e.target.value)}
                                                    className={`border border-gray-300 rounded px-2 py-1 text-xs outline-none ${isViewMode ? "bg-gray-50 cursor-not-allowed" : "focus:ring-1 focus:ring-blue-500"}`}
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Libellé"
                                                    readOnly={isViewMode}
                                                    value={c.label}
                                                    onChange={(e) => updateConfig(i, "label", e.target.value)}
                                                    className={`border border-gray-300 rounded px-2 py-1 text-xs outline-none ${isViewMode ? "bg-gray-50 cursor-not-allowed" : "focus:ring-1 focus:ring-blue-500"}`}
                                                />
                                                {!isViewMode && configProps.length > 1 && (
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
                                )}
                                {!isViewMode && (
                                    <button
                                        type="button"
                                        onClick={addConfig}
                                        className="mt-3 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Ajouter une propriété
                                    </button>
                                )}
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
                                    className="px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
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
                                {isViewMode ? "Fermer" : "Annuler"}
                            </button>
                            {!isViewMode && (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                                >
                                    {loading ? "Sauvegarde..." : "Créer l'article"}
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
