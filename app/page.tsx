"use client"
import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ThumbsUp, ThumbsDown } from "lucide-react"
import { Dancing_Script } from "next/font/google"
import { motion } from "framer-motion"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const dancing = Dancing_Script({ subsets: ["latin"] })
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
export default function Home() {

  const [products, setProducts] = useState<Product[]>([])
  const [prefs, setPrefs] = useState<Record<number, "liked" | "disliked">>({})
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [sort, setSort] = useState("default")

  useEffect(() => {
    const saved = localStorage.getItem("prefs")
    if (saved) {
      setPrefs(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("https://fakestoreapi.com/products")
        const data = await response.json()
        setProducts(data)
      }
      catch (err) {
        setErr("Loading failed.")
      }
      finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])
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
  const categories = ["all", ...Array.from(new Set(products.map((p) => p.category)))]

  const filtered = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase())
    const matchesFilter =
      filter === "all" ? true :
        filter === "liked" ? prefs[product.id] === "liked" :
          filter === "rated" ? product.rating.rate > 3 :
            product.category === filter

    return matchesSearch && matchesFilter
  })
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "liked") {
      const score = (id: number) => {
        if (prefs[id] === "liked") return -1
        if (prefs[id] === "disliked") return 1
        return 0
      }
      return score(a.id) - score(b.id)
    }
    if (sort === "category") return a.category.localeCompare(b.category)
    if (sort === "alphabet") return a.title.localeCompare(b.title)
    if (sort === "price") return a.price - b.price
    return 0
  })
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-30 py-100 rounded-[40px]">
        {Array.from({ length: 12 }).map((x, i) => (
          <Card key={i} className="rounded-[40px]">
            <CardContent className="flex flex-col gap-3 p-4">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }
  if (err) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-zinc-500 text-sm">{err}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Error please refresh
        </Button>
      </div>
    )
  }
  return (

    <div className="flex flex-col gap-8 px-4 md:px-12 py-10">
      <motion.h1 className={`${dancing.className} text-center text-[60px] md:text-[120px] font-semibold`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}>
        Discover Products
      </motion.h1>
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={filter === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(cat)}
              className="capitalize"
            >
              {cat}
            </Button>
          ))}
          <Button
            variant={filter === "liked" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("liked")}
          >
            Liked
          </Button>
          <Button
            variant={filter === "rated" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("rated")}
          >
            3+ Stars
          </Button>

        </div>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default</SelectItem>
            <SelectItem value="liked">Liked First</SelectItem>
            <SelectItem value="category">Category</SelectItem>
            <SelectItem value="alphabet">A - Z</SelectItem>
            <SelectItem value="price">Price:Low-High</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {
          sorted.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: i * 0.1,
              }}
            >
              <Link href={`/products/${product.id}`}>
                <Card
                  key={product.id}
                  className="border-2 border-brown-400 shadow-none transform transition-all duration-300 ease-in-out hover:scale-[1.02] hover:drop-shadow-2xl/50 rounded-[40px]"
                >
                  <CardContent className="flex flex-col gap-3 p-4">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-48 w-full object-contain"
                    />
                    <Badge variant="outline" className="w-fit text-xs">
                      {product.category}
                    </Badge>
                    <p className="text-sm font-medium text-zinc-900 line-clamp-2">
                      {product.title}
                    </p>
                    <p className="text-sm text-zinc-500">${product.price}</p>
                    <div className="flex gap-2 mt-auto pt-3 border-t border-zinc-100">
                      <Button
                        variant="ghost"
                        className={prefs[product.id] === "liked" ? "text-green-500" : "text-zinc-400"}
                        onClick={(e) => {
                          e.preventDefault()
                          handlePreference(product.id, "liked")
                        }}
                      >
                        <ThumbsUp className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        className={prefs[product.id] === "disliked" ? "text-red-500" : "text-zinc-400"}
                        onClick={(e) => {
                          e.preventDefault()
                          handlePreference(product.id, "disliked")
                        }}
                      >
                        <ThumbsDown className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))
        }
      </div>
    </div >
  )

}