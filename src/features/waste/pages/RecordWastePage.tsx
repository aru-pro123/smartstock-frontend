
import {
    Link,
    useNavigate,
    useSearchParams,
} from "react-router"

import {
    ArrowLeft,
    Trash2,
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

import { useCreateWaste } from "../hooks/useCreateWaste"

import WasteForm from "../components/WasteForm"

import type { WasteRequest } from "../types/waste.types"

const STORE_ID = 1

export default function RecordWastePage() {
    const navigate = useNavigate()

    const [searchParams] = useSearchParams()

    const initialInventoryId = Number(
        searchParams.get("inventoryId")
    )

    const initialBatchId = Number(
        searchParams.get("batchId")
    )

    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const createWaste = useCreateWaste()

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

    const validInitialBatchId =
        validInitialInventoryId &&
            Number.isSafeInteger(initialBatchId) &&
            initialBatchId > 0
            ? initialBatchId
            : undefined

    async function handleSubmit(
        request: WasteRequest
    ): Promise<void> {
        await createWaste.mutateAsync(request)

        navigate("/waste")
    }

    function getErrorMessage(): string | null {
        if (!createWaste.isError) {
            return null
        }

        const error = createWaste.error

        if (isAxiosError(error)) {
            return (
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message
            )
        }

        return error instanceof Error
            ? error.message
            : "Unable to record waste."
    }

    if (
        inventoryQuery.isPending ||
        productsQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading waste recording form...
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

                <Button
                    onClick={() => {
                        void inventoryQuery.refetch()
                        void productsQuery.refetch()
                    }}
                >
                    Try Again
                </Button>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/waste"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Waste Management
            </Link>

            <div>
                <h1 className="text-3xl font-bold">
                    Record Waste
                </h1>

                <p className="mt-2 text-muted-foreground">
                    Record expired, damaged or unusable stock.
                </p>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <div>
                    <p className="text-sm font-medium text-amber-900">
                        Stock Disposal
                    </p>

                    <p className="mt-1 text-sm text-amber-700">
                        Waste recording permanently deducts
                        the specified quantity from inventory
                        and tracks the associated financial loss.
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
                            An active inventory record is
                            required to record waste.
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
                            Waste Information
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        <WasteForm
                            inventory={inventory}
                            products={products}
                            initialInventoryId={
                                validInitialInventoryId
                            }
                            initialBatchId={
                                validInitialBatchId
                            }
                            onSubmit={handleSubmit}
                            isSaving={
                                createWaste.isPending
                            }
                            error={getErrorMessage()}
                        />
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
