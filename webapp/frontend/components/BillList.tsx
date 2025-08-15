"use client"

import { useState, useEffect } from "react"
import { Search, Receipt, Users, DollarSign, Calendar, FileText, Download, Eye, Plus, CheckCircle, X } from "lucide-react"
import { apiEndpoints, apiRequest } from "../lib/api"

interface Item {
  item_id: string
  name: string
  quantity: number
  price_per_unit: number
  subtotal: number
}

interface Bill {
  bill_id: string
  order_id: string
  customer_id: string
  customer_name: string
  discount_percentage: number
  total_before_discount: number
  discount_amount: number
  total_amount: number
  items: Item[]
  created_at: string
}

interface Order {
  order_id: string
  customer_id: string
  created_at: string
  items: Array<{ item_id: string; quantity: number }>
}

interface Customer {
  customer_id: string
  name: string
  phone: string
  discount_percentage: number
}

interface ItemData {
  item_id: string
  name: string
  price_per_unit: number
}

export default function BillList() {
  const [bills, setBills] = useState<Bill[]>([])
  const [filteredBills, setFilteredBills] = useState<Bill[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [items, setItems] = useState<ItemData[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const filtered = bills.filter(
      (bill) =>
        bill.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.bill_id.includes(searchTerm) ||
        bill.order_id.includes(searchTerm),
    )
    setFilteredBills(filtered)
  }, [bills, searchTerm])

  const fetchData = async () => {
    try {
      const [billsRes, ordersRes, customersRes, itemsRes] = await Promise.all([
        apiRequest(apiEndpoints.bills),
        apiRequest(apiEndpoints.orders),
        apiRequest(apiEndpoints.customers),
        apiRequest(apiEndpoints.items),
      ])

      if (!billsRes.ok) throw new Error(`Failed to fetch bills: ${billsRes.status}`)
      if (!ordersRes.ok) throw new Error(`Failed to fetch orders: ${ordersRes.status}`)
      if (!customersRes.ok) throw new Error(`Failed to fetch customers: ${customersRes.status}`)
      if (!itemsRes.ok) throw new Error(`Failed to fetch items: ${itemsRes.status}`)

      const [billsData, ordersData, customersData, itemsData] = await Promise.all([
        billsRes.json(),
        ordersRes.json(),
        customersRes.json(),
        itemsRes.json(),
      ])

      console.log("Bills data:", billsData)

      // Sort bills by created_at (descending)
      billsData.sort((a: Bill, b: Bill) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )

      setBills(billsData)
      setFilteredBills(billsData)
      setOrders(ordersData)
      setCustomers(customersData)
      setItems(itemsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateBill = async (order_id: string) => {
    setLoading(true)
    try {
      const res = await apiRequest(apiEndpoints.billByOrder(order_id), { method: "POST" })
      if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Failed to generate bill: ${res.status} ${errorText}`)
      }

      setError("")
      setSuccess(`Bill generated successfully for Order #${order_id}!`)
      setTimeout(() => setSuccess(""), 3000)

      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async (bill_id: string) => {
    setLoading(true)
    try {
      console.log(`Downloading PDF for bill_id: ${bill_id}`)
      const response = await apiRequest(`${apiEndpoints.billByOrder(bill_id)}/pdf`)
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to download PDF: ${response.status} ${errorText}`)
      }
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `bill_${bill_id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to download PDF")
    } finally {
      setLoading(false)
    }
  }

  const getOrderDetails = (orderId: string) => {
    return orders.find((order) => order.order_id === orderId)
  }

  const getCustomerDetails = (customerId: string) => {
    return customers.find((customer) => customer.customer_id === customerId)
  }

  const calculateOrderTotal = (order: Order) => {
    if (!order) return 0
    return order.items.reduce((total, item) => {
      const itemData = items.find((i) => i.item_id === item.item_id)
      return total + (itemData ? itemData.price_per_unit * item.quantity : 0)
    }, 0)
  }

  const unbilledOrders = orders.filter((order) => !bills.some((bill) => bill.order_id === order.order_id))

  if (loading && bills.length === 0) {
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
          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
            <Receipt className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Bills</h1>
            <p className="text-gray-600">Generate and manage customer bills</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-purple-600">{bills.length}</p>
          <p className="text-sm text-gray-500">Total Bills</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{bills.reduce((sum, bill) => sum + bill.total_amount, 0).toFixed(2)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Bills Generated</p>
              <p className="text-2xl font-bold text-purple-600">{bills.length}</p>
            </div>
            <Receipt className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Orders</p>
              <p className="text-2xl font-bold text-orange-600">{unbilledOrders.length}</p>
            </div>
            <FileText className="w-8 h-8 text-orange-500" />
          </div>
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
          <CheckCircle className="w-4 h-4" />
          <span>{success}</span>
        </div>
      )}

      {/* Generate Bills Section */}
      {unbilledOrders.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Plus className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-800">Generate Bills</h2>
            <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {unbilledOrders.length} pending
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unbilledOrders.map((order) => {
              const customer = getCustomerDetails(order.customer_id)
              const total = calculateOrderTotal(order)

              return (
                <div
                  key={order.order_id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">Order #{order.order_id}</span>
                    <span className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{customer?.name || "Unknown"}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Receipt className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{order.items.length} items</span>
                    </div>
                    <div className="text-lg font-bold text-green-600">₹{total.toFixed(2)}</div>
                  </div>

                  <button
                    onClick={() => handleGenerateBill(order.order_id)}
                    disabled={loading}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Receipt className="w-4 h-4" />
                        <span>Generate Bill</span>
                      </>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search bills by customer name, bill ID, or order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredBills.length} of {bills.length} bills
          </div>
        </div>
      </div>

      {/* Bills List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredBills.map((bill) => (
          <div key={bill.bill_id} className="card p-6 hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded">
                Bill #{bill.bill_id}
              </span>
              <span className="text-xs text-gray-500">Order #{bill.order_id}</span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="font-medium">{bill.customer_name}</span>
              </div>

              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">{new Date(bill.created_at).toLocaleDateString()}</span>
              </div>

              <div className="text-2xl font-bold text-green-600">
                ₹{bill.total_amount.toFixed(2)}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedBill(bill)}
                className="flex-1 bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center space-x-1"
              >
                <Eye className="w-4 h-4" />
                <span>View</span>
              </button>
              <button
                onClick={() => handleDownloadPDF(bill.bill_id)}
                className="bg-green-50 text-green-600 p-2 rounded-lg hover:bg-green-100 transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredBills.length === 0 && (
        <div className="card p-12 text-center">
          <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No bills found</p>
          {searchTerm && <p className="text-sm text-gray-400 mt-1">Try adjusting your search terms</p>}
        </div>
      )}

      {/* Bill Details Modal */}
      {selectedBill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Bill #{selectedBill.bill_id}</h3>
                  <p className="text-purple-100">Order #{selectedBill.order_id}</p>
                </div>
                <button onClick={() => setSelectedBill(null)} className="text-purple-100 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-6">
                {/* Customer Info */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">Customer</p>
                    <p className="font-semibold text-lg">{selectedBill.customer_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Bill Date</p>
                    <p className="font-medium">{new Date(selectedBill.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Order Details */}
                {(() => {
                  const order = getOrderDetails(selectedBill.order_id)
                  if (!order) return null

                  return (
                    <div>
                      <h4 className="font-semibold mb-3">Order Items</h4>
                      <div className="space-y-2">
                        {selectedBill.items.map((item, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center p-3 border border-gray-200 rounded-lg"
                          >
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-sm text-gray-500">
                                {item.quantity} × ₹{item.price_per_unit.toFixed(2)}
                              </p>
                            </div>
                            <p className="font-semibold">₹{item.subtotal.toFixed(2)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })()}

                {/* Discount and Total */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Total Before Discount</span>
                    <span className="font-medium">₹{selectedBill.total_before_discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Discount ({selectedBill.discount_percentage}%)</span>
                    <span className="font-medium text-red-600">-₹{selectedBill.discount_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xl">
                    <span className="font-semibold">Total Amount</span>
                    <span className="font-bold text-green-600">
                      ₹{selectedBill.total_amount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => handleDownloadPDF(selectedBill.bill_id)}
                    className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex-1 btn-secondary flex items-center justify-center space-x-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Print Bill</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}