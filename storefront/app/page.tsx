"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../lib/auth-context";

/* ── Fake data for demo ── */
const DAYS_OF_WEEK = (() => {
  const days = [];
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - now.getDay() + 1);
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dayNames = ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"];
    const dayName = dayNames[d.getDay()];
    const label = `${dayName} ${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
    days.push({ label, value: Math.random() * 5000 + 500 });
  }
  return days;
})();

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const MONTHLY_SALES = MONTHS.map((m) => ({ month: m, value: Math.floor(Math.random() * 8000 + 1000) }));

const RECENT_ORDERS = [
  { id: "CMD-2026-001", client: "Société ABC", date: "26/02/2026", total: "1 250,00 €", status: "En cours" },
  { id: "CMD-2026-002", client: "Entreprise XYZ", date: "25/02/2026", total: "3 400,00 €", status: "Nouveau" },
  { id: "CMD-2026-003", client: "Studio Design", date: "25/02/2026", total: "890,00 €", status: "En cours" },
  { id: "CMD-2026-004", client: "Print Pro SARL", date: "24/02/2026", total: "2 100,00 €", status: "Expédié" },
  { id: "CMD-2026-005", client: "MediaCorp", date: "24/02/2026", total: "675,00 €", status: "Nouveau" },
];

const NEW_CLIENTS = [
  { name: "Société ABC", date: "26/02/2026", email: "contact@abc.com" },
  { name: "Studio Design", date: "25/02/2026", email: "info@studiodesign.fr" },
  { name: "MediaCorp", date: "24/02/2026", email: "hello@mediacorp.fr" },
  { name: "PrintMax", date: "23/02/2026", email: "contact@printmax.com" },
];

/* ── Smooth line chart (courbe) ── */
function LineChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const min = 0;
  const chartW = 700;
  const chartH = 200;
  const padL = 50, padR = 20, padT = 15, padB = 30;
  const w = chartW - padL - padR;
  const h = chartH - padT - padB;
  const points = data.map((d, i) => ({
    x: padL + (i / (data.length - 1)) * w,
    y: padT + h - ((d.value - min) / (max - min)) * h,
  }));
  const linePath = points.reduce((path, p, i) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = points[i - 1]!;
    const cpx1 = prev.x + (p.x - prev.x) / 3;
    const cpx2 = p.x - (p.x - prev.x) / 3;
    return `${path} C ${cpx1},${prev.y} ${cpx2},${p.y} ${p.x},${p.y}`;
  }, "");
  const areaPath = `${linePath} L ${points[points.length - 1]!.x},${padT + h} L ${points[0]!.x},${padT + h} Z`;
  const yTicks = 5;
  const yLabels = Array.from({ length: yTicks + 1 }, (_, i) => Math.round(min + ((max - min) / yTicks) * i));
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-52">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {yLabels.map((v, i) => {
          const y = padT + h - ((v - min) / (max - min)) * h;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e5e7eb" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#9ca3af">{v.toLocaleString()}</text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#lineGrad)" />
        <path d={linePath} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#0ea5e9" stroke="white" strokeWidth="2" />
            <text x={p.x} y={chartH - 5} textAnchor="middle" fontSize="9" fill="#6b7280">{data[i]!.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ── Simple line/bar chart for monthly ── */
function MonthlyChart({ data }: { data: { month: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-1 h-48 px-2">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full bg-emerald-500 rounded-t transition-all" style={{ height: `${(d.value / max) * 100}%`, minHeight: 4 }} />
          <span className="text-[10px] text-gray-500">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

const STATUS_BADGE: Record<string, string> = {
  "Nouveau": "bg-blue-100 text-blue-700",
  "En cours": "bg-amber-100 text-amber-700",
  "Expédié": "bg-green-100 text-green-700",
};

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [caView, setCaView] = useState<"day" | "week" | "month">("day");
  const [compareYear, setCompareYear] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const totalCA = DAYS_OF_WEEK.reduce((s, d) => s + d.value, 0);
  const pendingPayments = 3;
  const pendingAmount = "4 320,00 €";

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="ml-64 mt-[52px] min-h-[calc(100vh-52px)] bg-gray-50">
      {/* Title */}
      <div className="px-6 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      </div>

      <div className="px-6 pb-6">
        <div className="grid grid-cols-12 gap-5">
          {/* ═══ LEFT: User Profile Card ═══ */}
          <div className="col-span-3">
            <div className="bg-white rounded border border-gray-200 p-6 text-center">
              {/* Avatar */}
              <div className="w-28 h-28 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-5xl font-bold text-indigo-900">
                  {user ? user.username.charAt(0).toUpperCase() : "H"}
                </span>
              </div>
              <p className="text-sm text-gray-500">Bonjour</p>
              <p className="text-lg font-bold text-gray-800">{user?.username || "hiba"}</p>
              <div className="mt-3 text-sm text-gray-500">
                <p>Groupe d&apos;utilisateurs</p>
                <p className="font-bold text-gray-800">Super Admin</p>
              </div>
              <button className="mt-4 text-sm text-sky-600 hover:text-sky-800 flex items-center gap-1 mx-auto">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                Modifier mon compte
              </button>
            </div>
          </div>

          {/* ═══ RIGHT: Chiffre d'affaires ═══ */}
          <div className="col-span-9">
            <div className="bg-white rounded border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800">Chiffre d&apos;affaires</h2>
                <div className="flex items-center gap-3">
                  {/* Day / Week / Month tabs */}
                  <div className="flex items-center gap-0">
                    {([["day", "Day"], ["week", "Week"], ["month", "Month"]] as const).map(([mode, label], idx) => (
                      <button
                        key={mode}
                        onClick={() => setCaView(mode)}
                        className={`px-4 py-1.5 text-sm font-medium border border-gray-300 transition-colors ${idx === 0 ? "rounded-l" : idx === 2 ? "rounded-r" : ""
                          } ${idx > 0 ? "border-l-0" : ""} ${caView === mode
                            ? "bg-sky-500 text-white border-sky-500"
                            : "bg-white text-gray-600 hover:bg-gray-50"
                          }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {/* Compare toggle */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className="relative inline-flex items-center">
                      <input type="checkbox" checked={compareYear} onChange={(e) => setCompareYear(e.target.checked)} className="sr-only peer" />
                      <div className="w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-sky-500 transition-colors" />
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
                    </div>
                    <span className="text-sm text-gray-600">Comparer à l&apos;année</span>
                  </label>
                </div>
              </div>
              {/* Chart */}
              <LineChart data={DAYS_OF_WEEK} />
              <div className="mt-3 text-right text-sm text-gray-500">
                Total: <span className="font-bold text-gray-800">{totalCA.toFixed(2).replace(".", ",")} €</span>
              </div>
            </div>
          </div>

          {/* ═══ Bottom Row ═══ */}

          {/* En attente de paiement */}
          <div className="col-span-4">
            <div className="bg-white rounded border border-gray-200 p-5 h-full">
              <h2 className="text-lg font-bold text-gray-800 mb-4">En attente de paiement</h2>
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-3xl font-bold text-gray-800">{pendingPayments}</p>
                <p className="text-sm text-gray-500 mt-1">factures en attente</p>
                <p className="text-lg font-bold text-amber-600 mt-2">{pendingAmount}</p>
              </div>
            </div>
          </div>

          {/* Ventes par mois */}
          <div className="col-span-8">
            <div className="bg-white rounded border border-gray-200 p-5">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Ventes par mois</h2>
              <MonthlyChart data={MONTHLY_SALES} />
            </div>
          </div>

          {/* Nouvelles commandes */}
          <div className="col-span-7">
            <div className="bg-white rounded border border-gray-200 p-5">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Nouvelles commandes</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 font-semibold text-gray-600">N° Commande</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-600">Client</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-600">Date</th>
                      <th className="text-right py-2 px-3 font-semibold text-gray-600">Total</th>
                      <th className="text-center py-2 px-3 font-semibold text-gray-600">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-medium text-sky-600">{order.id}</td>
                        <td className="py-2.5 px-3 text-gray-700">{order.client}</td>
                        <td className="py-2.5 px-3 text-gray-500">{order.date}</td>
                        <td className="py-2.5 px-3 text-right font-medium text-gray-800">{order.total}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[order.status] || "bg-gray-100 text-gray-600"}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Nouveaux clients */}
          <div className="col-span-5">
            <div className="bg-white rounded border border-gray-200 p-5">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Nouveaux clients</h2>
              <div className="space-y-3">
                {NEW_CLIENTS.map((client) => (
                  <div key={client.email} className="flex items-center gap-3 p-3 rounded border border-gray-100 hover:bg-gray-50 transition-colors">
                    <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-sky-700">{client.name.charAt(0)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{client.name}</p>
                      <p className="text-xs text-gray-500 truncate">{client.email}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{client.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 bg-white">
        <p className="text-xs text-gray-400 text-center">© 2026 Production Planning — Tableau de bord</p>
      </div>
    </div>
  );
}
