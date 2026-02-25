"use client";

import React from "react";
import { MachineList } from "../../components/machines/machine-list";
import { AuthGuard } from "../../components/auth-guard";

export default function MachinesPage() {
    return (
        <AuthGuard>
            <div className="w-full min-h-screen bg-gray-50">
                <MachineList />
            </div>
        </AuthGuard>
    );
}
