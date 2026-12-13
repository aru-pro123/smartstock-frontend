
import { useState } from "react"

import { Link } from "react-router"

import {
    ArrowLeft,
    RefreshCw,
    CalendarClock,
    CalendarX,
    Search,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { useInventory } from "@/features/inventory/hooks/useInventory"
import { useProducts } from "@/features/products/hooks/useProducts"

import { useExpiredBatches } from "../hooks/useExpiredBatches"
import { useExpiringSoonBatches } from "../hooks/useExpiringSoonBatches"

import ExpirySummaryCards from "../components/ExpirySummaryCards"
import ExpiryTable from "../components/ExpiryTable"

const STORE_ID = 1

type ExpiryTab = "EXPIRED" | "EXPIRING_SOON"

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function ExpiryManagementPage() {
    const [days, setDays] = useState(7)

    const [activeTab, setActiveTab] =
        useState<ExpiryTab>("EXPIRED")

    const [searchTerm, setSearchTerm] =
        useState("")

    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const expiredQuery = useExpiredBatches(STORE_ID)

    const expiringQuery = useExpiringSoonBatches(
        STORE_ID,
        days
    )

    const inventory = inventoryQuery.data ?? []
    const products = productsQuery.data ?? []

    const expiredBatches = expiredQuery.data ?? []
    const expiringBatches = expiringQuery.data ?? []

    const inventoryMap = new Map(
        inventory.map((item) => [item.id, item])
    )

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    const currentBatches =
        activeTab === "EXPIRED"
            ? expiredBatches
            : expiringBatches

    const filteredBatches = currentBatches.filter(
        (batch) => {
            const search = searchTerm
                .trim()
                .toLowerCase()

            if (!search) return true

            const item = inventoryMap.get(
                batch.inventoryId
            )

            const product = item
                ? productMap.get(item.productId)
                : undefined

            return [
                batch.batchNumber,
                product?.name,
                product?.sku,
                product?.categoryName,
            ].some((value) =>
                value?.toLowerCase().includes(search)
            )
        }
    )

    const queries = [
        inventoryQuery,
        productsQuery,
        expiredQuery,
        expiringQuery,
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

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()
        void expiredQuery.refetch()
        void expiringQuery.refetch()
    }

    function changeTab(tab: ExpiryTab) {
        setActiveTab(tab)
        setSearchTerm("")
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
                        Expiry Management
                    </h1>

                    <p className="mt-2 text-muted-foreground">
                        Monitor expired and expiring stock
                        across the store.
                    </p>
                </div>

                <Button
                    variant="outline"
                    onClick={refreshData}
                    disabled={isFetching}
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

            {/* Store and expiry window */}

            <Card>
                <CardContent className="grid gap-4 py-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <label
                            htmlFor="expiryStore"
                            className="text-sm font-medium"
                        >
                            Store
                        </label>

                        <input
                            id="expiryStore"
                            value={`Store ${STORE_ID}`}
                            disabled
                            className={`${inputClass} bg-muted`}
                        />
                    </div>

                    <div className="space-y-2">
                        <label
                            htmlFor="expiryWindow"
                            className="text-sm font-medium"
                        >
                            Expiry Window
                        </label>

                        <select
                            id="expiryWindow"
                            value={days}
                            onChange={(event) =>
                                setDays(
                                    Number(
                                        event.target.value
                                    )
                                )
                            }
                            className={inputClass}
                        >
                            <option value={0}>
                                Today
                            </option>

                            <option value={7}>
                                Next 7 days
                            </option>

                            <option value={14}>
                                Next 14 days
                            </option>

                            <option value={30}>
                                Next 30 days
                            </option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="p-6" role="status">
                    Loading expiry information...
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
                                : "Unable to load expiry information."}
                        </p>

                        <Button onClick={refreshData}>
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <ExpirySummaryCards
                        expiredBatches={expiredBatches}
                        expiringBatches={expiringBatches}
                        days={days}
                    />

                    {expiredBatches.length > 0 && (
                        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                            <CalendarX className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                            <div>
                                <p className="text-sm font-medium text-red-900">
                                    Expired stock detected
                                </p>

                                <p className="mt-1 text-sm text-red-700">
                                    {expiredBatches.length} expired
                                    batches require review.
                                    Expired stock must not be sold.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Tabs */}

                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant={
                                activeTab === "EXPIRED"
                                    ? "default"
                                    : "outline"
                            }
                            onClick={() =>
                                changeTab("EXPIRED")
                            }
                        >
                            <CalendarX className="mr-2 h-4 w-4" />

                            Expired

                            <Badge
                                variant="secondary"
                                className="ml-2"
                            >
                                {expiredBatches.length}
                            </Badge>
                        </Button>

                        <Button
                            variant={
                                activeTab === "EXPIRING_SOON"
                                    ? "default"
                                    : "outline"
                            }
                            onClick={() =>
                                changeTab("EXPIRING_SOON")
                            }
                        >
                            <CalendarClock className="mr-2 h-4 w-4" />

                            Expiring Soon

                            <Badge
                                variant="secondary"
                                className="ml-2"
                            >
                                {expiringBatches.length}
                            </Badge>
                        </Button>
                    </div>

                    {/* Expiry table */}

                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {activeTab === "EXPIRED"
                                    ? "Expired Batches"
                                    : days === 0
                                        ? "Batches Expiring Today"
                                        : `Batches Expiring Within ${days} Days`}
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div className="relative max-w-md">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                <input
                                    type="search"
                                    aria-label="Search expiry batches"
                                    placeholder="Search product, SKU or batch..."
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(
                                            event.target.value
                                        )
                                    }
                                    className={`${inputClass} pl-9`}
                                />
                            </div>

                            <p className="text-sm text-muted-foreground">
                                Showing {filteredBatches.length} of{" "}
                                {currentBatches.length} batches
                            </p>

                            <ExpiryTable
                                batches={filteredBatches}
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
