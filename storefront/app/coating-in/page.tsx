"use client";

import Link from "next/link";
import Image from "next/image";

export default function CoatingInPage() {
    return (
        <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-[#f8f9fb] flex flex-col p-8">
            {/* Header */}
            <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <Link href="/planning" className="hover:text-green-800 transition-colors">Planning Production</Link>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                <span className="text-[#8b5cf6] font-medium">Coating In</span>
            </div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[26px] font-semibold text-green-800">Coating In</h1>
            </div>

            {/* Main Content Area */}
            <div className="bg-white border border-gray-200 shadow-sm flex flex-col mb-4">
                {/* Results Count */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center bg-white shadow-sm w-full">
                    <p className="text-[15px] text-green-700 font-semibold mb-0">0 résultat (s) trouvé (s)</p>
                </div>

                <div className="p-6">
                    {/* Actions Row */}
                    <div className="flex justify-end gap-3 mb-6">
                        <input type="text" placeholder="Numéro de pale..." className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#8b5cf6] focus:border-[#8b5cf6] w-56 placeholder-gray-400" />
                        <button className="bg-[#4fb1e6] hover:bg-[#3ba2d8] text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                                <line x1="12" y1="2" x2="12" y2="12"></line>
                            </svg>
                            Lancer la palette
                        </button>
                    </div>

                    <div className="py-12 text-center text-sm text-gray-400">
                        Aucune donnée pour le moment.
                    </div>
                </div>
            </div>

        </div>
    );
}
