
import { useState } from "react"
import type { FormEvent } from "react"

import { Button } from "@/components/ui/button"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatQuantity } from "@/lib/formatters"

import { useInventoryReservation } from "../hooks/useInventoryReservation"

import type {
    Inventory,
    ReservationType,
} from "../types/inventory.types"

interface InventoryReservationFormProps {
    inventory: Inventory
    unitOfMeasure?: string
}

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function InventoryReservationForm({
    inventory,
    unitOfMeasure,
}: InventoryReservationFormProps) {
    const reservation = useInventoryReservation()

    const [type, setType] =
        useState<ReservationType>("RESERVE")

    const [quantity, setQuantity] = useState("")

    const [validationError, setValidationError] =
        useState<string | null>(null)

    const maxQuantity =
        type === "RESERVE"
            ? inventory.quantityAvailable
            : inventory.quantityReserved

    const operationDisabled =
        reservation.isPending ||
        maxQuantity <= 0 ||
        (type === "RESERVE" && !inventory.active)

    function clearMessages() {
        setValidationError(null)
        reservation.reset()
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        clearMessages()

        const numericQuantity = Number(quantity)

        const validQuantity = /^\d{1,9}(\.\d{1,3})?$/

        if (
            !validQuantity.test(quantity) ||
            !Number.isFinite(numericQuantity) ||
            numericQuantity <= 0
        ) {
            setValidationError(
                "Enter a positive quantity with up to 9 integer digits and 3 decimal places."
            )
            return
        }

        if (type === "RESERVE" && !inventory.active) {
            setValidationError(
                "Cannot reserve stock from inactive inventory."
            )
            return
        }

        if (numericQuantity > maxQuantity) {
            setValidationError(
                type === "RESERVE"
                    ? "Quantity exceeds available stock."
                    : "Quantity exceeds reserved stock."
            )
            return
        }

        try {
            await reservation.mutateAsync({
                id: inventory.id,
                request: {
                    quantity: numericQuantity,
                    type,
                },
            })

            setQuantity("")
        } catch {
            // Display mutation error below.
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Stock Reservation</CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border bg-muted/30 p-4">
                        <p className="text-sm text-muted-foreground">
                            Available Stock
                        </p>

                        <p className="mt-1 text-xl font-semibold">
                            {formatQuantity(
                                inventory.quantityAvailable
                            )}{" "}
                            <span className="text-sm font-normal">
                                {unitOfMeasure}
                            </span>
                        </p>
                    </div>

                    <div className="rounded-lg border bg-muted/30 p-4">
                        <p className="text-sm text-muted-foreground">
                            Reserved Stock
                        </p>

                        <p className="mt-1 text-xl font-semibold">
                            {formatQuantity(
                                inventory.quantityReserved
                            )}{" "}
                            <span className="text-sm font-normal">
                                {unitOfMeasure}
                            </span>
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label
                                htmlFor="reservationType"
                                className="text-sm font-medium"
                            >
                                Operation
                            </label>

                            <select
                                id="reservationType"
                                value={type}
                                disabled={reservation.isPending}
                                onChange={(event) => {
                                    setType(
                                        event.target.value as ReservationType
                                    )
                                    setQuantity("")
                                    clearMessages()
                                }}
                                className={inputClass}
                            >
                                <option value="RESERVE">
                                    Reserve Stock
                                </option>

                                <option value="RELEASE">
                                    Release Reserved Stock
                                </option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="reservationQuantity"
                                className="text-sm font-medium"
                            >
                                Quantity *
                            </label>

                            <input
                                id="reservationQuantity"
                                type="number"
                                min="0.001"
                                max={Math.min(
                                    maxQuantity,
                                    999999999.999
                                )}
                                step="0.001"
                                required
                                value={quantity}
                                disabled={operationDisabled}
                                placeholder="Enter quantity"
                                onChange={(event) => {
                                    setQuantity(event.target.value)
                                    clearMessages()
                                }}
                                className={inputClass}
                            />

                            <p className="text-xs text-muted-foreground">
                                Maximum:{" "}
                                {formatQuantity(
                                    Math.min(
                                        maxQuantity,
                                        999999999.999
                                    )
                                )}{" "}
                                {unitOfMeasure}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                        {type === "RESERVE"
                            ? "Reserving stock reduces the available quantity without changing physical stock."
                            : "Releasing reserved stock removes the reservation without changing physical stock."}
                    </div>

                    {!inventory.active &&
                        type === "RESERVE" && (
                            <p className="text-sm text-amber-700">
                                Activate this inventory before
                                reserving stock.
                            </p>
                        )}

                    {maxQuantity <= 0 && (
                        <p className="text-sm text-amber-700">
                            {type === "RESERVE"
                                ? "No available stock to reserve."
                                : "No reserved stock to release."}
                        </p>
                    )}

                    {(validationError ||
                        reservation.isError) && (
                            <p
                                role="alert"
                                className="rounded-md bg-red-50 p-3 text-sm text-red-700"
                            >
                                {validationError ||
                                    (reservation.error instanceof Error
                                        ? reservation.error.message
                                        : "Reservation operation failed.")}
                            </p>
                        )}

                    {reservation.isSuccess && (
                        <p
                            role="status"
                            className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700"
                        >
                            {type === "RESERVE"
                                ? "Stock reserved successfully."
                                : "Reserved stock released successfully."}
                        </p>
                    )}

                    <div className="flex justify-end border-t pt-4">
                        <Button
                            type="submit"
                            disabled={
                                operationDisabled ||
                                !quantity.trim()
                            }
                        >
                            {reservation.isPending
                                ? "Processing..."
                                : type === "RESERVE"
                                    ? "Reserve Stock"
                                    : "Release Stock"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
