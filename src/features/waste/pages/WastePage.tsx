
import { useState } from "react"

import { Link } from "react-router"

import {
    ArrowLeft,
    Trash2,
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

import {
    useWasteByStore,
    useWasteSummary,
} from "../hooks/useWaste"

import WasteSummaryCards from "../components/WasteSummaryCards"
import WasteBreakdownChart from "../components/WasteBreakdownChart"
import WasteTable from "../components/WasteTable"

import {
    WASTE_REASON_LABELS,
} from "../types/waste.types"

import type { WasteReason } from "../types/waste.types"

const STORE_ID = 1

type ReasonFilter = "ALL" | WasteReason

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function WastePage() {
    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const wasteQuery = useWasteByStore(STORE_ID)
    const summaryQuery = useWasteSummary(STORE_ID)

    const [searchTerm, setSearchTerm] =
        useState("")

    const [reasonFilter, setReasonFilter] =
        useState<ReasonFilter>("ALL")

    const inventory = inventoryQuery.data ?? []
    const products = productsQuery.data ?? []

    const records = wasteQuery.data ?? []
    const summary = summaryQuery.data

    const inventoryMap = new Map(
        inventory.map((item) => [item.id, item])
    )

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    const filteredRecords = records
        .filter((record) => {
            const item = inventoryMap.get(
                record.inventoryId
            )

            const product = item
                ? productMap.get(item.productId)
                : undefined

            const search = searchTerm
                .trim()
                .toLowerCase()

            const matchesSearch =
                !search ||
                [
                    String(record.id),
                    String(record.batchId),
                    product?.name,
                    product?.sku,
                    record.notes,
                    WASTE_REASON_LABELS[
                    record.wasteReason
                    ],
                ].some((value) =>
                    value?.toLowerCase().includes(search)
                )

            const matchesReason =
                reasonFilter === "ALL" ||
                record.wasteReason === reasonFilter

            return matchesSearch && matchesReason
        })
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime() ||
                b.id - a.id
        )

    const queries = [
        inventoryQuery,
        productsQuery,
        wasteQuery,
        summaryQuery,
    ]

    const isLoading = queries.some(
        (query) => query.isPending
    )

    const isFetching = queries.some(
        (query) => query.isFetching
    )

    const failedQuery = queries.find(
        (query) => query.isError
    )

    const hasFilters =
        searchTerm.trim() !== "" ||
        reasonFilter !== "ALL"

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()
        void wasteQuery.refetch()
        void summaryQuery.refetch()
    }

    function clearFilters() {
        setSearchTerm("")
        setReasonFilter("ALL")
    }

    return (
        <div className="min-w-0 space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/batches"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Batches
            </Link>

            {/* Page header */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        Waste Management
                    </h1>

                    <p className="mt-2 text-muted-foreground">
                        Track stock disposal, waste reasons
                        and financial losses.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/waste/new"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                        <Trash2 className="h-4 w-4" />
                        Record Waste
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

            {isLoading ? (
                <div className="p-6" role="status">
                    Loading waste information...
                </div>
            ) : failedQuery ? (
                <Card>
                    <CardContent className="space-y-4 py-6">
                        <p
                            role="alert"
                            className="text-red-600"
                        >
                            {failedQuery.error instanceof Error
                                ? failedQuery.error.message
                                : "Unable to load waste information."}
                        </p>

                        <Button onClick={refreshData}>
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {summary && (
                        <>
                            <WasteSummaryCards
                                summary={summary}
                            />

                            <WasteBreakdownChart
                                summary={summary}
                            />
                        </>
                    )}

                    {/* Waste history */}

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Waste History
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                    <input
                                        type="search"
                                        aria-label="Search waste records"
                                        placeholder="Search product, SKU, batch ID or notes..."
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
                                    aria-label="Filter waste reason"
                                    value={reasonFilter}
                                    onChange={(event) =>
                                        setReasonFilter(
                                            event.target.value as ReasonFilter
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="ALL">
                                        All reasons
                                    </option>

                                    {Object.entries(
                                        WASTE_REASON_LABELS
                                    ).map(([value, label]) => (
                                        <option
                                            key={value}
                                            value={value}
                                        >
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="text-sm text-muted-foreground">
                                    Showing {filteredRecords.length} of{" "}
                                    {records.length} records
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

                            <WasteTable
                                records={filteredRecords}
                                inventory={inventory}
                                products={products}
                            />
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    )
}
