"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function TopBar() {
    const pathname = usePathname();
    const router = useRouter();

    const [formSearch, setFormSearch] = useState("");
    const [articleSearch, setArticleSearch] = useState("");

    if (pathname === "/login" || pathname === "/register") return null;

    const handleFormSearch = () => {
        if (formSearch.trim()) {
            router.push(`/forms?search=${encodeURIComponent(formSearch.trim())}`);
        }
    };

    const handleArticleSearch = () => {
        if (articleSearch.trim()) {
            router.push(`/forms?article=${encodeURIComponent(articleSearch.trim())}`);
        }
    };

    return (
        <header className="w-full bg-white border-b border-gray-200 shadow-sm h-14 flex items-center px-4 gap-4 flex-shrink-0 z-50">
            {/* Search: Trouver la commande */}
            <div className="flex items-center gap-2 flex-1">
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={formSearch}
                        onChange={(e) => setFormSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleFormSearch()}
                        placeholder="Trouver la commande"
                        className="border border-gray-200 rounded-lg pl-3 pr-10 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white placeholder-gray-400"
                    />
                    <button onClick={handleFormSearch} className="absolute right-0 w-9 h-full bg-amber-500 hover:bg-amber-400 rounded-r-lg flex items-center justify-center transition-colors">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                        </svg>
                    </button>
                </div>
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={articleSearch}
                        onChange={(e) => setArticleSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleArticleSearch()}
                        placeholder="Article de la commande (IPO_x...)"
                        className="border border-gray-200 rounded-lg pl-3 pr-10 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white placeholder-gray-400"
                    />
                    <button onClick={handleArticleSearch} className="absolute right-0 w-9 h-full bg-amber-500 hover:bg-amber-400 rounded-r-lg flex items-center justify-center transition-colors">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Right side: Devis, Commandes, Language */}
            <div className="flex items-center gap-4">
                <button className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-800 transition-colors">
                    <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium">Devis</span>
                    <svg className="w-3 h-3 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                <button className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-800 transition-colors">
                    <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                    </svg>
                    <span className="font-medium">Commandes</span>
                    <svg className="w-3 h-3 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                <div className="flex items-center gap-1.5 text-sm text-green-600 border-l border-gray-200 pl-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Français</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </header>
    );
}
