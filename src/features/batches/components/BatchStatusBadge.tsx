
import { Badge } from "@/components/ui/badge"

import type { BatchStatus } from "../types/batch.types"

interface BatchStatusBadgeProps {
    status: BatchStatus
}

const statusConfig: Record<
    BatchStatus,
    { label: string; className: string }
> = {
    AVAILABLE: {
        label: "Available",
        className: "bg-emerald-100 text-emerald-800",
    },
    EXPIRING_SOON: {
        label: "Expiring Soon",
        className: "bg-amber-100 text-amber-800",
    },
    EXPIRED: {
        label: "Expired",
        className: "bg-red-100 text-red-800",
    },
    DEPLETED: {
        label: "Depleted",
        className: "bg-slate-100 text-slate-600",
    },
    NO_EXPIRY: {
        label: "No Expiry",
        className: "bg-blue-100 text-blue-800",
    },
}

export default function BatchStatusBadge({
    status,
}: BatchStatusBadgeProps) {
    const config = statusConfig[status]

    return (
        <Badge className={config.className}>
            {config.label}
        </Badge>
    )
}
