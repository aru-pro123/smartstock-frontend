
import { Link, useNavigate, useParams } from "react-router"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatQuantity } from "@/lib/formatters"

import { useProducts } from "@/features/products/hooks/useProducts"

import { useInventoryById } from "../hooks/useInventoryById"
import { useUpdateInventorySettings } from "../hooks/useUpdateInventory"

import InventoryForm from "../components/InventoryForm"
import InventoryStatusBadge from "../components/InventoryStatusBadge"
import InventoryStatusActions from "../components/InventoryStatusActions"
import InventoryReservationForm from "../components/InventoryReservationForm"

import type { InventoryRequest } from "../types/inventory.types"

export default function EditInventoryPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()

    const inventoryId = Number(id)

    const validId =
        id !== undefined &&
        /^\d+$/.test(id) &&
        Number.isSafeInteger(inventoryId) &&
        inventoryId > 0

    const inventoryQuery = useInventoryById(
        validId ? inventoryId : 0
    )

    const productsQuery = useProducts()

    const updateInventory = useUpdateInventorySettings()

    const inventory = inventoryQuery.data
    const products = productsQuery.data ?? []

    async function handleUpdate(
        request: InventoryRequest
    ): Promise<void> {
        await updateInventory.mutateAsync({
            id: inventoryId,
            request: {
                reorderLevel: request.reorderLevel,
                reorderQuantity: request.reorderQuantity,
            },
        })

        navigate("/inventory")
    }

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()
    }

    if (!validId) {
        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Invalid inventory ID
                </h1>

                <Link
                    to="/inventory"
                    className="text-sm text-blue-600 hover:underline"
                >
                    Back to Inventory
                </Link>
            </div>
        )
    }

    if (
        inventoryQuery.isPending ||
        productsQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading inventory details...
            </div>
        )
    }

    if (
        inventoryQuery.isError ||
        productsQuery.isError ||
        !inventory
    ) {
        const error =
            inventoryQuery.error ?? productsQuery.error

        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Unable to load inventory
                </h1>

                <p className="text-red-600" role="alert">
                    {error instanceof Error
                        ? error.message
                        : "Inventory record not found."}
                </p>

                <div className="flex items-center gap-4">
                    <Button onClick={refreshData}>
                        Try Again
                    </Button>

                    <Link
                        to="/inventory"
                        className="text-sm text-muted-foreground hover:text-foreground"
                    >
                        Back to Inventory
                    </Link>
                </div>
            </div>
        )
    }

    const product = products.find(
        (item) => item.id === inventory.productId
    )

    const errorMessage = updateInventory.isError
        ? updateInventory.error instanceof Error
            ? updateInventory.error.message
            : "Unable to update inventory settings."
        : null

    const quantities = [
        {
            label: "Quantity on Hand",
            value: inventory.quantityOnHand,
        },
        {
            label: "Reserved Quantity",
            value: inventory.quantityReserved,
        },
        {
            label: "Available Quantity",
            value: inventory.quantityAvailable,
        },
    ]

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/inventory"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Inventory
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        Edit Inventory
                    </h1>

                    <p className="mt-2 text-muted-foreground">
                        {product?.name ??
                            `Product #${inventory.productId}`}
                        {" — "}
                        Store {inventory.storeId}
                    </p>
                </div>

                <InventoryStatusBadge
                    inventory={inventory}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {quantities.map((quantity) => (
                    <Card key={quantity.label}>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">
                                {quantity.label}
                            </CardTitle>
                        </CardHeader>

                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatQuantity(quantity.value)}
                            </div>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {product?.unitOfMeasure ?? ""}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        Inventory Settings
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <InventoryForm
                        key={inventory.id}
                        storeId={inventory.storeId}
                        products={products}
                        initialInventory={inventory}
                        onSubmit={handleUpdate}
                        isSaving={updateInventory.isPending}
                        error={errorMessage}
                    />
                </CardContent>
            </Card>
            <InventoryStatusActions
                key={`status-${inventory.id}`}
                inventory={inventory}
            />

            <InventoryReservationForm
                key={`reservation-${inventory.id}`}
                inventory={inventory}
                unitOfMeasure={product?.unitOfMeasure}
            />
        </div>
    )
}
