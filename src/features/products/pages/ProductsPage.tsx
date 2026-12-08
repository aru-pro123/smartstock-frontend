
import { useMemo, useState } from "react"
import { Package, RefreshCw, Search, X, Plus, Pencil } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

import { formatCurrency } from "@/lib/formatters"
import { useProducts } from "../hooks/useProducts"

type StatusFilter = "all" | "active" | "inactive"

export default function ProductsPage() {
    const {
        data: products = [],
        isPending,
        isError,
        error,
        refetch,
        isFetching,
    } = useProducts()

    const [searchTerm, setSearchTerm] = useState("")
    const [categoryFilter, setCategoryFilter] = useState("all")
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("all")

    // Build category options from actual backend data.
    const categories = useMemo(() => {
        return [...new Set(products.map((p) => p.categoryName))]
            .sort((a, b) => a.localeCompare(b))
    }, [products])

    // Filter products without making additional API calls.
    const filteredProducts = useMemo(() => {
        const search = searchTerm.trim().toLowerCase()

        return products.filter((product) => {
            const matchesSearch =
                search === "" ||
                [
                    product.name,
                    product.sku,
                    product.barcode,
                    product.brand,
                ].some((value) =>
                    (value ?? "").toLowerCase().includes(search)
                )

            const matchesCategory =
                categoryFilter === "all" ||
                product.categoryName === categoryFilter

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && product.active) ||
                (statusFilter === "inactive" && !product.active)

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus
            )
        })
    }, [products, searchTerm, categoryFilter, statusFilter])

    const hasActiveFilters =
        searchTerm.trim() !== "" ||
        categoryFilter !== "all" ||
        statusFilter !== "all"

    function clearFilters() {
        setSearchTerm("")
        setCategoryFilter("all")
        setStatusFilter("all")
    }

    if (isPending) {
        return (
            <div className="p-6 md:p-8" role="status">
                Loading products...
            </div>
        )
    }

    if (isError) {
        return (
            <div className="space-y-4 p-6 md:p-8">
                <h1 className="text-2xl font-bold text-slate-900">
                    Unable to load products
                </h1>

                <p className="text-red-600" role="alert">
                    {error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."}
                </p>

                <Button onClick={() => void refetch()}>
                    Try Again
                </Button>
            </div>
        )
    }

    return (
        <div className="min-w-0 space-y-6 p-4 sm:p-6 md:p-8">
            {/* Page header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        Products
                    </h1>

                    <p className="mt-2 text-slate-600">
                        Manage your product catalog
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">

                    <Link
                        to="/products/new"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Add Product
                    </Link>
                    <Button
                        variant="outline"
                        disabled={isFetching}
                        onClick={() => void refetch()}
                    >
                        <RefreshCw
                            className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""
                                }`}
                        />
                        Refresh
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Product Catalog
                        </CardTitle>

                        <Badge variant="secondary">
                            {products.length} products
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-5">
                    {/* Search and filter controls */}
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_160px]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                            <input
                                type="search"
                                aria-label="Search products"
                                placeholder="Search name, SKU, barcode, brand..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>

                        <select
                            aria-label="Filter by category"
                            value={categoryFilter}
                            onChange={(event) =>
                                setCategoryFilter(event.target.value)
                            }
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="all">All categories</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by status"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as StatusFilter
                                )
                            }
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    {/* Results summary */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p
                            className="text-sm text-muted-foreground"
                            role="status"
                        >
                            Showing {filteredProducts.length} of{" "}
                            {products.length} products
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

                    {/* Product table */}
                    {filteredProducts.length === 0 ? (
                        <div className="py-12 text-center">
                            <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                            <p className="font-medium">
                                {products.length === 0
                                    ? "No products available"
                                    : "No matching products"}
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {products.length === 0
                                    ? "Your product catalog is currently empty."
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
                                        <TableHead>Category</TableHead>
                                        <TableHead>Unit</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {filteredProducts.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell>
                                                <div className="font-medium">
                                                    {product.name}
                                                </div>

                                                <div className="text-xs text-muted-foreground">
                                                    {product.brand || "No brand"}
                                                </div>
                                            </TableCell>

                                            <TableCell className="font-mono text-xs">
                                                {product.sku}
                                            </TableCell>

                                            <TableCell>
                                                {product.categoryName}
                                            </TableCell>

                                            <TableCell>
                                                {product.unitOfMeasure}
                                            </TableCell>

                                            <TableCell className="font-medium">
                                                {formatCurrency(product.sellingPrice)}
                                            </TableCell>

                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        product.active
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                    className={
                                                        product.active
                                                            ? "bg-emerald-100 text-emerald-800"
                                                            : ""
                                                    }
                                                >
                                                    {product.active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </Badge>
                                            </TableCell>

                                            <TableCell className="text-right">
                                                <Link
                                                    to={`/products/${product.id}/edit`}
                                                    aria-label={`Edit ${product.name}`}
                                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                    Edit
                                                </Link>
                                            </TableCell>

                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
