"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Clock, Trash2, ExternalLink } from "lucide-react"
import { motion } from "framer-motion"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

type HistoryItem = {
    id: string
    visits: number
    visitedAt: string
}

type Product = {
    id: number
    title: string
    image: string
    category: string
    price: number
}

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryItem[]>([])
    const [products, setProducts] = useState<Record<string, Product>>({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const saved = localStorage.getItem("history")
        const parsed: HistoryItem[] = saved ? JSON.parse(saved) : []
        setHistory(parsed)

        const fetchProducts = async () => {
            const results: Record<string, Product> = {}
            await Promise.all(
                parsed.map(async (item) => {
                    const response = await fetch(`https://fakestoreapi.com/products/${item.id}`)
                    const data = await response.json()
                    results[item.id] = data
                })
            )
            setProducts(results)
            setLoading(false)
        }

        if (parsed.length > 0) {
            fetchProducts()
        } else {
            setLoading(false)
        }
    }, [])

    const clearHistory = () => {
        localStorage.removeItem("history")
        setHistory([])
        setProducts({})
    }

    const chartData = Object.values(
        history.reduce((acc, item) => {
            const category = products[item.id]?.category ?? "..."
            if (!acc[category]) {
                acc[category] = { name: category, visits: 0 }
            }
            acc[category].visits += item.visits
            return acc
        }, {} as Record<string, { name: string; visits: number }>)
    )

    if (loading) {
        return (
            <div className="flex flex-col gap-6">
                <div className="h-8 w-48 bg-zinc-100 rounded animate-pulse" />
                <div className="h-64 w-full bg-zinc-100 rounded animate-pulse" />
            </div>
        )
    }

    if (history.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Clock size={32} className="text-zinc-300" />
                <p className="text-zinc-400 text-sm">No browsing history yet.</p>
                <Link href="/">
                    <Button variant="outline">Start Browsing</Button>
                </Link>
            </div>
        )
    }

    return (

        <motion.div
            className="flex flex-col gap-8 px-4 md:px-25 py-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-zinc-900">Browsing History</h1>
                <Button variant="ghost" size="sm" onClick={clearHistory} className="text-zinc-400 hover:text-red-500">
                    <Trash2 className="size-4" />
                    Clear History
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium text-zinc-500">
                        Categories Visited
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={{}} className="h-48 w-full">
                        <BarChart data={chartData}>
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="visits" fill="var(--foreground)" radius={8} maxBarSize={150} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            <Separator />

            <div className="flex flex-col gap-4">
                {history.map((item) => (
                    <Card key={item.id} className="border border-zinc-200 shadow-none">
                        <CardContent className="flex items-center gap-4 p-4">
                            <img
                                src={products[item.id]?.image}
                                alt={products[item.id]?.title}
                                className="h-16 w-16 object-contain shrink-0"
                            />
                            <div className="flex flex-col gap-1 flex-1">
                                <p className="text-sm font-medium text-zinc-900 line-clamp-1">
                                    {products[item.id]?.title}
                                </p>
                                <Badge variant="outline" className="w-fit text-xs">
                                    {products[item.id]?.category}
                                </Badge>
                                <div className="flex items-center gap-1 text-xs text-zinc-400">
                                    <Clock size={10} />
                                    {new Date(item.visitedAt).toLocaleDateString()}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                                <p className="text-xs text-zinc-400">
                                    {item.visits} visit{item.visits > 1 ? "s" : ""}
                                </p>
                                <Link href={`/products/${item.id}`}>
                                    <Button variant="ghost" size="sm" className="text-zinc-400">
                                        <ExternalLink className="size-4" />
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </motion.div>
    )
}