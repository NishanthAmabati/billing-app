"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, Package, DollarSign, Edit, Trash2, PackagePlus } from "lucide-react"
import { apiEndpoints, apiRequest } from "../lib/api"

interface Item {
  item_id: number
  name: string
  price_per_unit: number
}

export default function ItemList() {
  const [items, setItems] = useState<Item[]>([])
  const [filteredItems, setFilteredItems] = useState<Item[]>([])
  const [name, setName] = useState("")
  const [pricePerUnit, setPricePerUnit] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchItems()
  }, [])

  useEffect(() => {
    const filtered = items.filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    setFilteredItems(filtered)
  }, [items, searchTerm])

  const fetchItems = async () => {
    try {
      const res = await apiRequest(apiEndpoints.items)
      if (!res.ok) throw new Error("Failed to fetch items")
      const data = await res.json()
      setItems(data)
      setFilteredItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await apiRequest(apiEndpoints.items, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price_per_unit: Number.parseFloat(pricePerUnit) }),
      })
      if (!res.ok) throw new Error("Failed to create item")

      setName("")
      setPricePerUnit("")
      setError("")
      setSuccess("Item added successfully!")
      setTimeout(() => setSuccess(""), 3000)

      await fetchItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (loading && items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Items</h1>
            <p className="text-gray-600">Manage your organic snacks inventory</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-600">{items.length}</p>
          <p className="text-sm text-gray-500">Total Items</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>{success}</span>
        </div>
      )}

      {/* Add Item Form */}
      <div className="card p-6">
        <div className="flex items-center space-x-2 mb-6">
          <PackagePlus className="w-5 h-5 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-800">Add New Item</h2>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Package className="w-4 h-4 inline mr-1" />
              Item Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field w-full"
              placeholder="Enter item name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="w-4 h-4 inline mr-1" />
              Price per Unit (₹)
            </label>
            <input
              type="number"
              step="0.01"
              value={pricePerUnit}
              onChange={(e) => setPricePerUnit(e.target.value)}
              className="input-field w-full"
              placeholder="0.00"
              required
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full md:w-auto flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add Item</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Search and Filter */}
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search items by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredItems.length} of {items.length} items
          </div>
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div key={item.item_id} className="card p-6 hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">#{item.item_id}</span>
            </div>

            <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{item.name}</h3>

            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl font-bold text-green-600">
                ₹{Number.parseFloat(item.price_per_unit.toString()).toFixed(2)}
              </div>
              <span className="text-sm text-gray-500">per unit</span>
            </div>

            <div className="flex items-center space-x-2">
              <button className="flex-1 bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center space-x-1">
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Items Table for larger screens */}
      <div className="card overflow-hidden hidden lg:block">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Items Directory</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="table-modern w-full">
            <thead>
              <tr>
                <th>Item ID</th>
                <th>Name</th>
                <th>Price per Unit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.item_id}>
                  <td>
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">#{item.item_id}</span>
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
                        <Package className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center space-x-1">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="font-semibold text-green-600">
                        ₹{Number.parseFloat(item.price_per_unit.toString()).toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No items found</p>
              {searchTerm && <p className="text-sm text-gray-400 mt-1">Try adjusting your search terms</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
