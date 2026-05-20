"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getRollsOuts, RollsOutResponse } from "../../lib/api-production";

export default function RollsOutPage() {
    const [rolls, setRolls] = useState<RollsOutResponse[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRolls();
    }, []);

    const loadRolls = async () => {
        try {
            const data = await getRollsOuts();
            setRolls(data);
        } catch (error) {
            console.error("Failed to load rolls out", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                <span className="text-[#8b5cf6] font-medium">Rolls Out</span>
            </div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Rolls Out</h1>
            </div>

            {/* Filter Box */}
            <div className="bg-white border text-left border-gray-200 shadow-sm flex flex-col mb-4">
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-green-700 font-semibold">Filtres</p>
                </div>

                <div className="p-6">
                    {/* Row 1 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Rouleau Code à barres</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Form ID</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Form version ID</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Job ID</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Qualité</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Largeur</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Hauteur</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Créé à</label>
                            <div className="relative flex items-center">
                                <input type="text" placeholder="Début   -   Fin" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                                <svg className="w-4 h-4 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Machine</label>
                            <div className="relative">
                                <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-gray-400 bg-white">
                                    <option value="">Rechercher</option>
                                    <option value="colaris">Colaris</option>
                                    <option value="cutting">Cutting</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Status</label>
                            <div className="relative">
                                <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-gray-400 bg-white">
                                    <option value="">Rechercher</option>
                                    <option value="pending">En attente</option>
                                    <option value="completed">Terminé</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div className="col-span-1 md:col-span-2 lg:col-span-2">
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Trier</label>
                            <div className="relative flex items-center">
                                <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-green-700 bg-white">
                                    <option value="date_asc">Croissant par Date requise</option>
                                    <option value="date_desc">Décroissant par Date requise</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Component Box */}
            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mt-4 mb-4 flex-1">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center bg-white shadow-sm w-full">
                    <p className="text-[15px] text-green-700 font-semibold mb-0">{rolls.length} résultat(s) trouvé(s)</p>
                </div>

                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0">Rouleau Code à barres</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">IDS de version du formulaire</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Vignettes</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date de création</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">
                                    <div className="flex items-center gap-1">
                                        Date requise
                                        <div className="flex flex-col opacity-50">
                                            <svg className="w-2.5 h-2.5 text-orange-500 -mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
                                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Qualité</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Taille</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100 w-24">Suivi</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100 w-24">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={10} className="px-6 py-8 text-center text-sm text-gray-400">
                                        Chargement...
                                    </td>
                                </tr>
                            ) : rolls.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="px-6 py-8 text-center text-sm text-gray-400">
                                        Aucune donnée pour le moment.
                                    </td>
                                </tr>
                            ) : (
                                rolls.map((roll) => (
                                    <tr key={roll.id} className="border-b border-gray-50 hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">{roll.barcode || roll.rollsOutNumber}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{roll.state}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{roll.formVersionId}</td>
                                        <td className="px-6 py-4">
                                            {roll.pdfUrl ? (
                                                <a href={`http://localhost:8080${roll.pdfUrl}`} target="_blank" rel="noreferrer" className="text-sky-500 hover:underline font-bold text-xs flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                    PDF
                                                </a>
                                            ) : "—"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {roll.createdAt ? new Date(roll.createdAt).toLocaleDateString('fr-FR') : "—"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">—</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">—</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">—</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">—</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">—</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}
