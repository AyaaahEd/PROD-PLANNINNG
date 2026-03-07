"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../lib/auth-context";

/* ─── SIDEBAR NAV ─── */
const PLANNING_CHILDREN = [
    { label: "Planning", href: "/planning" },
    { label: "Machines", href: "/machines" },
    { label: "Forms", href: "/forms" },
    { label: "Form versions", href: "/form-versions" },
    { label: "Rolls In", href: "/rolls-in" },
    { label: "Rolls Out", href: "/rolls-out" },
    { label: "Tâches", href: "/tasks" },
    { label: "Résultats du travail", href: "/work-results" },
    { label: "Coating In", href: "/coating-in" },
    { label: "Coating Out", href: "/coating-out" },
    { label: "Emballage", href: "/packaging" },
    { label: "Réimpression", href: "/reprints" },
    { label: "Erreurs", href: "/errors" },
];

const LANGUAGES = [
    { code: "fr", label: "Français", flag: "🇫🇷" },
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "ar", label: "العربية", flag: "🇲🇦" },
];

export function NavBar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [planningOpen, setPlanningOpen] = useState(true);
    const [langOpen, setLangOpen] = useState(false);
    const [currentLang, setCurrentLang] = useState(LANGUAGES[0]!);
    const langRef = useRef<HTMLDivElement>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);

    if (pathname === "/login" || pathname === "/register") return null;

    const isPlanningActive = PLANNING_CHILDREN.some((c) => pathname === c.href);

    // Close language dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (langRef.current && !langRef.current.contains(event.target as Node)) {
                setLangOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close user dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setUserMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <>
            {/* ═══ LEFT SIDEBAR ═══ */}
            <aside className={`${collapsed ? "w-16" : "w-64"} fixed inset-y-0 left-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-200 z-40`}>
                {/* Toggle */}
                <div className="p-3 border-b border-gray-100">
                    <button onClick={() => setCollapsed(!collapsed)} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7M18 19l-7-7 7-7"} />
                        </svg>
                    </button>
                </div>

                {/* User */}
                {!collapsed && (
                    <div className="px-4 py-3 border-b border-gray-100 relative" ref={userMenuRef}>
                        <button
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            className="w-full flex items-center gap-2 hover:bg-gray-50 p-1.5 -mx-1.5 rounded transition-colors text-left"
                        >
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                                {user ? user.username.charAt(0).toUpperCase() : "H"}
                            </div>
                            <span className="text-sm font-medium text-green-700 truncate flex-1">{user?.username || "hiba eddourti"}</span>
                            <svg className={`w-3 h-3 text-gray-400 flex-shrink-0 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {/* User Dropdown */}
                        {userMenuOpen && (
                            <div className="absolute left-4 right-4 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-[60] animate-in fade-in slide-in-from-top-1">
                                <Link
                                    href="/profile"
                                    onClick={() => setUserMenuOpen(false)}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-green-700 hover:bg-gray-50 transition-colors"
                                >
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                    Modifier mon compte
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto py-2">
                    {/* Tableau de bord */}
                    <Link href="/" className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${pathname === "/" ? "text-indigo-600 bg-indigo-50" : "text-green-600 hover:bg-gray-50"}`}>
                        <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                        {!collapsed && <span className="truncate">Tableau de bord</span>}
                    </Link>

                    {/* Planning Production — highlighted */}
                    <div className="mt-2">
                        <button onClick={() => setPlanningOpen(!planningOpen)} className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-colors ${isPlanningActive ? "text-emerald-700" : "text-green-600 hover:bg-gray-50"}`}>
                            <svg className={`w-5 h-5 flex-shrink-0 ${isPlanningActive ? "text-emerald-500" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            {!collapsed && <><span className="flex-1 text-left truncate">Planning Production</span><svg className={`w-4 h-4 transition-transform ${isPlanningActive ? "text-emerald-400" : "text-gray-400"} ${planningOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></>}
                        </button>
                        {!collapsed && planningOpen && (
                            <div className="ml-4">
                                {PLANNING_CHILDREN.map((child) => (
                                    <Link key={child.href} href={child.href} className={`block px-4 py-2 text-sm rounded-r-lg transition-colors ${pathname === child.href ? "text-indigo-700 bg-indigo-50 font-semibold border-l-2 border-indigo-500" : "text-green-500 hover:text-green-700 hover:bg-gray-50"}`}>{child.label}</Link>
                                ))}
                            </div>
                        )}
                    </div>
                </nav>

                {/* Logout */}
                {user && !collapsed && (
                    <div className="p-3 border-t border-gray-100">
                        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            Déconnexion
                        </button>
                    </div>
                )}
            </aside>

            {/* ═══ TOP BAR ═══ */}
            <header className={`fixed top-0 right-0 ${collapsed ? "left-16" : "left-64"} z-50 transition-all duration-200`}>
                {/* Orange accent line */}
                <div className="h-1 bg-amber-500 w-full" />
                {/* Bar content */}
                <div className="h-12 bg-white border-b border-gray-200 shadow-sm flex items-center px-5">
                    {/* Left: Search fields */}
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative flex items-center">
                            <input type="text" placeholder="Trouver la commande" className="border border-gray-300 rounded pl-3 pr-10 py-1.5 text-sm w-52 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 bg-gray-50 placeholder-gray-400" />
                            <button className="absolute right-0 w-9 h-full bg-blue-600 hover:bg-blue-500 rounded-r flex items-center justify-center transition-colors">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                            </button>
                        </div>
                        <div className="relative flex items-center">
                            <input type="text" placeholder="Article de la commande (IPO_x...)" className="border border-gray-300 rounded pl-3 pr-10 py-1.5 text-sm w-64 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 bg-gray-50 placeholder-gray-400" />
                            <button className="absolute right-0 w-9 h-full bg-blue-600 hover:bg-blue-500 rounded-r flex items-center justify-center transition-colors">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                            </button>
                        </div>
                    </div>

                    {/* Right: Devis, Commandes, Language */}
                    <div className="flex items-center gap-6 flex-shrink-0">
                        {/* Devis — clickable link */}
                        <Link href="/devis" className="flex flex-col items-center gap-0.5 text-green-800 hover:text-black transition-colors">
                            <div className="flex items-center gap-1">
                                <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v6h6v10H6zm2-8h8v2H8v-2zm0 4h5v2H8v-2z" />
                                </svg>
                                <svg className="w-3 h-3 text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                            <span className="text-[10px] font-medium text-green-800">Devis</span>
                        </Link>
                        {/* Commandes — clickable link */}
                        <Link href="/commandes" className="flex flex-col items-center gap-0.5 text-green-800 hover:text-black transition-colors">
                            <div className="flex items-center gap-1">
                                <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0020 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
                                </svg>
                                <svg className="w-3 h-3 text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                            <span className="text-[10px] font-medium text-green-800">Commandes</span>
                        </Link>
                        {/* Language selector — dropdown */}
                        <div className="relative" ref={langRef}>
                            <button
                                onClick={() => setLangOpen(!langOpen)}
                                className="flex items-center gap-1.5 text-sm text-green-800 cursor-pointer hover:text-black transition-colors"
                            >
                                <svg className="w-5 h-5 text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="font-medium">{currentLang.label}</span>
                                <svg className={`w-3 h-3 text-green-800 transition-transform ${langOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </button>
                            {/* Dropdown */}
                            {langOpen && (
                                <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-[60] animate-in fade-in slide-in-from-top-1">
                                    {LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.code}
                                            onClick={() => { setCurrentLang(lang); setLangOpen(false); }}
                                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${currentLang.code === lang.code ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-green-600 hover:bg-gray-50"}`}
                                        >
                                            <span className="text-lg">{lang.flag}</span>
                                            <span>{lang.label}</span>
                                            {currentLang.code === lang.code && (
                                                <svg className="w-4 h-4 ml-auto text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
}
