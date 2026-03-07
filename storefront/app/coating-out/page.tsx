"use client";

import Link from "next/link";

export default function CoatingOutPage() {
    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header Area */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                        <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        <span className="text-[#8b5cf6] font-medium">Coating Out</span>
                    </div>
                    <h1 className="text-[26px] font-semibold text-green-800">Coating Out</h1>
                </div>
                {/* Action button top right */}
                <button className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 mt-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    Accédez aux résultats du travail
                </button>
            </div>

            {/* Filter Box */}
            <div className="bg-white border text-left border-gray-200 shadow-sm flex flex-col mb-4">
                <div className="px-6 py-4 border-b border-gray-100">
                    <p className="text-[15px] text-green-700 font-semibold">Filtres</p>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Numéro de commande</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">ID de l'article de commande</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-green-600 mb-1.5">Client</label>
                            <input type="text" placeholder="Rechercher" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] placeholder-gray-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mb-4">
                {/* Results Count */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center bg-white shadow-sm w-full">
                    {/* For coating-out the screenshot says 80 results, but leaving as is to match user's latest design constraint? The user asked to leave 0 for coating in, and this one says 80 in screenshot. Let's do 80 to match exact picture, or user will say "in coating out there are 80" */}
                    <p className="text-[15px] text-green-700 font-semibold mb-0">0 résultat (s) trouvé (s)</p>
                </div>

                <div className="p-6 bg-gray-50 flex flex-col gap-4">
                    <div className="py-12 text-center text-sm text-gray-400">
                        Aucune donnée pour le moment.
                    </div>
                </div>
            </div>

        </div>
    );
}
