"use client"
import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ThumbsUp, ThumbsDown, ExternalLink, ChevronLeft, Star } from "lucide-react"
import { motion } from "framer-motion"
import { useParams, useRouter } from "next/navigation"
import { Separator } from "@/components/ui/separator"
type Product = {
    id: number
    title: string
    price: number
    image: string
    category: string
    description: string
    rating: {
        rate: number
        count: number
    }
}

export default function ProductPage() {
    const { id } = useParams()
    const router = useRouter()
    const [product, setProduct] = useState<Product | null>(null)
    const [prefs, setPrefs] = useState<Record<number, "liked" | "disliked">>({})
    const [loading, setLoading] = useState(true)
    const [err, setErr] = useState<string | null>(null)
    useEffect(() => {
        const saved = localStorage.getItem("prefs")
        if (saved) {
            setPrefs(JSON.parse(saved))
        }
    }, [])

    useEffect(() => {
        if (!id) return

        const history = localStorage.getItem("history")
        const parsed = history ? JSON.parse(history) : []

        const existing = parsed.find((item: any) => item.id === id)
        if (existing) {
            const updated = parsed.map((item: any) =>
                item.id === id ? { ...item, visits: item.visits + 1 } : item
            )
            localStorage.setItem("history", JSON.stringify(updated))
        } else {
            const updated = [...parsed, { id, visits: 1, visitedAt: new Date().toISOString() }]
            localStorage.setItem("history", JSON.stringify(updated))
        }
    }, [id])
    useEffect(() => {
        if (!id) return

        const fetchProduct = async () => {
            try {
                const response = await fetch(`https://fakestoreapi.com/products/${id}`)
                const data = await response.json()
                setProduct(data)
            } catch (err) {
                setErr("Failed to load product.")
            } finally {
                setLoading(false)
            }
        }
        fetchProduct()
    }, [id])
    const handlePreference = (id: number, pref: "liked" | "disliked") => {
        const updated = { ...prefs }
        if (updated[id] === pref) {
            delete updated[id]
        }
        else {
            updated[id] = pref
        }
        setPrefs(updated)
        localStorage.setItem("prefs", JSON.stringify(updated))
    }

    if (loading) {
        return (
            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                <Skeleton className="h-8 w-32" />
                <div className="flex gap-8">
                    <Skeleton className="h-80 w-80 rounded-xl" />
                    <div className="flex flex-col gap-3 flex-1">
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
            </div>
        )
    }

    if (err) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <p className="text-zinc-500 text-sm">{err}</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                    error refresh
                </Button>
            </div>
        )
    }
    if (!product) return null
    return (
        <motion.div
            className="flex flex-col gap-6 max-w-2xl mx-auto px-4 md:px-0 py-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            <button
                onClick={() => router.back()}
                className="flex items-center gap-1 text-lg text-zinc-400 hover:text-zinc-900 transition-colors w-fit"
            >
                <ChevronLeft size={16} />
                Back
            </button>

            <div className="flex flex-col sm:flex-row gap-8">
                <img
                    src={product?.image}
                    alt={product?.title}
                    className="h-80 w-80 object-contain self-start"
                />

                <div className="flex flex-col gap-4 flex-1">
                    <Badge variant="outline" className="w-fit text-xs">
                        {product?.category}
                    </Badge>

                    <h1 className="text-xl font-semibold text-zinc-900">
                        {product?.title}
                    </h1>

                    <p className="text-2xl font-semibold text-zinc-900">
                        ${product?.price}
                    </p>

                    <div className="flex items-center gap-1">
                        <Star size={14} className="fill-zinc-900 text-zinc-900" />
                        <span className="text-sm text-zinc-500">
                            {product?.rating.rate} ({product?.rating.count} reviews)
                        </span>
                    </div>

                    <Separator />

                    <p className="text-sm text-zinc-500 leading-relaxed">
                        {product?.description}
                    </p>

                    <Separator />

                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="lg"
                            onClick={() => window.open(`https://fakestoreapi.com/products/${id}`, "_blank")}
                            className="flex items-center gap-2"
                        >
                            <ExternalLink size={32} />
                            Visit Product
                        </Button>

                        <Button
                            variant="ghost"

                            className={prefs[product.id] === "liked" ? "text-green-500" : "text-zinc-400"}
                            onClick={() => handlePreference(product.id, "liked")}
                        >
                            <ThumbsUp className="size-6" />
                        </Button>

                        <Button
                            variant="ghost"
                            className={prefs[product.id] === "disliked" ? "text-red-500" : "text-zinc-400"}
                            onClick={() => handlePreference(product.id, "disliked")}
                        >
                            <ThumbsDown className="size-6" />
                        </Button>
                    </div>
                </div>
            </div>
        </motion.div>
    )



}