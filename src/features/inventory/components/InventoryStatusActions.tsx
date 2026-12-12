
import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { useUpdateInventoryStatus } from "../hooks/useUpdateInventory"

import InventoryStatusBadge from "./InventoryStatusBadge"

import type { Inventory } from "../types/inventory.types"

interface InventoryStatusActionsProps {
    inventory: Inventory
}

export default function InventoryStatusActions({
    inventory,
}: InventoryStatusActionsProps) {
    const updateStatus = useUpdateInventoryStatus()

    async function handleStatusChange() {
        const nextStatus = !inventory.active

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus ? "activate" : "deactivate"
            } this inventory record?`
        )

        if (!confirmed) return

        try {
            await updateStatus.mutateAsync({
                id: inventory.id,
                request: {
                    active: nextStatus,
                },
            })
        } catch {
            // Display mutation error below.
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Inventory Status</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                        <InventoryStatusBadge
                            inventory={inventory}
                        />

                        <p className="text-sm text-muted-foreground">
                            {inventory.active
                                ? "This inventory record is active and available for stock operations."
                                : "This inventory record is currently inactive."}
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant={
                            inventory.active
                                ? "destructive"
                                : "default"
                        }
                        disabled={updateStatus.isPending}
                        onClick={handleStatusChange}
                    >
                        {updateStatus.isPending
                            ? "Updating..."
                            : inventory.active
                                ? "Deactivate"
                                : "Activate"}
                    </Button>
                </div>

                {updateStatus.isError && (
                    <p
                        role="alert"
                        className="rounded-md bg-red-50 p-3 text-sm text-red-700"
                    >
                        {updateStatus.error instanceof Error
                            ? updateStatus.error.message
                            : "Unable to update inventory status."}
                    </p>
                )}

                {updateStatus.isSuccess && (
                    <p
                        role="status"
                        className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700"
                    >
                        Inventory status updated successfully.
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
