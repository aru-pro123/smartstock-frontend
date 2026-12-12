
import { Link, useNavigate } from "react-router"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { useProducts } from "@/features/products/hooks/useProducts"

import { useInventory } from "../hooks/useInventory"
import { useCreateInventory } from "../hooks/useCreateInventory"

import InventoryForm from "../components/InventoryForm"

import type { InventoryRequest } from "../types/inventory.types"

const STORE_ID = 1

export default function AddInventoryPage() {
    const navigate = useNavigate()

    const productsQuery = useProducts()
    const inventoryQuery = useInventory(STORE_ID)

    const createInventory = useCreateInventory()

    const products = productsQuery.data ?? []
    const inventory = inventoryQuery.data ?? []

    const registeredProductIds = new Set(
        inventory.map((item) => item.productId)
    )

    const eligibleProducts = products.filter(
        (product) =>
            product.active &&
            !registeredProductIds.has(product.id)
    )

    async function handleCreate(
        request: InventoryRequest
    ): Promise<void> {
        await createInventory.mutateAsync(request)
        navigate("/inventory")
    }

    function refreshData() {
        void productsQuery.refetch()
        void inventoryQuery.refetch()
    }

    if (
        productsQuery.isPending ||
        inventoryQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading inventory registration...
            </div>
        )
    }

    if (
        productsQuery.isError ||
        inventoryQuery.isError
    ) {
        const error =
            productsQuery.error ?? inventoryQuery.error

        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Unable to load registration form
                </h1>

                <p className="text-red-600" role="alert">
                    {error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."}
                </p>

                <Button onClick={refreshData}>
                    Try Again
                </Button>
            </div>
        )
    }

    const errorMessage = createInventory.isError
        ? createInventory.error instanceof Error
            ? createInventory.error.message
            : "Unable to register inventory."
        : null

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/inventory"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Inventory
            </Link>

            <div>
                <h1 className="text-3xl font-bold">
                    Add Inventory
                </h1>

                <p className="mt-2 text-muted-foreground">
                    Register a product in store inventory.
                </p>
            </div>

            {eligibleProducts.length === 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-medium text-amber-800">
                        No eligible products available
                    </p>

                    <p className="mt-1 text-sm text-amber-700">
                        All active products are already registered,
                        or no active products exist.
                    </p>

                    <Link
                        to="/products/new"
                        className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
                    >
                        Create a new product
                    </Link>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>
                        Inventory Information
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <InventoryForm
                        storeId={STORE_ID}
                        products={eligibleProducts}
                        onSubmit={handleCreate}
                        isSaving={createInventory.isPending}
                        error={errorMessage}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
