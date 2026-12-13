
import {
    Link,
    useParams,
} from "react-router"

import {
    ArrowLeft,
    RefreshCw,
    History,
    Trash2,
    Package,
    PackageCheck,
    CalendarClock,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import {
    formatDate,
    formatQuantity,
} from "@/lib/formatters"

import { useInventoryById } from "@/features/inventory/hooks/useInventoryById"
import { useProducts } from "@/features/products/hooks/useProducts"

import { useBatchById } from "../hooks/useBatchById"
import { useBatchMovements } from "../hooks/useBatchMovements"

import BatchStatusBadge from "../components/BatchStatusBadge"
import BatchMovementTable from "../components/BatchMovementTable"

function formatTimestamp(value: string): string {
    return new Intl.DateTimeFormat("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Vancouver",
    }).format(new Date(value))
}

export default function BatchDetailsPage() {
    const { id } = useParams()

    const batchId = Number(id)

    const validId =
        Number.isSafeInteger(batchId) &&
        batchId > 0

    const batchQuery = useBatchById(
        validId ? batchId : 0
    )

    const movementsQuery = useBatchMovements(
        validId ? batchId : 0
    )

    const batch = batchQuery.data

    const inventoryQuery = useInventoryById(
        batch?.inventoryId ?? 0
    )

    const productsQuery = useProducts()

    const inventory = inventoryQuery.data

    const product = productsQuery.data?.find(
        (item) => item.id === inventory?.productId
    )

    const movements = movementsQuery.data ?? []

    const isFetching =
        batchQuery.isFetching ||
        movementsQuery.isFetching ||
        inventoryQuery.isFetching ||
        productsQuery.isFetching

    function refreshData() {
        void batchQuery.refetch()
        void movementsQuery.refetch()
        void productsQuery.refetch()

        if (batch?.inventoryId) {
            void inventoryQuery.refetch()
        }
    }

    if (!validId) {
        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Invalid Batch ID
                </h1>

                <Link
                    to="/batches"
                    className="text-sm text-primary hover:underline"
                >
                    Back to Batches
                </Link>
            </div>
        )
    }

    if (
        batchQuery.isError ||
        inventoryQuery.isError ||
        productsQuery.isError
    ) {
        const error =
            batchQuery.error ??
            inventoryQuery.error ??
            productsQuery.error

        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold">
                    Unable to load batch
                </h1>

                <p className="text-red-600" role="alert">
                    {error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."}
                </p>

                <Button onClick={refreshData}>
                    Try Again
                </Button>

                <Link
                    to="/batches"
                    className="ml-3 text-sm text-primary hover:underline"
                >
                    Back to Batches
                </Link>
            </div>
        )
    }

    if (
        batchQuery.isPending ||
        inventoryQuery.isPending ||
        productsQuery.isPending ||
        !batch
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading batch details...
            </div>
        )
    }

    const unit = product?.unitOfMeasure ?? ""

    const quantityDeducted =
        batch.quantityReceived -
        batch.quantityRemaining

    const canRecordWaste =
        batch.quantityRemaining > 0 &&
        inventory?.active &&
        product?.active

    return (
        <div className="min-w-0 space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to={`/batches?inventoryId=${batch.inventoryId}`}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Batches
            </Link>

            {/* Page header */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-3xl font-bold">
                            {batch.batchNumber}
                        </h1>

                        <BatchStatusBadge
                            status={batch.status}
                        />
                    </div>

                    <p className="mt-2 text-muted-foreground">
                        {product?.name ?? "Inventory Batch"}

                        {product
                            ? ` — ${product.sku}`
                            : ""}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to={`/stock-movements?inventoryId=${batch.inventoryId}`}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input px-4 text-sm font-medium hover:bg-accent"
                    >
                        <History className="h-4 w-4" />
                        Stock History
                    </Link>

                    {canRecordWaste && (
                        <Link
                            to={`/waste/new?inventoryId=${batch.inventoryId}&batchId=${batch.id}`}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-red-200 px-4 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                            <Trash2 className="h-4 w-4" />
                            Record Waste
                        </Link>
                    )}

                    <Button
                        variant="outline"
                        disabled={isFetching}
                        onClick={refreshData}
                    >
                        <RefreshCw
                            className={`mr-2 h-4 w-4 ${isFetching
                                ? "animate-spin"
                                : ""
                                }`}
                        />

                        Refresh
                    </Button>
                </div>
            </div>

            {/* Batch quantity summary */}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">
                            Quantity Received
                        </CardTitle>

                        <Package className="h-5 w-5 text-blue-600" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold">
                            {formatQuantity(
                                batch.quantityReceived
                            )}{" "}
                            {unit}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">
                            Quantity Remaining
                        </CardTitle>

                        <PackageCheck className="h-5 w-5 text-emerald-600" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold">
                            {formatQuantity(
                                batch.quantityRemaining
                            )}{" "}
                            {unit}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">
                            Quantity Deducted
                        </CardTitle>

                        <Package className="h-5 w-5 text-amber-600" />
                    </CardHeader>

                    <CardContent>
                        <p className="text-2xl font-bold">
                            {formatQuantity(
                                quantityDeducted
                            )}{" "}
                            {unit}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">
                            Days Until Expiry
                        </CardTitle>

                        <CalendarClock className="h-5 w-5 text-amber-600" />
                    </CardHeader>

                    <CardContent>
                        <p
                            className={`text-2xl font-bold ${batch.daysUntilExpiry !== null &&
                                batch.daysUntilExpiry < 0
                                ? "text-red-600"
                                : ""
                                }`}
                        >
                            {batch.daysUntilExpiry === null
                                ? "No expiry"
                                : batch.daysUntilExpiry < 0
                                    ? `${Math.abs(batch.daysUntilExpiry)} days overdue`
                                    : batch.daysUntilExpiry === 0
                                        ? "Today"
                                        : `${batch.daysUntilExpiry} days`}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Batch information */}

            <Card>
                <CardHeader>
                    <CardTitle>
                        Batch Information
                    </CardTitle>
                </CardHeader>

                <CardContent className="grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-muted-foreground">
                            Batch ID
                        </p>

                        <p className="mt-1 font-medium">
                            #{batch.id}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Inventory ID
                        </p>

                        <p className="mt-1 font-medium">
                            #{batch.inventoryId}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Product
                        </p>

                        <p className="mt-1 font-medium">
                            {product?.name ?? "Unknown"}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Manufactured Date
                        </p>

                        <p className="mt-1 font-medium">
                            {batch.manufacturedDate
                                ? formatDate(batch.manufacturedDate)
                                : "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Expiry Date
                        </p>

                        <p className="mt-1 font-medium">
                            {batch.expiryDate
                                ? formatDate(batch.expiryDate)
                                : "No expiry"}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Received At
                        </p>

                        <p className="mt-1 font-medium">
                            {formatTimestamp(batch.receivedAt)}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Created At
                        </p>

                        <p className="mt-1 font-medium">
                            {formatTimestamp(batch.createdAt)}
                        </p>
                    </div>

                    <div>
                        <p className="text-muted-foreground">
                            Last Updated
                        </p>

                        <p className="mt-1 font-medium">
                            {formatTimestamp(batch.updatedAt)}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Batch movement history */}

            <Card>
                <CardHeader>
                    <CardTitle>
                        Batch Movement History
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                    {movementsQuery.isPending ? (
                        <p role="status">
                            Loading batch movements...
                        </p>
                    ) : movementsQuery.isError ? (
                        <div className="space-y-3">
                            <p
                                className="text-sm text-red-600"
                                role="alert"
                            >
                                {movementsQuery.error instanceof Error
                                    ? movementsQuery.error.message
                                    : "Unable to load batch movements."}
                            </p>

                            <Button
                                onClick={() =>
                                    void movementsQuery.refetch()
                                }
                            >
                                Try Again
                            </Button>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-muted-foreground">
                                {movements.length} recorded movements
                            </p>

                            <BatchMovementTable
                                movements={movements}
                                unitOfMeasure={unit}
                            />
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
