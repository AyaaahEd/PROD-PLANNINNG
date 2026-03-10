"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../lib/auth-context";
import { OrderItem, fetchOrderItems, updateOrderItemState, OrderItemState } from "../../lib/api-production";
import { useRouter } from "next/navigation";

export default function OrderHistoryPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState<OrderItem[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await fetchOrderItems();
            setOrders(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) {
            router.push("/login");
            return;
        }
        loadOrders();
    }, [user, router]);

    const handleStateChange = async (id: string, newState: string) => {
        try {
            await updateOrderItemState(id, newState as OrderItemState);
            loadOrders();
        } catch (err) {
            alert("Failed to update status.");
            console.error(err);
        }
    };

    if (!user) return null;
    if (loading) return <div className="p-24 text-center">Loading orders...</div>;

    return (
        <main className="flex min-h-screen flex-col items-center p-24 bg-gray-50">
            <div className="w-full max-w-5xl">
                <h1 className="text-3xl font-bold mb-8">Order Items</h1>

                {orders.length === 0 ? (
                    <div className="bg-white p-8 rounded shadow text-center text-green-500">
                        No order items found.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div key={order.id} className="bg-white p-6 rounded shadow border-l-4 border-blue-500">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="text-sm font-semibold text-green-700">Order: {order.orderNumber} / Item: {order.itemId}</span>
                                        <div className="text-xs text-gray-400">Created: {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="mb-2">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${order.state === 'WAITING_FOR_MANUFACTURING' ? 'bg-blue-100 text-blue-800' :
                                                    order.state === 'DONE' ? 'bg-green-100 text-green-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {order.state}
                                            </span>
                                        </div>
                                        <select 
                                            value={order.state} 
                                            onChange={(e) => handleStateChange(order.id, e.target.value)}
                                            className="text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 bg-white"
                                        >
                                            <option value="WAITING_FOR_MANUFACTURING">WAITING_FOR_MANUFACTURING</option>
                                            <option value="PLANNED">PLANNED</option>
                                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                                            <option value="DONE">DONE</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <h3 className="text-xs font-semibold mb-2 text-gray-500">Details:</h3>
                                    <ul className="space-y-1 text-sm text-gray-700">
                                        <li className="flex justify-between">
                                            <span>Forms: {order.formIds?.join(', ') || 'None'}</span>
                                            <span>Required: {order.promiseAvailableDate ? new Date(order.promiseAvailableDate).toLocaleDateString() : '-'}</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>File: {order.thumbnail?.path || '-'}</span>
                                            <span>Reprint: {order.reprintStatus || 'NONE'}</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
