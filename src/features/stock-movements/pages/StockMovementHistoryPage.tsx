
import { useState } from "react"

import {
    Link,
    useSearchParams,
} from "react-router"

import {
    ArrowLeft,
    ArrowLeftRight,
    RefreshCw,
    Search,
    X,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { useInventory } from "@/features/inventory/hooks/useInventory"
import { useProducts } from "@/features/products/hooks/useProducts"

import { useStockMovements } from "../hooks/useStockMovements"

import StockMovementSummaryCards from "../components/StockMovementSummaryCards"
import StockMovementTable from "../components/StockMovementTable"

import type {
    StockMovementType,
} from "../types/stock-movement.types"

const STORE_ID = 1

type MovementFilter = "ALL" | StockMovementType

type DirectionFilter = "ALL" | "IN" | "OUT"

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function StockMovementHistoryPage() {
    const [searchParams] = useSearchParams()

    const [selectedInventoryId, setSelectedInventoryId] =
        useState<number | null>(() => {
            const id = Number(
                searchParams.get("inventoryId")
            )

            return Number.isSafeInteger(id) && id > 0
                ? id
                : null
        })

    const [searchTerm, setSearchTerm] = useState("")

    const [movementFilter, setMovementFilter] =
        useState<MovementFilter>("ALL")

    const [directionFilter, setDirectionFilter] =
        useState<DirectionFilter>("ALL")

    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const inventory = inventoryQuery.data ?? []
    const products = productsQuery.data ?? []

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    const inventoryId =
        inventory.find(
            (item) => item.id === selectedInventoryId
        )?.id ??
        inventory[0]?.id ??
        0

    const selectedInventory = inventory.find(
        (item) => item.id === inventoryId
    )

    const selectedProduct = selectedInventory
        ? productMap.get(selectedInventory.productId)
        : undefined

    const movementsQuery = useStockMovements(
        selectedInventory?.id ?? 0
    )

    const movements = movementsQuery.data ?? []

    const filteredMovements = movements
        .filter((movement) => {
            const search = searchTerm
                .trim()
                .toLowerCase()

            const matchesSearch =
                !search ||
                [
                    String(movement.id),
                    movement.referenceNumber,
                    movement.reason,
                    movement.movementType,
                ].some((value) =>
                    value?.toLowerCase().includes(search)
                )

            const matchesType =
                movementFilter === "ALL" ||
                movement.movementType === movementFilter

            const matchesDirection =
                directionFilter === "ALL" ||
                (
                    directionFilter === "IN" &&
                    movement.quantityChange > 0
                ) ||
                (
                    directionFilter === "OUT" &&
                    movement.quantityChange < 0
                )

            return (
                matchesSearch &&
                matchesType &&
                matchesDirection
            )
        })
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime() ||
                b.id - a.id
        )

    const isFetching =
        inventoryQuery.isFetching ||
        productsQuery.isFetching ||
        movementsQuery.isFetching

    const hasFilters =
        searchTerm.trim() !== "" ||
        movementFilter !== "ALL" ||
        directionFilter !== "ALL"

    function clearFilters() {
        setSearchTerm("")
        setMovementFilter("ALL")
        setDirectionFilter("ALL")
    }

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()

        if (selectedInventory) {
            void movementsQuery.refetch()
        }
    }

    if (
        inventoryQuery.isPending ||
        productsQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading inventory information...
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
        <div className="min-w-0 space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to={
                    selectedInventory
                        ? `/batches?inventoryId=${inventoryId}`
                        : "/batches"
                }
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Batches
            </Link>

            {/* Page header */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        Stock Movement History
                    </h1>

                    <p className="mt-2 text-muted-foreground">
                        View the inventory transaction audit trail.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to={
                            selectedInventory?.active &&
                                selectedProduct?.active
                                ? `/stock-movements/new?inventoryId=${inventoryId}`
                                : "/stock-movements/new"
                        }
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                        <ArrowLeftRight className="h-4 w-4" />
                        Record Movement
                    </Link>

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

            {/* Inventory selection */}

            <Card>
                <CardHeader>
                    <CardTitle>
                        Select Inventory
                    </CardTitle>
                </CardHeader>

                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <label
                            htmlFor="historyStore"
                            className="text-sm font-medium"
                        >
                            Store
                        </label>

                        <input
                            id="historyStore"
                            value={`Store ${STORE_ID}`}
                            disabled
                            className={`${inputClass} bg-muted`}
                        />
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="historyInventory"
                            className="text-sm font-medium"
                        >
                            Product Inventory
                        </label>

                        <select
                            id="historyInventory"
                            value={selectedInventory ? inventoryId : ""}
                            onChange={(event) => {
                                setSelectedInventoryId(
                                    Number(event.target.value)
                                )

                                clearFilters()
                            }}
                            className={inputClass}
                        >
                            {inventory.length === 0 && (
                                <option value="">
                                    No inventory available
                                </option>
                            )}

                            {inventory.map((item) => {
                                const product = productMap.get(
                                    item.productId
                                )

                                return (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {product?.name ??
                                            `Inventory #${item.id}`}

                                        {product
                                            ? ` (${product.sku})`
                                            : ""}

                                        {!item.active
                                            ? " — Inactive"
                                            : ""}
                                    </option>
                                )
                            })}
                        </select>
                    </div>
                </CardContent>
            </Card>

            {!selectedInventory ? (
                <Card>
                    <CardContent className="py-10 text-center text-muted-foreground">
                        No inventory record selected.
                    </CardContent>
                </Card>
            ) : movementsQuery.isPending ? (
                <div className="p-6" role="status">
                    Loading stock movements...
                </div>
            ) : movementsQuery.isError ? (
                <Card>
                    <CardContent className="space-y-4 py-6">
                        <p
                            className="text-red-600"
                            role="alert"
                        >
                            {movementsQuery.error instanceof Error
                                ? movementsQuery.error.message
                                : "Unable to load stock movements."}
                        </p>

                        <Button
                            onClick={() =>
                                void movementsQuery.refetch()
                            }
                        >
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <StockMovementSummaryCards
                        movements={movements}
                        quantityOnHand={
                            selectedInventory.quantityOnHand
                        }
                        unitOfMeasure={
                            selectedProduct?.unitOfMeasure
                        }
                    />

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Movement History
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px_180px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                    <input
                                        type="search"
                                        aria-label="Search stock movements"
                                        placeholder="Search ID, reference or reason..."
                                        value={searchTerm}
                                        onChange={(event) =>
                                            setSearchTerm(
                                                event.target.value
                                            )
                                        }
                                        className={`${inputClass} pl-9`}
                                    />
                                </div>

                                <select
                                    aria-label="Filter movement type"
                                    value={movementFilter}
                                    onChange={(event) =>
                                        setMovementFilter(
                                            event.target.value as MovementFilter
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="ALL">
                                        All movement types
                                    </option>

                                    <option value="RECEIVE">
                                        Received
                                    </option>

                                    <option value="SALE">
                                        Sale
                                    </option>

                                    <option value="RETURN">
                                        Return
                                    </option>

                                    <option value="DAMAGE">
                                        Damage / Waste
                                    </option>

                                    <option value="ADJUSTMENT">
                                        Adjustment
                                    </option>
                                </select>

                                <select
                                    aria-label="Filter movement direction"
                                    value={directionFilter}
                                    onChange={(event) =>
                                        setDirectionFilter(
                                            event.target.value as DirectionFilter
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="ALL">
                                        All directions
                                    </option>

                                    <option value="IN">
                                        Stock In
                                    </option>

                                    <option value="OUT">
                                        Stock Out
                                    </option>
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="text-sm text-muted-foreground">
                                    Showing {filteredMovements.length} of{" "}
                                    {movements.length} movements
                                </p>

                                {hasFilters && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={clearFilters}
                                    >
                                        <X className="mr-1 h-4 w-4" />
                                        Clear filters
                                    </Button>
                                )}
                            </div>

                            <StockMovementTable
                                movements={filteredMovements}
                                unitOfMeasure={
                                    selectedProduct?.unitOfMeasure
                                }
                            />
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    )
}
