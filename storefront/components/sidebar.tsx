"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItem {
    label: string;
    href?: string;
    icon: string;
    children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
    {
        label: "Tableau de bord",
        href: "/",
        icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
        label: "Product Factory",
        icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
        children: [
            { label: "Products", href: "/products" },
            { label: "Categories", href: "/categories" },
        ],
    },
    {
        label: "Coûts",
        href: "/costs",
        icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
        label: "Marketing et vente",
        icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z",
        children: [
            { label: "Campaigns", href: "/campaigns" },
            { label: "Analytics", href: "/analytics" },
        ],
    },
    {
        label: "CRM",
        icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
        children: [
            { label: "Contacts", href: "/contacts" },
            { label: "Deals", href: "/deals" },
        ],
    },
    {
        label: "Comptabilité",
        icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
        children: [
            { label: "Invoices", href: "/invoices" },
            { label: "Reports", href: "/reports" },
        ],
    },
    {
        label: "Bibliothèque de design",
        icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
        children: [
            { label: "Designs", href: "/designs" },
            { label: "Templates", href: "/templates" },
        ],
    },
    {
        label: "Logistique",
        icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4",
        children: [
            { label: "Shipping", href: "/shipping" },
            { label: "Inventory", href: "/inventory" },
        ],
    },
];

const PLANNING_SECTION = {
    label: "Planning Production",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    children: [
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
    ],
};

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
        "Planning Production": true,
    });

    if (pathname === "/login" || pathname === "/register") return null;

    function toggleMenu(label: string) {
        setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
    }

    const isPlanningActive = PLANNING_SECTION.children.some((c) => pathname === c.href);

    return (
        <aside className={`${collapsed ? "w-16" : "w-64"} min-h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-200 flex-shrink-0`}>
            {/* Collapse toggle */}
            <div className="p-3 border-b border-gray-100">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7M18 19l-7-7 7-7"} />
                    </svg>
                </button>
            </div>

            {/* User info */}
            {!collapsed && (
                <div className="px-4 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-700 font-bold text-xs flex-shrink-0">
                            H
                        </div>
                        <span className="text-[13px] font-medium text-green-700 truncate">hiba eddourti</span>
                        <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-2">
                {/* Regular nav items */}
                {NAV_ITEMS.map((item) => (
                    <div key={item.label}>
                        {item.children ? (
                            <>
                                <button
                                    onClick={() => toggleMenu(item.label)}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-[14px] font-medium text-green-600 hover:bg-gray-50 transition-colors"
                                >
                                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                                    </svg>
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1 text-left truncate">{item.label}</span>
                                            <svg className={`w-4 h-4 text-gray-400 transition-transform ${openMenus[item.label] ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                                {!collapsed && openMenus[item.label] && (
                                    <div className="flex flex-col">
                                        {item.children.map((child) => (
                                            <Link
                                                key={child.href}
                                                href={child.href}
                                                className={`block pl-12 pr-4 py-2.5 text-[14px] transition-colors ${pathname === child.href
                                                    ? "bg-[#e5f8fd] text-green-800 border-r-[3px] border-[#8b5cf6]"
                                                    : "text-green-500 hover:text-green-700 hover:bg-gray-50"
                                                    }`}
                                            >
                                                {child.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <Link
                                href={item.href || "/"}
                                className={`flex items-center gap-3 px-4 py-3 text-[14px] font-medium transition-colors ${pathname === item.href
                                    ? "bg-[#e5f8fd] text-green-800 border-r-[3px] border-[#8b5cf6]"
                                    : "text-green-600 hover:bg-gray-50"
                                    }`}
                            >
                                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                                </svg>
                                {!collapsed && <span className="truncate">{item.label}</span>}
                            </Link>
                        )}
                    </div>
                ))}

                {/* Planning Production section — highlighted */}
                <div className="mt-1">
                    <button
                        onClick={() => toggleMenu("Planning Production")}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-[14px] font-semibold transition-colors ${isPlanningActive
                            ? "text-[#8b5cf6]"
                            : "text-green-600 hover:bg-gray-50"
                            }`}
                    >
                        <svg className={`w-5 h-5 flex-shrink-0 ${isPlanningActive ? "text-[#8b5cf6]" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={PLANNING_SECTION.icon} />
                        </svg>
                        {!collapsed && (
                            <>
                                <span className="flex-1 text-left truncate">{PLANNING_SECTION.label}</span>
                                <svg className={`w-4 h-4 transition-transform ${isPlanningActive ? "text-[#8b5cf6]" : "text-gray-400"} ${openMenus["Planning Production"] ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </>
                        )}
                    </button>
                    {!collapsed && openMenus["Planning Production"] && (
                        <div className="flex flex-col py-1">
                            {PLANNING_SECTION.children.map((child) => (
                                <Link
                                    key={child.href}
                                    href={child.href}
                                    className={`block pl-12 pr-4 py-[10px] text-[13px] transition-colors ${pathname === child.href
                                        ? "bg-[#ecf9fc] text-green-800 border-r-[3px] border-[#00add8]"
                                        : "text-[#555] hover:text-[#222] hover:bg-gray-50"
                                        }`}
                                >
                                    {child.label}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </nav>
        </aside>
    );
}
