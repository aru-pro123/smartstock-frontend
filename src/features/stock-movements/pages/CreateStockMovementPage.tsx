
import {
    Link,
    useNavigate,
    useSearchParams,
} from "react-router"

import {
    ArrowLeft,
    ArrowLeftRight,
} from "lucide-react"

import { isAxiosError } from "axios"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { useInventory } from "@/features/inventory/hooks/useInventory"
import { useProducts } from "@/features/products/hooks/useProducts"

import { useCreateStockMovement } from "../hooks/useCreateStockMovement"

import StockMovementForm from "../components/StockMovementForm"

import type {
    StockMovementRequest,
} from "../types/stock-movement.types"

const STORE_ID = 1

export default function CreateStockMovementPage() {
    const navigate = useNavigate()

    const [searchParams] = useSearchParams()

    const initialInventoryId = Number(
        searchParams.get("inventoryId")
    )

    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const createMovement = useCreateStockMovement()

    const inventory = inventoryQuery.data ?? []
    const products = productsQuery.data ?? []

    const eligibleInventory = inventory.filter(
        (item) =>
            item.active &&
            products.some(
                (product) =>
                    product.id === item.productId &&
                    product.active
            )
    )

    const validInitialInventoryId =
        eligibleInventory.some(
            (item) => item.id === initialInventoryId
        )
            ? initialInventoryId
            : undefined

    async function handleSubmit(
        request: StockMovementRequest
    ): Promise<void> {
        const movement =
            await createMovement.mutateAsync(request)

        navigate(
            `/batches?inventoryId=${movement.inventoryId}`
        )
    }

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()
    }

    function getErrorMessage(): string | null {
        if (!createMovement.isError) {
            return null
        }

        const error = createMovement.error

        if (isAxiosError(error)) {
            return (
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message
            )
        }

        return error instanceof Error
            ? error.message
            : "Unable to record stock movement."
    }

    if (
        inventoryQuery.isPending ||
        productsQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading stock movement form...
            </div>
        )
    }

    if (
        inventoryQuery.isError ||
        productsQuery.isError
    ) {
        const error =
            inventoryQuery.error ??
            productsQuery.error

        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Unable to load inventory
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

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/batches"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Batches
            </Link>

            <div>
                <h1 className="text-3xl font-bold">
                    Record Stock Movement
                </h1>

                <p className="mt-2 text-muted-foreground">
                    Record sales, returns and inventory
                    quantity adjustments.
                </p>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <ArrowLeftRight className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                <div>
                    <p className="text-sm font-medium text-blue-900">
                        Inventory Tracking
                    </p>

                    <p className="mt-1 text-sm text-blue-700">
                        Every stock movement updates inventory
                        and batch quantities while maintaining
                        an audit trail.
                    </p>
                </div>
            </div>

            {eligibleInventory.length === 0 ? (
                <Card>
                    <CardContent className="space-y-4 py-8 text-center">
                        <p className="font-medium">
                            No eligible inventory records
                        </p>

                        <p className="text-sm text-muted-foreground">
                            Register or activate an inventory
                            record first.
                        </p>

                        <Link
                            to="/inventory"
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                        >
                            View Inventory
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Movement Information
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        <StockMovementForm
                            inventory={inventory}
                            products={products}
                            initialInventoryId={
                                validInitialInventoryId
                            }
                            onSubmit={handleSubmit}
                            isSaving={
                                createMovement.isPending
                            }
                            error={getErrorMessage()}
                        />
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
