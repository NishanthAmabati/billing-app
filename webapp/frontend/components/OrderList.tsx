"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, ShoppingCart, Users, Package, Calendar, Minus, Eye, Edit, Trash2, X } from "lucide-react"
import { apiEndpoints, apiRequest } from "../lib/api"

interface Order {
  order_id: number
  customer_id: number
  created_at: string
  items: Array<{ item_id: number; quantity: number }>
}

interface Customer {
  customer_id: number
  name: string
  phone: string
  discount_percentage: number
}

interface Item {
  item_id: number
  name: string
  price_per_unit: number
}

interface OrderItem {
  item_id: string
  quantity: float
}

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [customerId, setCustomerId] = useState("")
  const [orderItems, setOrderItems] = useState<OrderItem[]>([{ item_id: "", quantity: 0 }])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const filtered = orders.filter((order) => {
      const customerName = getCustomerName(order.customer_id).toLowerCase()
      return customerName.includes(searchTerm.toLowerCase()) || order.order_id.includes(searchTerm)
    })
    setFilteredOrders(filtered)
  }, [orders, searchTerm, customers])

  const fetchData = async () => {
    try {
      const [ordersRes, customersRes, itemsRes] = await Promise.all([
        apiRequest(apiEndpoints.orders),
        apiRequest(apiEndpoints.customers),
        apiRequest(apiEndpoints.items),
      ])

      const [ordersData, customersData, itemsData] = await Promise.all([
        ordersRes.json(),
        customersRes.json(),
        itemsRes.json(),
      ])

      ordersData.sort((a: Order, b: Order) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      setOrders(ordersData)
      setFilteredOrders(ordersData)
      setCustomers(customersData)
      setItems(itemsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleAddItem = () => {
    setOrderItems([...orderItems, { item_id: "", quantity: 0 }])
  }

  const handleRemoveItem = (index: number) => {
    if (orderItems.length > 1) {
      setOrderItems(orderItems.filter((_, i) => i !== index))
    }
  }

  const handleItemChange = (index: number, field: keyof OrderItem, value: string) => {
    const newItems = [...orderItems]
    if (field === "quantity") {
      newItems[index][field] = Number.parseFloat(value) || 0
    } else {
      newItems[index][field] = value
    }
    setOrderItems(newItems)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const validItems = orderItems.filter((item) => item.item_id && item.quantity > 0)
      if (validItems.length === 0) {
        throw new Error("Please add at least one item with quantity > 0")
      }

      const data = {
        customer_id: customerId,
        items: validItems.map((item) => ({
          item_id: item.item_id,
          quantity: item.quantity,
        })),
      }
      const res = await apiRequest(apiEndpoints.orders, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("Failed to create order")

      setCustomerId("")
      setOrderItems([{ item_id: "", quantity: 0 }])
      setError("")
      setSuccess("Order created successfully!")
      setTimeout(() => setSuccess(""), 3000)

      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const getCustomerName = (customerId: string) => {
    const customer = customers.find((c) => c.customer_id === customerId)
    return customer ? customer.name : "Unknown"
  }

  const getItemName = (itemId: string) => {
    const item = items.find((i) => i.item_id === itemId)
    return item ? item.name : "Unknown"
  }

  const calculateOrderTotal = (order: Order) => {
    return order.items.reduce((total, item) => {
      const itemData = items.find((i) => i.item_id === item.item_id)
      return total + (itemData ? itemData.price_per_unit * item.quantity : 0)
    }, 0)
  }

  if (loading && orders.length === 0) {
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
          <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Orders</h1>
            <p className="text-gray-600">Manage customer orders</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-yellow-600">{orders.length}</p>
          <p className="text-sm text-gray-500">Total Orders</p>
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

      {/* Create Order Form */}
      <div className="card p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Plus className="w-5 h-5 text-yellow-600" />
          <h2 className="text-xl font-semibold text-gray-800">Create New Order</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-1" />
              Select Customer
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="input-field w-full"
              required
            >
              <option value="">Choose a customer...</option>
              {customers.map((customer) => (
                <option key={customer.customer_id} value={customer.customer_id}>
                  {customer.name} - {customer.phone}
                </option>
              ))}
            </select>
          </div>

          {/* Items Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              <Package className="w-4 h-4 inline mr-1" />
              Order Items
            </label>
            <div className="space-y-3">
              {orderItems.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <select
                      value={item.item_id}
                      onChange={(e) => handleItemChange(index, "item_id", e.target.value)}
                      className="input-field w-full"
                    >
                      <option value="">Select item...</option>
                      {items.map((i) => (
                        <option key={i.item_id} value={i.item_id}>
                          {i.name} - ₹{i.price_per_unit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                      className="input-field w-full text-center"
                      min="0"
                      placeholder="Qty"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    disabled={orderItems.length === 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button type="button" onClick={handleAddItem} className="mt-3 btn-secondary flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Another Item</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>Create Order</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Search */}
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search orders by customer name or order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredOrders.length} of {orders.length} orders
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map((order) => (
          <div key={order.order_id} className="card p-6 hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                Order #{order.order_id}
              </span>
              <div className="flex items-center space-x-1 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="font-medium">{getCustomerName(order.customer_id)}</span>
              </div>

              <div className="flex items-center space-x-2">
                <Package className="w-4 h-4 text-gray-400" />
                <span>{order.items.length} item(s)</span>
              </div>

              <div className="text-lg font-bold text-green-600">₹{calculateOrderTotal(order).toFixed(2)}</div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedOrder(order)}
                className="flex-1 bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center space-x-1"
              >
                <Eye className="w-4 h-4" />
                <span>View</span>
              </button>
              <button className="bg-yellow-50 text-yellow-600 p-2 rounded-lg hover:bg-yellow-100 transition-colors">
                <Edit className="w-4 h-4" />
              </button>
              <button className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="card p-12 text-center">
          <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No orders found</p>
          {searchTerm && <p className="text-sm text-gray-400 mt-1">Try adjusting your search terms</p>}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Order #{selectedOrder.order_id}</h3>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="font-medium">{getCustomerName(selectedOrder.customer_id)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">Items</p>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, index) => {
                      const itemData = items.find((i) => i.item_id === item.item_id)
                      return (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{getItemName(item.item_id)}</p>
                            <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                          </div>
                          <p className="font-semibold">
                            ₹{itemData ? (itemData.price_per_unit * item.quantity).toFixed(2) : "0.00"}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <p className="text-lg font-semibold">Total</p>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{calculateOrderTotal(selectedOrder).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
