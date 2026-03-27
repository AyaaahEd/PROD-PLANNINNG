"use client";

import { Form } from "../../lib/api-production";

interface ViewFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: Form | null;
}

export function ViewFormModal({ isOpen, onClose, form }: ViewFormModalProps) {
    if (!isOpen || !form) return null;

    // Helper functions
    const getQuality = () => {
        const prop = form.configurationProperties?.find(p => p.type === 'QUALITY');
        return prop ? prop.label || prop.code : "";
    };

    const getDimensions = () => {
        if (!form.size?.width || !form.size?.height) return "";
        return `${form.size.width}m x ${form.size.height}m`;
    };

    const getClient = () => {
        // Find first valid client name from order items if it exists
        return "";
    };

    const getImgSrc = () => {
        return form.thumbnail?.url || "/placeholder-image.png";
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex flex-col items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-gray-50 rounded-xl w-full max-w-6xl shadow-2xl my-auto flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white rounded-t-xl sticky top-0 z-10">
                    <h2 className="text-xl font-semibold text-gray-800">Voir le form</h2>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center">
                            <input 
                                type="text" 
                                readOnly 
                                value="Répétition" 
                                className="border border-r-0 border-gray-300 rounded-l px-3 py-2 text-sm text-gray-400 bg-gray-50 w-28 focus:outline-none" 
                            />
                            <div className="border border-gray-300 rounded-r px-4 py-2 text-sm bg-white border-l-0 min-w-[50px] text-center font-medium">
                                {form.repetition ?? 1}
                            </div>
                        </div>
                        <button className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Planification de la version du form
                        </button>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 ml-2 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Body scrollable area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    
                    {/* Form infos box */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-100 bg-white">
                            <h3 className="text-gray-600 font-medium text-sm">Form infos</h3>
                        </div>
                        <div className="p-5">
                            <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
                                <tbody>
                                    <tr className="border-b border-gray-100">
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50 w-1/4">Form ID</td>
                                        <td className="py-4 px-4 font-bold text-gray-800 w-1/4">{form.formNumber}</td>
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50 w-1/4">Qualité</td>
                                        <td className="py-4 px-4 text-gray-800 w-1/4">{getQuality()}</td>
                                    </tr>
                                    <tr className="border-b border-gray-100">
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Dimensions (m)</td>
                                        <td className="py-4 px-4 font-bold text-gray-800">{getDimensions()}</td>
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Temps d'impression</td>
                                        <td className="py-4 px-4 font-bold text-gray-800">{form.capacityTime?.printingTime || ""} {form.capacityTime?.unit ? form.capacityTime.unit.toLowerCase() + "(s)" : ""}</td>
                                    </tr>
                                    <tr className="border-b border-gray-100">
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Répétition</td>
                                        <td className="py-4 px-4 font-bold text-gray-800">{form.repetition}</td>
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Client</td>
                                        <td className="py-4 px-4 text-gray-800">{getClient()}</td>
                                    </tr>
                                    <tr>
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Date requise</td>
                                        <td className="py-4 px-4 text-gray-800">-</td>
                                        <td className="py-4 px-4 text-gray-500 bg-gray-50/50">Date de livraison</td>
                                        <td className="py-4 px-4 text-gray-800">-</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Order items box */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-100 bg-white">
                            <h3 className="text-gray-600 font-medium text-sm">Order items</h3>
                        </div>
                        <div className="p-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {form.formOrderItems && form.formOrderItems.length > 0 ? (
                                    form.formOrderItems.map((item, idx) => (
                                        <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm flex flex-col">
                                            <div className="mb-4">
                                                <span className="text-gray-600 font-semibold text-xs uppercase tracking-wider">ID de l'article de commande:</span>
                                                <span className="ml-2 bg-[#e0f2fe] text-[#0284c7] font-semibold px-2 py-1 rounded text-xs border border-[#bae6fd]">
                                                    {item.orderItemId || item.componentName || "—"}
                                                </span>
                                            </div>
                                            <div className="flex gap-4">
                                                <div className="w-1/3 min-h-[120px] bg-green-900 rounded overflow-hidden flex items-center justify-center relative">
                                                    {/* In a real app we might slice the thumbnail if we know the positions, but for now we display the general form thumbnail or a colored box if unavailable */}
                                                    <div 
                                                        className="absolute inset-0 bg-cover bg-center opacity-90"
                                                        style={{ backgroundImage: `url(${getImgSrc()})` }}
                                                    />
                                                </div>
                                                <div className="w-2/3 space-y-2 text-sm text-gray-600">
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Taille:</span>
                                                        <span className="font-bold text-gray-800">
                                                            {item.width && item.height ? `${item.width * 100}x${Math.round(item.height * 100)} cm` : "—"}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Quantité:</span>
                                                        <span className="font-bold text-gray-800">0</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Date requise:</span>
                                                        <span className="text-gray-800">-</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Numéro de commande:</span>
                                                        <span className="text-gray-800">{item.orderItemId ? item.orderItemId.split('_')[1] : "—"}</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Design ID:</span>
                                                        <span className="text-gray-800"></span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Client:</span>
                                                        <span className="text-gray-800"></span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-gray-500">Quantité exacte :</span>
                                                        <span className="font-bold text-red-600">Oui</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-2 text-center text-gray-400 py-8 text-sm">
                                        Aucun article de commande
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Form versions */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden min-h-[80px]">
                        <div className="px-5 py-3 border-b border-gray-100 bg-white">
                            <h3 className="text-gray-600 font-medium text-sm">Form versions</h3>
                        </div>
                    </div>

                    {/* Suivi */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden min-h-[80px]">
                        <div className="px-5 py-3 border-b border-gray-100 bg-white">
                            <h3 className="text-gray-600 font-medium text-sm">Suivi</h3>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
