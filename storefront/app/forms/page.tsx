"use client";

import { useState } from "react";
import Link from "next/link";

export default function FormsPage() {
    const [reprint, setReprint] = useState(false);

    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-gray-50 flex flex-col">
            {/* Header & Breadcrumbs */}
            <div className="px-6 py-4 border-b border-gray-200 bg-white">
                <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                    <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    <span className="text-blue-600 font-medium">Forms</span>
                </div>
                <h1 className="text-xl font-bold text-green-800">Forms</h1>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6">
                {/* Filters Section */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="px-5 py-4 border-b border-gray-100">
                        <h2 className="text-base font-semibold text-green-700">Filtres</h2>
                    </div>

                    <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                            {/* Row 1 */}
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Form ID</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Client</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Qualité</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Avec bordure</label>
                                <div className="relative">
                                    <select className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-green-500 bg-white">
                                        <option value="">Rechercher</option>
                                        <option value="yes">Oui</option>
                                        <option value="no">Non</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Numéro de commande</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">ID de l'article de commande</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                            {/* Row 2 */}
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Design ID</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Répétition</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Date requise</label>
                                <div className="relative flex items-center">
                                    <input type="text" placeholder="Début   -   Fin" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                                    <svg className="w-4 h-4 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Dimensions (cm)</label>
                                <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Status</label>
                                <div className="relative">
                                    <select className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-green-500 bg-white">
                                        <option value="">Rechercher</option>
                                        <option value="pending">En attente</option>
                                        <option value="printing">En cours</option>
                                        <option value="completed">Terminé</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Type de rouleau</label>
                                <div className="relative">
                                    <select className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-green-500 bg-white">
                                        <option value="">Rechercher</option>
                                        <option value="standard">Standard</option>
                                        <option value="large">Large</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {/* Row 3 */}
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Reprint</label>
                                <button
                                    onClick={() => setReprint(!reprint)}
                                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${reprint ? "bg-blue-500" : "bg-gray-300"}`}
                                >
                                    <span className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform absolute left-1 ${reprint ? "translate-x-5" : "translate-x-0"}`} />
                                </button>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-600 mb-1.5">Trier</label>
                                <div className="relative">
                                    <select className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white text-green-700">
                                        <option value="date_asc">Croissant par Da...</option>
                                        <option value="date_desc">Décroissant par Date</option>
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
                    <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <h2 className="text-sm font-medium text-green-700">40136 résultat (s) trouvé (s)</h2>

                        {/* Action buttons matching screenshot */}
                        <div className="flex items-center">
                            <button className="flex items-center gap-2 bg-[#5bc0de] hover:bg-[#46b8da] text-white px-4 py-2 text-sm font-medium transition-colors border-r border-white/20">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                Bulk plan form version (0)
                            </button>
                            <div className="flex items-center gap-2 bg-[#5bc0de] text-white px-4 py-2 text-sm font-medium border-r border-white/20">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                0 minutes
                            </div>
                            <div className="flex items-center gap-2 bg-[#5bc0de] text-white px-4 py-2 text-sm font-medium">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                                0.00 linear meter(s)
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto bg-gray-50/50">
                        {/* Table empty state - waiting for data implementation */}
                        <div className="h-full flex items-center justify-center p-8">
                            <div className="text-center text-gray-400">
                                <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-sm">Les résultats s'afficheront ici</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
