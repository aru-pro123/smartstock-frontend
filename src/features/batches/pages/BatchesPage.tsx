
import { useState } from "react"
import { Link, useSearchParams } from "react-router"

import {
    CalendarClock,
    RefreshCw,
    Search,
    X,
    PackagePlus,
    ArrowLeftRight,
    Trash2,
    History
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatQuantity } from "@/lib/formatters"

import { useInventory } from "@/features/inventory/hooks/useInventory"
import { useProducts } from "@/features/products/hooks/useProducts"

import { useBatches } from "../hooks/useBatches"

import BatchSummaryCards from "../components/BatchSummaryCards"
import BatchTable from "../components/BatchTable"

import type { BatchStatus } from "../types/batch.types"

const STORE_ID = 1

type StatusFilter = "ALL" | BatchStatus

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function BatchesPage() {
    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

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

    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("ALL")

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

    const batchesQuery = useBatches(
        selectedInventory ? inventoryId : 0
    )

    const batches = batchesQuery.data ?? []

    const filteredBatches = batches
        .filter((batch) => {
            const search = searchTerm
                .trim()
                .toLowerCase()

            const matchesSearch =
                search === "" ||
                batch.batchNumber
                    .toLowerCase()
                    .includes(search)

            const matchesStatus =
                statusFilter === "ALL" ||
                batch.status === statusFilter

            return matchesSearch && matchesStatus
        })
        .sort((a, b) => {
            if (
                a.expiryDate === null &&
                b.expiryDate === null
            ) {
                return a.batchNumber.localeCompare(
                    b.batchNumber
                )
            }

            if (a.expiryDate === null) return 1
            if (b.expiryDate === null) return -1

            return a.expiryDate.localeCompare(
                b.expiryDate
            )
        })

    const isFetching =
        inventoryQuery.isFetching ||
        productsQuery.isFetching ||
        batchesQuery.isFetching

    const hasFilters =
        searchTerm.trim() !== "" ||
        statusFilter !== "ALL"

    function clearFilters() {
        setSearchTerm("")
        setStatusFilter("ALL")
    }

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()

        if (selectedInventory) {
            void batchesQuery.refetch()
        }
    }

    if (
        inventoryQuery.isPending ||
        productsQuery.isPending
    ) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading inventory batches...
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
            {/* Page header */}


            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            Batches & Expiry
                        </h1>

                        <p className="mt-2 text-muted-foreground">
                            Track inventory batches and product expiry dates.
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        disabled={isFetching}
                        onClick={refreshData}
                    >
                        <RefreshCw
                            className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""
                                }`}
                        />

                        Refresh
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/batches/expiry"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                    >
                        <CalendarClock className="h-4 w-4" />
                        Expiry Management
                    </Link>

                    <Link
                        to="/waste"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                    >
                        <Trash2 className="h-4 w-4" />
                        Waste Management
                    </Link>

                    <Link
                        to={
                            selectedInventory
                                ? `/stock-movements?inventoryId=${inventoryId}`
                                : "/stock-movements"
                        }
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                    >
                        <History className="h-4 w-4" />
                        Movement History
                    </Link>

                    <Link
                        to={
                            selectedInventory?.active &&
                                selectedProduct?.active
                                ? `/stock-movements/new?inventoryId=${inventoryId}`
                                : "/stock-movements/new"
                        }
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                    >
                        <ArrowLeftRight className="h-4 w-4" />
                        Stock Movement
                    </Link>

                    <Link
                        to={
                            selectedInventory?.active &&
                                selectedProduct?.active
                                ? `/batches/receive?inventoryId=${inventoryId}`
                                : "/batches/receive"
                        }
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <PackagePlus className="h-4 w-4" />
                        Receive Stock
                    </Link>
                </div>
            </div>


            {/* Inventory selection */}

            <Card>
                <CardHeader>
                    <CardTitle>
                        Select Inventory
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label
                                htmlFor="batchStore"
                                className="text-sm font-medium"
                            >
                                Store
                            </label>

                            <input
                                id="batchStore"
                                value={`Store ${STORE_ID}`}
                                disabled
                                className={`${inputClass} bg-muted`}
                            />
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="batchInventory"
                                className="text-sm font-medium"
                            >
                                Product Inventory
                            </label>

                            <select
                                id="batchInventory"
                                value={
                                    selectedInventory
                                        ? inventoryId
                                        : ""
                                }
                                onChange={(event) => {
                                    setSelectedInventoryId(
                                        Number(
                                            event.target.value
                                        )
                                    )

                                    clearFilters()
                                }}
                                className={inputClass}
                            >
                                <option value="" disabled>
                                    Select inventory
                                </option>

                                {inventory.map((item) => {
                                    const product =
                                        productMap.get(
                                            item.productId
                                        )

                                    return (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {product?.name ??
                                                `Product #${item.productId}`}
                                            {product?.sku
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
                    </div>

                    {selectedInventory && (
                        <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-3">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    On Hand
                                </p>

                                <p className="mt-1 text-xl font-semibold">
                                    {formatQuantity(
                                        selectedInventory.quantityOnHand
                                    )}{" "}
                                    <span className="text-sm font-normal">
                                        {selectedProduct?.unitOfMeasure}
                                    </span>
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Reserved
                                </p>

                                <p className="mt-1 text-xl font-semibold">
                                    {formatQuantity(
                                        selectedInventory.quantityReserved
                                    )}{" "}
                                    <span className="text-sm font-normal">
                                        {selectedProduct?.unitOfMeasure}
                                    </span>
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Available
                                </p>

                                <p className="mt-1 text-xl font-semibold">
                                    {formatQuantity(
                                        selectedInventory.quantityAvailable
                                    )}{" "}
                                    <span className="text-sm font-normal">
                                        {selectedProduct?.unitOfMeasure}
                                    </span>
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {!selectedInventory ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">
                            Select or register an inventory record
                            to view its batches.
                        </p>
                    </CardContent>
                </Card>
            ) : batchesQuery.isPending ? (
                <div className="p-6" role="status">
                    Loading batches...
                </div>
            ) : batchesQuery.isError ? (
                <Card>
                    <CardContent className="space-y-4 py-6">
                        <p
                            role="alert"
                            className="text-red-600"
                        >
                            {batchesQuery.error instanceof Error
                                ? batchesQuery.error.message
                                : "Unable to load batches."}
                        </p>

                        <Button
                            onClick={() =>
                                void batchesQuery.refetch()
                            }
                        >
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Batch summary */}

                    <BatchSummaryCards
                        batches={batches}
                    />

                    {/* Batch table */}

                    <Card>
                        <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <CardTitle className="flex items-center gap-2">
                                    <CalendarClock className="h-5 w-5" />
                                    Inventory Batches
                                </CardTitle>

                                <Badge variant="secondary">
                                    {batches.length} batches
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                    <input
                                        type="search"
                                        aria-label="Search batches"
                                        placeholder="Search batch number..."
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
                                    aria-label="Filter batch status"
                                    value={statusFilter}
                                    onChange={(event) =>
                                        setStatusFilter(
                                            event.target.value as StatusFilter
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="ALL">
                                        All statuses
                                    </option>

                                    <option value="AVAILABLE">
                                        Available
                                    </option>

                                    <option value="EXPIRING_SOON">
                                        Expiring Soon
                                    </option>

                                    <option value="EXPIRED">
                                        Expired
                                    </option>

                                    <option value="DEPLETED">
                                        Depleted
                                    </option>

                                    <option value="NO_EXPIRY">
                                        No Expiry
                                    </option>
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <p
                                    className="text-sm text-muted-foreground"
                                    role="status"
                                >
                                    Showing {filteredBatches.length} of{" "}
                                    {batches.length} batches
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

                            <BatchTable
                                batches={filteredBatches}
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
