"use client";

import { useState, useEffect } from "react";
import { Form, createForm, updateForm } from "../../lib/api-production";

interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    form?: Form | null;
}

export function FormModal({ isOpen, onClose, onSave, form }: FormModalProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (form) {
            setName(form.name || "");
            setDescription(form.description || "");
        } else {
            setName("");
            setDescription("");
        }
        setError("");
    }, [form, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (form && form.id) {
                await updateForm(form.id, { name, description });
            } else {
                await createForm({ name, description });
            }
            onSave();
            onClose();
        } catch (err) {
            setError("Failed to save form. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                <h2 className="text-xl font-bold mb-4">
                    {form ? "Edit Form" : "Add Form"}
                </h2>

                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-green-700 mb-1">
                            Form Name
                        </label>
                        <input
                            type="text"
                            required
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Form A"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-green-700 mb-1">
                            Description
                        </label>
                        <textarea
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Brief description..."
                            rows={3}
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-green-600 hover:text-green-800 font-medium"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
