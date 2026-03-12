"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Form, fetchForms, deleteForm, FormState } from "../../lib/api-production";
import { FormModal } from "../../components/forms/form-modal";
import { useAuth } from "../../lib/auth-context";

const STATE_LABELS: Record<FormState, string> = {
    WAITING_FOR_MANUFACTURING: "En attente",
    PLANNED: "Planifié",
    IN_PROGRESS: "En cours",
    DONE: "Terminé",
};

const STATE_COLORS: Record<FormState, string> = {
    WAITING_FOR_MANUFACTURING: "bg-yellow-100 text-yellow-700",
    PLANNED: "bg-blue-100 text-blue-700",
    IN_PROGRESS: "bg-indigo-100 text-indigo-700",
    DONE: "bg-green-100 text-green-700",
};

export default function FormsPage() {
    const [reprint, setReprint] = useState(false);
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedForm, setSelectedForm] = useState<Form | null>(null);
    const { isAuthenticated } = useAuth();

    // Filter state
    const [filterFormNumber, setFilterFormNumber] = useState("");
    const [filterStatus, setFilterStatus] = useState<FormState | "">("");
    const [filterRollsSize, setFilterRollsSize] = useState("");
    const [sortOrder, setSortOrder] = useState("date_desc");

    const loadForms = async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await fetchForms();
            setForms(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            loadForms();
        }
    }, [isAuthenticated]);

    const handleCreate = () => {
        setSelectedForm(null);
        setIsModalOpen(true);
    };

    const handleEdit = (form: Form) => {
        setSelectedForm(form);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm("Êtes-vous sûr de vouloir supprimer ce formulaire ?")) {
            await deleteForm(id);
            loadForms();
        }
    };

    // Client-side filtering
    const filtered = forms
        .filter((f) => {
            if (filterFormNumber && !f.formNumber?.toLowerCase().includes(filterFormNumber.toLowerCase()))
                return false;
            if (filterStatus && f.state !== filterStatus) return false;
            if (filterRollsSize && f.rollsSize !== filterRollsSize) return false;
            if (reprint && f.reprint !== true) return false;
            return true;
        })
        .sort((a, b) => {
            const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return sortOrder === "date_asc" ? da - db : db - da;
        });

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-gray-50 flex flex-col">
            {/* Header & Breadcrumbs */}
            <div className="px-6 py-4 border-b border-gray-200 bg-white">
                <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                    <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="text-blue-600 font-medium">Formulaires</span>
                </div>
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-green-800">Formulaires</h1>
                    <button
                        onClick={handleCreate}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm text-sm font-medium transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Nouveau formulaire
                    </button>
                </div>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6">
                {/* Filters Section */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-base font-semibold text-green-700">Filtres</h2>
                    </div>

                    <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Numéro de formulaire</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterFormNumber}
                                    onChange={(e) => setFilterFormNumber(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 placeholder-gray-400"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Statut</label>
                                <div className="relative">
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value as FormState | "")}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 bg-white"
                                    >
                                        <option value="">Tous</option>
                                        <option value="WAITING_FOR_MANUFACTURING">En attente</option>
                                        <option value="PLANNED">Planifié</option>
                                        <option value="IN_PROGRESS">En cours</option>
                                        <option value="DONE">Terminé</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Type de rouleau</label>
                                <div className="relative">
                                    <select
                                        value={filterRollsSize}
                                        onChange={(e) => setFilterRollsSize(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 bg-white"
                                    >
                                        <option value="">Tous</option>
                                        <option value="S">S (petit)</option>
                                        <option value="M">M (moyen)</option>
                                        <option value="XL">XL (grand)</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Trier par</label>
                                <div className="relative">
                                    <select
                                        value={sortOrder}
                                        onChange={(e) => setSortOrder(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 bg-white"
                                    >
                                        <option value="date_desc">Date décroissant</option>
                                        <option value="date_asc">Date croissant</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="text-xs font-medium text-green-600">Reprint uniquement</label>
                            <button
                                onClick={() => setReprint(!reprint)}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${reprint ? "bg-green-500" : "bg-gray-300"}`}
                            >
                                <span className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform absolute left-1 ${reprint ? "translate-x-5" : "translate-x-0"}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results Section */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex-1 flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-medium text-green-700">
                            {loading ? "Chargement..." : `${filtered.length} résultat(s) trouvé(s)`}
                        </h2>
                        <div className="flex items-center gap-2">
                            <button className="flex items-center gap-2 bg-[#5bc0de] hover:bg-[#46b8da] text-white px-4 py-2 text-sm font-medium transition-colors rounded">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                Bulk plan (0)
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto bg-gray-50/50">
                        {loading ? (
                            <div className="h-full flex items-center justify-center p-8 text-gray-400">Chargement des formulaires...</div>
                        ) : filtered.length === 0 ? (
                            <div className="h-full flex items-center justify-center p-8">
                                <div className="text-center text-gray-400">
                                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <p className="text-sm">Aucun formulaire trouvé</p>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-100 text-gray-600 text-sm border-b">
                                        <th className="py-3 px-4 font-semibold">N° Formulaire</th>
                                        <th className="py-3 px-4 font-semibold">Statut</th>
                                        <th className="py-3 px-4 font-semibold text-center">Répétition</th>
                                        <th className="py-3 px-4 font-semibold">Dimensions</th>
                                        <th className="py-3 px-4 font-semibold">Rouleau</th>
                                        <th className="py-3 px-4 font-semibold text-center">Reprint</th>
                                        <th className="py-3 px-4 font-semibold text-center">Étapes</th>
                                        <th className="py-3 px-4 font-semibold text-center">Créé le</th>
                                        <th className="py-3 px-4 font-semibold text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((form) => (
                                        <tr key={form.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                                            <td className="py-3 px-4 text-green-700 font-mono font-medium text-sm">
                                                {form.formNumber || "—"}
                                            </td>
                                            <td className="py-3 px-4">
                                                {form.state ? (
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATE_COLORS[form.state]}`}>
                                                        {STATE_LABELS[form.state]}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-700 text-sm">
                                                {form.repetition ?? "—"}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600 text-sm">
                                                {form.size?.width && form.size?.height
                                                    ? `${form.size.width} × ${form.size.height} ${form.size.unit || ""}`
                                                    : "—"}
                                            </td>
                                            <td className="py-3 px-4">
                                                {form.rollsSize ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                                        {form.rollsSize}
                                                    </span>
                                                ) : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {form.reprint ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">Oui</span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">Non</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {form.steps?.length ?? 0}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {form.createdAt ? new Date(form.createdAt).toLocaleDateString("fr-FR") : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => handleEdit(form)}
                                                        className="text-[#8b5cf6] hover:text-blue-700 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(form.id)}
                                                        className="text-red-500 hover:text-red-700 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="3 6 5 6 21 6" />
                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            <FormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadForms}
                form={selectedForm}
            />
        </div>
    );
}
