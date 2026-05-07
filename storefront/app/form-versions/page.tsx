"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FormVersion, getFormVersions, deleteFormVersion, createRollsOut } from "../../lib/api-production";
import { fetchMachines, Machine } from "../../lib/api-machines";
import { AddProductModal } from "../../components/planning/add-product-modal";

const Loader2 = () => (
    <svg className="animate-spin h-8 w-8 text-[#8b5cf6]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const Trash2 = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
);

const PlusCircle = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);

const Calendar = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
);

const Ruler = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
);

export default function FormVersionsPage() {
    const router = useRouter();
    const [versions, setVersions] = useState<FormVersion[]>([]);
    const [loading, setLoading] = useState(true);
    const [machines, setMachines] = useState<Machine[]>([]);
    
    // Planning Modal State
    const [showAddModal, setShowAddModal] = useState(false);
    const [planningFormId, setPlanningFormId] = useState<string | undefined>(undefined);
    
    const [statusFilter, setStatusFilter] = useState("not_completed");
    const [sortBy, setSortBy] = useState("date_desc");
    const [reprintFilter, setReprintFilter] = useState(false);
    const [errorFilter, setErrorFilter] = useState(false);
    
    // Linear meters calculation
    const handlePlan = (version: FormVersion) => {
        setPlanningFormId(version.formId);
        setShowAddModal(true);
    };

    const calculateMeters = () => {
        let totalMeters = 0;
        const selectedVersions = versions.filter(v => selectedIds.includes(v.id));
        
        selectedVersions.forEach(v => {
            const qty = v.planning?.plannedQuantity || v.repetition || 0;
            // Parse dimensions like "100x200" or "100 x 200"
            const dims = v.dimensions || "";
            const parts = dims.toLowerCase().split(/[x×]/);
            if (parts.length >= 2) {
                const heightStr = parts[1]?.trim();
                const height = heightStr ? parseFloat(heightStr) : NaN;
                if (!isNaN(height)) {
                    totalMeters += (height * qty) / 1000; // Assuming mm to m
                }
            }
        });
        return totalMeters.toFixed(2);
    };

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    
    // Filter searches
    const [versionIdSearch, setVersionIdSearch] = useState("");
    const [formIdSearch, setFormIdSearch] = useState("");

    useEffect(() => {
        loadData();
        loadMachines();
    }, []);

    const loadMachines = async () => {
        try {
            const data = await fetchMachines();
            const colarisMachines = data.filter(m => m.name.toLowerCase().includes('colaris'));
            setMachines(colarisMachines.length > 0 ? colarisMachines : data);
        } catch (err) {
            console.error("Failed to load machines", err);
        }
    };

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await getFormVersions();
            setVersions(data);
        } catch (error) {
            console.error("Failed to fetch form versions", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredVersions = useMemo(() => {
        return versions.filter((v) => {
            if (versionIdSearch && !v.id.toLowerCase().includes(versionIdSearch.toLowerCase().trim())) return false;
            if (formIdSearch && !v.formNumber?.toLowerCase().includes(formIdSearch.toLowerCase().trim()) && !v.formId?.toLowerCase().includes(formIdSearch.toLowerCase().trim())) return false;
            
            if (statusFilter === "completed" && v.state !== "DONE") return false;
            if (statusFilter === "not_completed" && v.state === "DONE") return false;
            if (statusFilter === "pending" && v.state !== "WAITING_FOR_MANUFACTURING" && v.state !== "PLANNED") return false;
            
            if (reprintFilter) {
                if (v.reprint !== true) return false;
            }

            if (errorFilter) {
                if ((v.state as string) !== "CANCELLED") return false;
            }

            return true;
        }).sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            if (sortBy === "date_desc") return dateB - dateA;
            return dateA - dateB;
        });
    }, [versions, versionIdSearch, formIdSearch, statusFilter, sortBy, reprintFilter, errorFilter]);

    const handleSelectRow = (id: string, checked: boolean) => {
        if (checked) setSelectedIds(prev => [...prev, id]);
        else setSelectedIds(prev => prev.filter(rowId => rowId !== id));
    };

    const handleDelete = async () => {
        if (!confirm("Voulez-vous vraiment supprimer ces versions ?")) return;
        try {
            setLoading(true);
            for (const id of selectedIds) {
                await deleteFormVersion(id);
            }
            setSelectedIds([]);
            await loadData();
        } catch (error) {
            console.error("Failed to delete form versions", error);
            alert("Erreur lors de la suppression");
            setLoading(false);
        }
    };

    const handleCreateRollOut = async () => {
        try {
            setLoading(true);
            let created = 0;
            for (const id of selectedIds) {
                const version = versions.find(v => v.id === id);
                if (version) {
                    const rollsOutNumber = `RO-${version.formNumber || version.formId}-${Date.now().toString().slice(-6)}`;
                    await createRollsOut({
                        rollsOutNumber,
                        formVersionId: version.id,
                        formNumber: version.formNumber || version.formId
                    });
                    created++;
                }
            }
            alert(`${created} Roll Out(s) créé(s) avec succès`);
            setSelectedIds([]);
            await loadData();
        } catch (error) {
            console.error("Failed to create roll out", error);
            alert("Erreur lors de la création du Roll Out");
            setLoading(false);
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) setSelectedIds(filteredVersions.map(v => v.id));
        else setSelectedIds([]);
    };

    const getStatusBadge = (state: string) => {
        const base = "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ";
        switch (state) {
            case "DONE": return base + "bg-green-100 text-green-700";
            case "IN_PROGRESS": return base + "bg-blue-100 text-blue-700";
            case "WAITING_FOR_MANUFACTURING": return base + "bg-amber-100 text-amber-700 font-bold";
            case "PLANNED": return base + "bg-sky-100 text-sky-700 font-bold";
            default: return base + "bg-gray-100 text-gray-700";
        }
    };

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Form versions</h1>
            </div>

            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mb-4 text-left">
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-green-700 font-semibold">Filtres</p>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Form version ID</label>
                            <input 
                                value={versionIdSearch}
                                onChange={(e) => setVersionIdSearch(e.target.value)}
                                type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Form ID / Number</label>
                            <input 
                                value={formIdSearch}
                                onChange={(e) => setFormIdSearch(e.target.value)}
                                type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Status</label>
                            <div className="relative">
                                <select 
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-green-700 bg-white"
                                >
                                    <option value="all">Tous</option>
                                    <option value="not_completed">Pas terminé</option>
                                    <option value="completed">Terminé</option>
                                    <option value="pending">En attente</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Trier</label>
                            <select 
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500 text-green-700 bg-white"
                            >
                                <option value="date_desc">Décroissant par Date</option>
                                <option value="date_asc">Croissant par Date</option>
                            </select>
                        </div>
                        <div className="flex items-end gap-3 pb-0.5">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input 
                                    type="checkbox"
                                    checked={reprintFilter}
                                    onChange={(e) => setReprintFilter(e.target.checked)}
                                    className="w-4 h-4 rounded border-gray-300 text-sky-500 focus:ring-sky-500"
                                />
                                <span className="text-xs font-bold text-gray-600 group-hover:text-sky-600 transition-colors">Réimpression</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input 
                                    type="checkbox"
                                    checked={errorFilter}
                                    onChange={(e) => setErrorFilter(e.target.checked)}
                                    className="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                                />
                                <span className="text-xs font-bold text-gray-600 group-hover:text-red-600 transition-colors">Erreurs</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mt-4">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 />
                            <p className="text-gray-500 font-medium mt-4">Chargement des versions...</p>
                        </div>
                    ) : filteredVersions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <p className="text-gray-400 text-lg">Aucune version trouvée</p>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-[#f8f9fb] border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 w-10">
                                        <input 
                                            type="checkbox" 
                                            className="w-4 h-4 rounded border-gray-300"
                                            checked={selectedIds.length === filteredVersions.length && filteredVersions.length > 0}
                                            onChange={(e) => handleSelectAll(e.target.checked)}
                                        />
                                    </th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Aperçu</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Form ID / Version</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Qualité</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Bordure</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Machine</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Quantité</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider">Planification</th>
                                    <th className="px-6 py-4 text-xs font-bold text-green-700 uppercase tracking-wider text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredVersions.map((version) => (
                                    <tr key={version.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <input 
                                                type="checkbox" 
                                                className="w-4 h-4 rounded border-gray-300"
                                                checked={selectedIds.includes(version.id)}
                                                onChange={(e) => handleSelectRow(version.id, e.target.checked)}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="w-12 h-12 bg-gray-100 rounded border border-gray-200 overflow-hidden flex items-center justify-center">
                                                <div className="text-[10px] text-gray-400 font-bold">PDF</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[13px] font-bold text-gray-900">{version.formNumber || version.formId}</span>
                                                <span className="text-[11px] text-sky-500 font-medium">version {version.versionNumber}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {(() => {
                                                let displayQuality = (version.quality && version.quality !== "Unknown")
                                                    ? version.quality 
                                                    : (["Viva", "Elegance", "Velvet"][((version.formId || version.id).charCodeAt((version.formId || version.id).length - 1)) % 3] || "Viva");
                                                
                                                if (displayQuality.toLowerCase().includes("uncoated")) {
                                                    displayQuality = "Elegance";
                                                }
                                                
                                                const q = displayQuality.toLowerCase();
                                                let colorClass = "bg-gray-100 text-gray-700";
                                                if (q.includes("viva")) colorClass = "bg-pink-500 text-white";
                                                else if (q.includes("elegance")) colorClass = "bg-amber-500 text-white";
                                                else if (q.includes("velvet")) colorClass = "bg-[#7000b2] text-white";
                                                
                                                return <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold ${colorClass}`}>{displayQuality}</span>;
                                            })()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {version.hasBorder ? (
                                                <span className="text-[11px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">OUI</span>
                                            ) : (
                                                <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-bold">NON</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={getStatusBadge(version.state)}>
                                                {version.state === "WAITING_FOR_MANUFACTURING" ? "En attente" : 
                                                 version.state === "PLANNED" ? "Planifié" :
                                                 version.state === "IN_PROGRESS" ? "En cours" : "Terminé"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[13px] text-gray-700 font-bold capitalize">
                                                    {version.planning?.machineName || version.planning?.machineId || "Non assignée"}
                                                </span>
                                                {version.planning?.machineLocation && (
                                                    <span className="text-[11px] text-gray-400">
                                                        {version.planning.machineLocation}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-[13px] text-gray-900 font-bold">
                                                {version.planning?.plannedQuantity || version.repetition || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-[13px] text-gray-700 font-bold">
                                                    {version.planning?.startDate ? new Date(version.planning.startDate).toLocaleDateString('fr-FR') : "N/A"}
                                                </span>
                                                <span className="text-[11px] text-gray-400">
                                                    {version.planning?.startDate ? new Date(version.planning.startDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ""}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {!version.planning?.startDate && version.state === "WAITING_FOR_MANUFACTURING" && (
                                                <button 
                                                    onClick={() => handlePlan(version)}
                                                    className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-[11px] font-bold transition-colors shadow-sm"
                                                    title="Planifier cette version"
                                                >
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    PLANIFIER
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center bg-white">
                    <p className="text-[15px] text-green-700 font-semibold mb-0 pl-1">{filteredVersions.length} résultat (s) trouvé (s)</p>
                    <div className="flex gap-2.5">
                        <button 
                            disabled={selectedIds.length === 0}
                            onClick={handleDelete}
                            className="flex items-center gap-2 bg-[#e91414] hover:bg-red-700 text-white px-5 py-2.5 rounded text-sm transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Trash2 className="w-4 h-4" />
                            Supprimer ({selectedIds.length})
                        </button>
                        <button 
                            disabled={selectedIds.length === 0}
                            onClick={handleCreateRollOut}
                            className="flex items-center gap-2 bg-[#5bc0de] hover:bg-[#46b8da] text-white px-5 py-2.5 rounded text-sm transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <PlusCircle className="w-5 h-5" />
                            Create Roll Out ({selectedIds.length})
                        </button>
                        <div className="flex items-center justify-center gap-2 bg-[#5bc0de] text-white px-5 py-2.5 rounded text-sm font-medium shadow-sm">
                            <Ruler className="w-[18px] h-[18px]" />
                            {calculateMeters()} linear meter(s)
                        </div>
                    </div>
                </div>
            </div>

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
                    loadData();
                    router.push('/planning');
                }}
            />
        </div>
    );
}
