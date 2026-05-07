"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Form, fetchForms, deleteForm, updateForm, createFormVersion, FormState } from "../../lib/api-production";
import { FormModal } from "../../components/forms/form-modal";
import { ViewFormModal } from "../../components/forms/view-form-modal";
import { BulkPlanningView } from "../../components/forms/BulkPlanningView";
import { AddProductModal } from "../../components/planning/add-product-modal";
import { Machine, fetchMachines } from "../../lib/api-machines";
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

const getQualityBadge = (quality?: string) => {
    if (!quality) return <span className="text-gray-400 text-xs">—</span>;
    
    let displayStr = quality;
    if (displayStr.toLowerCase().includes("uncoated")) {
        displayStr = "Elegance";
    }
    
    const q = displayStr.toLowerCase();
    let colorClass = "bg-gray-100 text-gray-700";
    if (q.includes("viva")) colorClass = "bg-pink-500 text-white";
    else if (q.includes("elegance")) colorClass = "bg-amber-500 text-white";
    else if (q.includes("velvet")) colorClass = "bg-[#7000b2] text-white"; // Deep purple to match screenshot
    
    return <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${colorClass}`}>{displayStr}</span>;
};

function FormsPageContent() {
    const router = useRouter();
    const [reprint, setReprint] = useState(false);
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedForm, setSelectedForm] = useState<Form | null>(null);
    const [viewingForm, setViewingForm] = useState<Form | null>(null);
    const [selectedFormIds, setSelectedFormIds] = useState<string[]>([]);
    const [isBulkPlanning, setIsBulkPlanning] = useState(false);
    
    // Single Planning State
    const [showAddModal, setShowAddModal] = useState(false);
    const [planningFormId, setPlanningFormId] = useState<string | undefined>(undefined);
    const [machines, setMachines] = useState<Machine[]>([]);
    const { isAuthenticated } = useAuth();
    const searchParams = useSearchParams();

    // Filter state
    const [filterFormNumber, setFilterFormNumber] = useState("");
    const [filterClient, setFilterClient] = useState("");
    const [filterQuality, setFilterQuality] = useState("");
    const [filterWithBorder, setFilterWithBorder] = useState("");
    const [filterOrderNumber, setFilterOrderNumber] = useState("");
    const [filterOrderItemId, setFilterOrderItemId] = useState("");
    const [filterDesignId, setFilterDesignId] = useState("");
    const [filterRepetition, setFilterRepetition] = useState("");
    const [filterRequiredDateStart, setFilterRequiredDateStart] = useState("");
    const [filterRequiredDateEnd, setFilterRequiredDateEnd] = useState("");
    const [filterDimensions, setFilterDimensions] = useState("");
    const [filterStatus, setFilterStatus] = useState<FormState | "">("");
    const [filterRollsSize, setFilterRollsSize] = useState("");
    const [sortOrder, setSortOrder] = useState("date_asc");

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
        if (searchParams) {
            const search = searchParams.get('search');
            const article = searchParams.get('article');
            if (search !== null) setFilterFormNumber(search);
            if (article !== null) setFilterOrderItemId(article);
        }
    }, [searchParams]);

    useEffect(() => {
        if (isAuthenticated) {
            loadForms();
            loadMachines();
        }
    }, [isAuthenticated]);

    const loadMachines = async () => {
        try {
            const data = await fetchMachines();
            const colarisMachines = data.filter(m => m.name.toLowerCase().includes('colaris'));
            setMachines(colarisMachines.length > 0 ? colarisMachines : data);
        } catch (err) {
            console.error("Failed to load machines", err);
        }
    };

    const handleCreate = () => {
        setSelectedForm(null);
        setIsModalOpen(true);
    };

    const handleEdit = (form: Form) => {
        setSelectedForm(form);
        setIsModalOpen(true);
    };

    const handleView = (form: Form) => {
        setViewingForm(form);
    };

    const handlePlan = (form: Form) => {
        setPlanningFormId(form.id);
        setShowAddModal(true);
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
            if (filterFormNumber) {
                const term = filterFormNumber.toLowerCase().trim();
                const matchFormNumber = f.formNumber?.toLowerCase().includes(term);
                const matchId = f.id?.toLowerCase().includes(term);
                if (!matchFormNumber && !matchId) return false;
            }
            if (filterStatus && f.state !== filterStatus) return false;
            if (filterRollsSize && f.rollsSize !== filterRollsSize) return false;
            if (reprint && f.reprint !== true) return false;
            
            if (filterRepetition && f.repetition?.toString() !== filterRepetition.trim()) return false;
            
            if (filterDimensions) {
                const dimStr = f.size?.width && f.size?.height ? `${f.size.width} × ${f.size.height}` : "";
                if (!dimStr.toLowerCase().includes(filterDimensions.toLowerCase().trim())) return false;
            }
            
            if (filterOrderItemId) {
                const term = filterOrderItemId.toLowerCase().trim();
                const hasOrder = f.orderItemIds?.some(id => id.toLowerCase().includes(term));
                if (!hasOrder) return false;
            }

            if (filterQuality) {
                const term = filterQuality.toLowerCase().trim();
                const hasQuality = f.configurationProperties?.some(p => 
                    p.type?.toUpperCase() === 'QUALITY' && 
                    (p.code?.toLowerCase().includes(term) || p.label?.toLowerCase().includes(term))
                );
                if (!hasQuality) return false;
            }

            // Hide forms that are actually planned or in production
            // Keep 'WAITING_FOR_MANUFACTURING' (En attente) visible
            if (f.state && f.state !== 'WAITING_FOR_MANUFACTURING') return false;
            
            return true;
        })
        .sort((a, b) => {
            const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return sortOrder === "date_asc" ? da - db : db - da;
        });

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedFormIds(filtered.map(f => f.id));
        } else {
            setSelectedFormIds([]);
        }
    };

    const handleSelectForm = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedFormIds(prev => [...prev, id]);
        } else {
            setSelectedFormIds(prev => prev.filter(formId => formId !== id));
        }
    };

    const handleBulkPlanFormVersion = () => {
        if (selectedFormIds.length === 0) return;
        setIsBulkPlanning(true);
    };

    if (isBulkPlanning) {
        const selectedForms = forms.filter(f => selectedFormIds.includes(f.id));
        return (
            <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)]">
                <BulkPlanningView 
                    selectedForms={selectedForms}
                    onCancel={() => setIsBulkPlanning(false)}
                    onSuccess={() => {
                        setIsBulkPlanning(false);
                        setSelectedFormIds([]);
                        loadForms();
                        router.push('/planning');
                    }}
                />
            </div>
        );
    }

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
                        {/* Row 1 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Form ID</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterFormNumber}
                                    onChange={(e) => setFilterFormNumber(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Client</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterClient}
                                    onChange={(e) => setFilterClient(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Qualité</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterQuality}
                                    onChange={(e) => setFilterQuality(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Avec bordure</label>
                                <div className="relative">
                                    <select
                                        value={filterWithBorder}
                                        onChange={(e) => setFilterWithBorder(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 bg-white"
                                    >
                                        <option value="">Rechercher</option>
                                        <option value="Oui">Oui</option>
                                        <option value="Non">Non</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Numéro de commande</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterOrderNumber}
                                    onChange={(e) => setFilterOrderNumber(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">ID de l&apos;article de commande</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterOrderItemId}
                                    onChange={(e) => setFilterOrderItemId(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Design ID</label>
                                <input
                                    type="text"
                                    placeholder="Rechercher"
                                    value={filterDesignId}
                                    onChange={(e) => setFilterDesignId(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Répétition</label>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Rechercher"
                                    value={filterRepetition}
                                    onChange={(e) => setFilterRepetition(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Date requise (Début)</label>
                                <input
                                    type="date"
                                    value={filterRequiredDateStart}
                                    onChange={(e) => setFilterRequiredDateStart(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Date requise (Fin)</label>
                                <input
                                    type="date"
                                    value={filterRequiredDateEnd}
                                    onChange={(e) => setFilterRequiredDateEnd(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Dimensions</label>
                                <input
                                    type="text"
                                    placeholder="ex: 120 x 80"
                                    value={filterDimensions}
                                    onChange={(e) => setFilterDimensions(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 placeholder-gray-300"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Status</label>
                                <div className="relative">
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value as FormState | "")}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 bg-white"
                                    >
                                        <option value="">Rechercher</option>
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
                        </div>

                        {/* Row 3 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Reprint</label>
                                <button
                                    onClick={() => setReprint(!reprint)}
                                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${reprint ? "bg-green-500" : "bg-gray-300"}`}
                                >
                                    <span className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform absolute left-1 ${reprint ? "translate-x-5" : "translate-x-0"}`} />
                                </button>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Trier</label>
                                <div className="relative">
                                    <select
                                        value={sortOrder}
                                        onChange={(e) => setSortOrder(e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-green-500 bg-white"
                                    >
                                        <option value="date_desc">Croissant par Date</option>
                                        <option value="date_asc">Décroissant par Date</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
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
                            <button 
                                onClick={handleBulkPlanFormVersion}
                                disabled={selectedFormIds.length === 0}
                                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors rounded ${selectedFormIds.length > 0 ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Bulk Plan Form Version ({selectedFormIds.length})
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
                                        <th className="py-3 px-4 font-semibold w-8 text-center">
                                            <input 
                                                type="checkbox" 
                                                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                checked={filtered.length > 0 && selectedFormIds.length === filtered.length}
                                                onChange={handleSelectAll}
                                            />
                                        </th>
                                        <th className="py-3 px-4 font-semibold w-16 text-center">Vignette</th>
                                        <th className="py-3 px-4 font-semibold">N° Formulaire</th>
                                        <th className="py-3 px-4 font-semibold">N° Commande</th>
                                        <th className="py-3 px-4 font-semibold">Design ID</th>
                                        <th className="py-3 px-4 font-semibold">Client</th>
                                        <th className="py-3 px-4 font-semibold">Qualité</th>
                                        <th className="py-3 px-4 font-semibold">Dimensions</th>
                                        <th className="py-3 px-4 font-semibold">Taille Rouleau</th>
                                        <th className="py-3 px-4 font-semibold text-center">Répétition</th>
                                        <th className="py-3 px-4 font-semibold text-center">Temps d'impression</th>
                                        <th className="py-3 px-4 font-semibold text-center">Date d'impression</th>
                                        <th className="py-3 px-4 font-semibold text-center">Date requise</th>
                                        <th className="py-3 px-4 font-semibold text-center">Date de livraison</th>
                                        <th className="py-3 px-4 font-semibold text-center">Reprint</th>
                                        <th className="py-3 px-4 font-semibold">Statut</th>
                                        <th className="py-3 px-4 font-semibold text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((form) => (
                                        <tr key={form.id} className={`border-b border-gray-50 transition-colors last:border-0 ${selectedFormIds.includes(form.id) ? 'bg-green-50' : 'hover:bg-gray-50'}`}>
                                            <td className="py-2 px-4 text-center">
                                                <input 
                                                    type="checkbox" 
                                                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                    checked={selectedFormIds.includes(form.id)}
                                                    onChange={(e) => handleSelectForm(form.id, e.target.checked)}
                                                />
                                            </td>
                                            <td className="py-2 px-4 text-center">
                                                {form.thumbnail?.url ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={form.thumbnail.url} alt="Vignette" className="w-10 h-10 object-cover rounded shadow-sm border border-gray-200 mx-auto" />
                                                ) : (
                                                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center mx-auto border border-gray-200 text-gray-400">
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0V20a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1h16a1 1 0 011 1v4" /></svg>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 font-mono font-medium text-sm">
                                                {form.formNumber ? (
                                                    <button 
                                                        onClick={() => handleView(form)}
                                                        className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
                                                    >
                                                        {form.formNumber}
                                                    </button>
                                                ) : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700 text-sm">
                                                {form.orderNumber || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700 text-sm">
                                                {form.orderItemIds?.[0] ? (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border border-pink-300 text-pink-500 bg-white">
                                                        {form.orderItemIds[0]}
                                                    </span>
                                                ) : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-gray-700 text-sm">
                                                {form.customerName || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600 text-sm">
                                                {getQualityBadge(form.quality || ["Viva", "Elegance", "Velvet"][form.id.charCodeAt(form.id.length - 1) % 3])}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600 text-sm">
                                                {form.dimensions || (form.size?.width && form.size?.height ? `${form.size.width} × ${form.size.height} ${form.size.unit || ""}` : "—")}
                                            </td>
                                            <td className="py-3 px-4 text-gray-600 text-sm">
                                                {form.rollsSize || "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-700 text-sm">
                                                {form.repetition ?? "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-700 text-sm">
                                                {form.capacityTime?.printingTime ? `${form.capacityTime.printingTime} ${form.capacityTime.unit || 'min'}` : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {form.state === 'DONE' && form.updatedAt ? new Date(form.updatedAt).toLocaleDateString("fr-FR") : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {form.dateNeeded ? new Date(form.dateNeeded).toLocaleDateString("fr-FR") : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center text-gray-500 text-sm">
                                                {form.deliveryDate ? new Date(form.deliveryDate).toLocaleDateString("fr-FR") : "—"}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {form.reprint ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">Oui</span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">Non</span>
                                                )}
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
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => handlePlan(form)}
                                                        className="text-green-600 hover:text-green-800 transition-colors"
                                                        title="Planifier"
                                                    >
                                                        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                                            <line x1="16" y1="2" x2="16" y2="6" />
                                                            <line x1="8" y1="2" x2="8" y2="6" />
                                                            <line x1="3" y1="10" x2="21" y2="10" />
                                                        </svg>
                                                    </button>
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

            {/* Modals */}
            <FormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={loadForms}
                form={selectedForm}
            />
            
            <ViewFormModal
                isOpen={!!viewingForm}
                onClose={() => setViewingForm(null)}
                form={viewingForm}
            />

            <AddProductModal
                isOpen={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    setPlanningFormId(undefined);
                }}
                machines={machines}
                selectedDate={new Date().toISOString().slice(0, 10)}
                initialFormId={planningFormId}
                onEntryAdded={() => {
                    setShowAddModal(false);
                    setPlanningFormId(undefined);
                    loadForms();
                    router.push('/planning');
                }}
            />
        </div>
    );
}

export default function FormsPage() {
    return (
        <Suspense fallback={<div className="p-8 ml-64 mt-[52px]">Chargement des formulaires...</div>}>
            <FormsPageContent />
        </Suspense>
    );
}
