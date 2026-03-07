"use client";

export default function RollsInPage() {
    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Rolls In</h1>
            </div>

            {/* Filter Box */}
            <div className="bg-white border text-left border-gray-200 shadow-sm flex flex-col mb-4">
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-green-700 font-semibold">Filtres</p>
                </div>

                <div className="p-6">
                    {/* Row 1 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Rouleau Code à barres</label>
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
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Hauteur</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Créé à</label>
                            <div className="relative flex items-center">
                                <input type="text" placeholder="Début   -   Fin" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                                <svg className="w-4 h-4 text-gray-400 absolute right-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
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
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Trier</label>
                            <div className="relative flex items-center">
                                <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] text-green-700 bg-white">
                                    <option value="date_desc">Décroissant par Date de créat...</option>
                                    <option value="date_asc">Croissant par Date de création</option>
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
                    <p className="text-[15px] text-green-700 font-semibold mb-0">0 résultat (s) trouvé (s)</p>
                </div>

                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0">Rouleau Code à barres</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Date de création</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Qualité</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Choix</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100">Taille</th>
                                <th className="px-6 py-4 text-xs font-bold text-green-800 bg-white sticky top-0 border-l border-gray-100 w-24">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Empty state for the table */}
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-sm text-gray-400">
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
