"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    OrderItem,
    OrderItemState,
    fetchOrderItems,
    updateOrderItemState,
    requestReprint,
} from "../../lib/api-production";
import { OrderItemModal } from "../../components/forms/order-item-modal";
import { useAuth } from "../../lib/auth-context";

const STATE_LABELS: Record<OrderItemState, string> = {
    WAITING_FOR_MANUFACTURING: "En attente",
    PLANNED: "Planifié",
    IN_PROGRESS: "En cours",
    DONE: "Terminé",
};

const STATE_COLORS: Record<OrderItemState, string> = {
    WAITING_FOR_MANUFACTURING: "bg-yellow-100 text-yellow-700",
    PLANNED: "bg-blue-100 text-blue-700",
    IN_PROGRESS: "bg-indigo-100 text-indigo-700",
    DONE: "bg-green-100 text-green-700",
};

export default function OrderItemsPage() {
    const [items, setItems] = useState<OrderItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);

    // Reprint dialog
    const [reprintDialogId, setReprintDialogId] = useState<string | null>(null);
    const [reprintReason, setReprintReason] = useState("Problème de qualité");
    const [reprintLoading, setReprintLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    // Filters
    const [filterItemId, setFilterItemId] = useState("");
    const [filterOrderNumber, setFilterOrderNumber] = useState("");
    const [filterState, setFilterState] = useState<OrderItemState | "">("");
    const [filterReprint, setFilterReprint] = useState(false);
    const [sortOrder, setSortOrder] = useState("date_desc");

    const loadItems = async () => {
        if (!isAuthenticated) return;
        try {
            setLoading(true);
            const data = await fetchOrderItems();
            setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            loadItems();
        }
    }, [isAuthenticated]);

    const handleView = (item: OrderItem) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedItem(null);
        setIsModalOpen(true);
    };

    const handleStateChange = async (id: string, newState: OrderItemState) => {
        try {
            await updateOrderItemState(id, newState);
            loadItems();
        } catch {
            alert("Impossible de mettre à jour le statut.");
        }
    };

    const handleRequestReprint = async () => {
        if (!reprintDialogId) return;
        setReprintLoading(true);
        try {
            await requestReprint(reprintDialogId, reprintReason);
            setReprintDialogId(null);
            setReprintReason("Problème de qualité");
            loadItems();
        } catch {
            alert("Échec de la demande de reprint.");
        } finally {
            setReprintLoading(false);
        }
    };

    // Client-side filtering
    const filtered = items
        .filter((it) => {
            if (filterItemId && !it.itemId?.toLowerCase().includes(filterItemId.toLowerCase())) return false;
            if (filterOrderNumber && !it.orderNumber?.toLowerCase().includes(filterOrderNumber.toLowerCase())) return false;
            if (filterState && it.state !== filterState) return false;
            if (filterReprint && it.reprint !== true) return false;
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
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                    <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="text-blue-600 font-medium">Articles de commande</span>
                </div>
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-green-800">Articles de commande</h1>
                    <button
                        onClick={handleCreate}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm text-sm font-medium transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Nouvel article
                    </button>
                </div>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6">
                {/* Filters */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-base font-semibold text-green-700">Filtres</h2>
                    </div>
                    <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">ID de l'article</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterItemId}
                                    onChange={(e) => setFilterItemId(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-gray-400"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Numéro de commande</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterOrderNumber}
                                    onChange={(e) => setFilterOrderNumber(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-gray-400"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Statut</label>
                                <div className="relative">
                                    <select
                                        value={filterState}
                                        onChange={(e) => setFilterState(e.target.value as OrderItemState | "")}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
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
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Trier par</label>
                                <div className="relative">
                                    <select
                                        value={sortOrder}
                                        onChange={(e) => setSortOrder(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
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
                                onClick={() => setFilterReprint(!filterReprint)}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${filterReprint ? "bg-blue-500" : "bg-gray-300"}`}
                            >
                                <span className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform absolute left-1 ${filterReprint ? "translate-x-5" : "translate-x-0"}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex-1 flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-medium text-green-700">
                            {loading ? "Chargement..." : `${filtered.length} résultat(s) trouvé(s)`}
                        </h2>
                    </div>

                    <div className="flex-1 overflow-auto bg-gray-50/50">
                        {loading ? (
                            <div className="h-full flex items-center justify-center p-8 text-gray-400">Chargement des articles...</div>
                        ) : filtered.length === 0 ? (
                            <div className="h-full flex items-center justify-center p-8">
                                <div className="text-center text-gray-400">
                                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    <p className="text-sm">Aucun article de commande trouvé</p>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-100 text-gray-600 text-sm border-b">
                                        <th className="py-3 px-4 font-semibold">ID article</th>
                                        <th className="py-3 px-4 font-semibold">N° Commande</th>
                                        <th className="py-3 px-4 font-semibold">Statut</th>
                                        <th className="py-3 px-4 font-semibold text-center">Reprint</th>
                                        <th className="py-3 px-4 font-semibold text-center">Date promise</th>
                                        <th className="py-3 px-4 font-semibold text-center">Créé le</th>
                                        <th className="py-3 px-4 font-semibold text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((item) => (
                                        <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                                            <td className="py-3 px-4 text-blue-700 font-mono font-medium text-sm">
                                                {item.itemId}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700 text-sm">
                                                {item.orderNumber}
                                            </td>
                                            <td className="py-3 px-4">
                                                <select
                                                    value={item.state}
                                                    onChange={(e) => handleStateChange(item.id, e.target.value as OrderItemState)}
                                                    className={`text-xs font-medium px-2 py-1 rounded border border-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer ${STATE_COLORS[item.state]}`}
                                                >
                                                    <option value="WAITING_FOR_MANUFACTURING">En attente</option>
                                                    <option value="PLANNED">Planifié</option>
                                                    <option value="IN_PROGRESS">En cours</option>
                                                    <option value="DONE">Terminé</option>
                                                </select>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {item.reprint ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">
                                                        {item.reprintStatus || "Oui"}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">Non</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {item.promiseAvailableDate
                                                    ? new Date(item.promiseAvailableDate).toLocaleDateString("fr-FR")
                                                    : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {item.createdAt
                                                    ? new Date(item.createdAt).toLocaleDateString("fr-FR")
                                                    : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    {/* View detail */}
                                                    <button
                                                        onClick={() => handleView(item)}
                                                        className="text-gray-500 hover:text-blue-600 transition-colors"
                                                        title="Voir les détails"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </button>
                                                    {/* Reprint request */}
                                                    {!item.reprint && (
                                                        <button
                                                            onClick={() => {
                                                                setReprintDialogId(item.id);
                                                                setReprintReason("Problème de qualité");
                                                            }}
                                                            className="text-orange-500 hover:text-orange-700 transition-colors"
                                                            title="Demander un reprint"
                                                        >
                                                            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                            </svg>
                                                        </button>
                                                    )}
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

            {/* Order Item Modal (create / view) */}
            <OrderItemModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadItems}
                orderItem={selectedItem}
            />

            {/* Reprint Confirm Dialog */}
            {reprintDialogId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-1">Demande de reprint</h3>
                        <p className="text-sm text-gray-500 mb-4">Indiquez la raison du reprint :</p>
                        <textarea
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-400 outline-none mb-4"
                            rows={3}
                            value={reprintReason}
                            onChange={(e) => setReprintReason(e.target.value)}
                        />
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setReprintDialogId(null)}
                                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
                                disabled={reprintLoading}
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleRequestReprint}
                                disabled={reprintLoading || !reprintReason.trim()}
                                className="px-5 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
                            >
                                {reprintLoading ? "Envoi..." : "Confirmer le reprint"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
