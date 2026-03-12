"use client";

import Link from "next/link";

export default function ReprintsPage() {
    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                <span className="text-[#8b5cf6] font-medium">Réimpression</span>
            </div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Réimpression</h1>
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
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Client</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Qualité</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Taille</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Date requise</label>
                            <div className="relative flex items-center">
                                <input type="text" placeholder="Sélectionner" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                                <svg className="w-4 h-4 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">ID de l'article de commande</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Numéro de commande</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">ID de Design</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Quantité</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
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
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">État de réimpression</label>
                            <div className="relative">
                                <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-gray-400 bg-white">
                                    <option value="">Rechercher</option>
                                    <option value="started">Démarré</option>
                                    <option value="finished">Terminé</option>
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
                                    <option value="date_asc">Croissant par Da...</option>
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
                    {/* According to the user screenshot, it is 846 results. Let's start with empty state but show the 846 number like the screen */}
                    <p className="text-[15px] text-green-700 font-semibold mb-0">846 résultat (s) trouvé (s)</p>
                </div>

                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="px-4 py-4 w-12 bg-white sticky top-0">
                                    <input type="checkbox" className="w-4 h-4 text-[#8b5cf6] border-gray-300 rounded outline-none focus:ring-0 cursor-pointer" />
                                </th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Créé à</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">ID de l'article de commande</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Vignette</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Numéro de commande</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Client</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">ID de Design</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Qualité</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Tailles (cm)</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Quantité</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Total des pièces</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Reprint</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date imprimée</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date requise</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date de livraison</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date de réimpression</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100 w-24">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Empty state for the table */}
                            <tr>
                                <td colSpan={18} className="px-6 py-8 text-center text-sm text-gray-400 bg-white">
                                    Aucune donnée pour le moment.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}
