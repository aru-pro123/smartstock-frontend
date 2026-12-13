
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatCurrency } from "@/lib/formatters"

import {
    WASTE_REASON_LABELS,
} from "../types/waste.types"

import type { WasteSummary } from "../types/waste.types"

interface WasteBreakdownChartProps {
    summary: WasteSummary
}

export default function WasteBreakdownChart({
    summary,
}: WasteBreakdownChartProps) {
    const data = summary.breakdown
        .map((item) => ({
            reason:
                WASTE_REASON_LABELS[item.wasteReason],
            totalLoss: item.totalLoss,
            records: item.recordCount,
        }))
        .sort((a, b) => b.totalLoss - a.totalLoss)

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Financial Loss by Waste Reason
                </CardTitle>
            </CardHeader>

            <CardContent>
                {data.length === 0 ? (
                    <div className="flex h-[280px] items-center justify-center">
                        <p className="text-sm text-muted-foreground">
                            No waste records available.
                        </p>
                    </div>
                ) : (
                    <div
                        className="w-full"
                        style={{
                            height: Math.max(
                                280,
                                data.length * 45
                            ),
                        }}
                    >
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={data}
                                layout="vertical"
                                margin={{
                                    top: 10,
                                    right: 20,
                                    left: 10,
                                    bottom: 10,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                />

                                <XAxis
                                    type="number"
                                    tickFormatter={(value) =>
                                        `$${value}`
                                    }
                                />

                                <YAxis
                                    type="category"
                                    dataKey="reason"
                                    width={125}
                                    tick={{ fontSize: 12 }}
                                />

                                <Tooltip
                                    formatter={(value) =>
                                        formatCurrency(
                                            Number(value),
                                            summary.currency
                                        )
                                    }
                                />

                                <Bar
                                    dataKey="totalLoss"
                                    name="Financial Loss"
                                    fill="#ef4444"
                                    radius={[0, 4, 4, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
