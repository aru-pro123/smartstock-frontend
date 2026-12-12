
import { useState } from "react"

import {
    Boxes,
    RefreshCw,
    Search,
    X,
    Plus,
    Pencil,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link } from "react-router"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { formatQuantity } from "@/lib/formatters"

import { useProducts } from "@/features/products/hooks/useProducts"

import { useInventory } from "../hooks/useInventory"

import InventorySummaryCards from "../components/InventorySummaryCards"
import InventoryStatusBadge from "../components/InventoryStatusBadge"

const STORE_ID = 1

type StatusFilter =
    | "all"
    | "active"
    | "inactive"
    | "low-stock"
    | "out-of-stock"
    | "in-stock"

export default function InventoryPage() {
    const inventoryQuery = useInventory(STORE_ID)
    const productsQuery = useProducts()

    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("all")

    const inventory = inventoryQuery.data ?? []
    const products = productsQuery.data ?? []

    const productMap = new Map(
        products.map((product) => [product.id, product])
    )

    const filteredInventory = inventory.filter((item) => {
        const product = productMap.get(item.productId)
        const search = searchTerm.trim().toLowerCase()

        const matchesSearch =
            search === "" ||
            [
                product?.name,
                product?.sku,
                product?.barcode,
                product?.brand,
                String(item.productId),
            ].some((value) =>
                (value ?? "").toLowerCase().includes(search)
            )

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && item.active) ||
            (statusFilter === "inactive" && !item.active) ||
            (statusFilter === "low-stock" &&
                item.active &&
                item.lowStock) ||
            (statusFilter === "out-of-stock" &&
                item.active &&
                item.quantityAvailable <= 0) ||
            (statusFilter === "in-stock" &&
                item.active &&
                !item.lowStock &&
                item.quantityAvailable > 0)

        return matchesSearch && matchesStatus
    })

    const isFetching =
        inventoryQuery.isFetching || productsQuery.isFetching

    const hasActiveFilters =
        searchTerm.trim() !== "" || statusFilter !== "all"

    function clearFilters() {
        setSearchTerm("")
        setStatusFilter("all")
    }

    function refreshData() {
        void inventoryQuery.refetch()
        void productsQuery.refetch()
    }

    if (inventoryQuery.isPending || productsQuery.isPending) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading inventory...
            </div>
        )
    }

    if (inventoryQuery.isError || productsQuery.isError) {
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


            <div className="flex flex-wrap items-center gap-3">
                <Link
                    to="/inventory/new"
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                    <Plus className="h-4 w-4" />
                    Add Inventory
                </Link>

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


            {/* Summary cards */}

            <InventorySummaryCards inventory={inventory} />

            {/* Inventory table */}

            <Card>
                <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <CardTitle className="flex items-center gap-2">
                            <Boxes className="h-5 w-5" />
                            Store Inventory
                        </CardTitle>

                        <Badge variant="secondary">
                            {inventory.length} records
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-5">
                    {/* Search and filters */}

                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                type="search"
                                aria-label="Search inventory"
                                placeholder="Search product, SKU, barcode..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>

                        <select
                            aria-label="Filter inventory status"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as StatusFilter
                                )
                            }
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="all">
                                All statuses
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="inactive">
                                Inactive
                            </option>

                            <option value="in-stock">
                                In Stock
                            </option>

                            <option value="low-stock">
                                Low Stock
                            </option>

                            <option value="out-of-stock">
                                Out of Stock
                            </option>
                        </select>
                    </div>

                    {/* Results count */}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p
                            className="text-sm text-muted-foreground"
                            role="status"
                        >
                            Showing {filteredInventory.length} of{" "}
                            {inventory.length} inventory records
                        </p>

                        {hasActiveFilters && (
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

                    {/* Empty state */}

                    {filteredInventory.length === 0 ? (
                        <div className="py-12 text-center">
                            <Boxes className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                            <p className="font-medium">
                                {inventory.length === 0
                                    ? "No inventory records"
                                    : "No matching inventory"}
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {inventory.length === 0
                                    ? "No products have been registered in this store."
                                    : "Try adjusting your search or filters."}
                            </p>

                            {hasActiveFilters && (
                                <Button
                                    variant="outline"
                                    className="mt-4"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="w-full overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead>Unit</TableHead>
                                        <TableHead className="text-right">
                                            On Hand
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Reserved
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Available
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Reorder Level
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Reorder Qty
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {filteredInventory.map((item) => {
                                        const product = productMap.get(
                                            item.productId
                                        )

                                        return (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {product?.name ??
                                                            `Product #${item.productId}`}
                                                    </div>

                                                    <div className="text-xs text-muted-foreground">
                                                        {product?.categoryName ??
                                                            "Unknown category"}
                                                    </div>
                                                </TableCell>

                                                <TableCell className="font-mono text-xs">
                                                    {product?.sku ?? "—"}
                                                </TableCell>

                                                <TableCell>
                                                    {product?.unitOfMeasure ??
                                                        "—"}
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    {formatQuantity(
                                                        item.quantityOnHand
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    {formatQuantity(
                                                        item.quantityReserved
                                                    )}
                                                </TableCell>

                                                <TableCell
                                                    className={`text-right font-semibold ${item.active &&
                                                        item.lowStock
                                                        ? "text-amber-600"
                                                        : ""
                                                        }`}
                                                >
                                                    {formatQuantity(
                                                        item.quantityAvailable
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    {formatQuantity(
                                                        item.reorderLevel
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    {formatQuantity(
                                                        item.reorderQuantity
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <InventoryStatusBadge
                                                        inventory={item}
                                                    />
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    <Link
                                                        to={`/inventory/${item.id}/edit`}
                                                        aria-label={`Edit inventory for ${product?.name ?? item.productId
                                                            }`}
                                                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                        Edit
                                                    </Link>
                                                </TableCell>

                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
