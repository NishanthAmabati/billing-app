import { useState, useEffect } from 'react'
import { Search, Plus, ShoppingCart, User, Calendar, Minus, Eye } from 'lucide-react'

function OrderList() {
  const [orders, setOrders] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [items, setItems] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [orderItems, setOrderItems] = useState([{ item_id: '', quantity: 1 }])
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [totalAmount, setTotalAmount] = useState(0)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const filtered = orders.filter(order => {
      const customer = customers.find(c => c.customer_id === order.customer_id)
      const customerName = customer ? customer.name.toLowerCase() : ''
      return customerName.includes(searchTerm.toLowerCase()) || 
             order.order_id.toString().includes(searchTerm)
    })
    setFilteredOrders(filtered)
  }, [orders, customers, searchTerm])

  useEffect(() => {
    calculateTotal()
  }, [orderItems, items, customerId, customers])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [ordersRes, customersRes, itemsRes] = await Promise.all([
        fetch('http://localhost:8002/orders/'),
        fetch('http://localhost:8002/customers/'),
        fetch('http://localhost:8002/items/')
      ])

      const [ordersData, customersData, itemsData] = await Promise.all([
        ordersRes.json(),
        customersRes.json(),
        itemsRes.json()
      ])

      ordersData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setOrders(ordersData)
      setCustomers(customersData)
      setItems(itemsData)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = () => {
    let total = 0
    orderItems.forEach(orderItem => {
      if (orderItem.item_id && orderItem.quantity > 0) {
        const item = items.find(i => i.item_id === parseInt(orderItem.item_id))
        if (item) {
          total += parseFloat(item.price_per_unit) * orderItem.quantity
        }
      }
    })

    // Apply customer discount
    if (customerId) {
      const customer = customers.find(c => c.customer_id === parseInt(customerId))
      if (customer && customer.discount_percentage) {
        total = total * (1 - customer.discount_percentage / 100)
      }
    }

    setTotalAmount(total)
  }

  const handleAddItem = () => {
    setOrderItems([...orderItems, { item_id: '', quantity: 1 }])
  }

  const handleRemoveItem = (index) => {
    if (orderItems.length > 1) {
      setOrderItems(orderItems.filter((_, i) => i !== index))
    }
  }

  const handleItemChange = (index, field, value) => {
    const newItems = [...orderItems]
    newItems[index][field] = field === 'quantity' ? parseInt(value) || 0 : value
    setOrderItems(newItems)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const validItems = orderItems.filter(item => item.item_id && item.quantity > 0)
      if (validItems.length === 0) {
        throw new Error('Please add at least one item with quantity > 0')
      }

      const data = { 
        customer_id: parseInt(customerId), 
        items: validItems.map(item => ({
          item_id: parseInt(item.item_id),
          quantity: item.quantity
        }))
      }

      const res = await fetch('http://localhost:8002/orders/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      
      if (!res.ok) throw new Error('Failed to create order')
      
      setCustomerId('')
      setOrderItems([{ item_id: '', quantity: 1 }])
      setError('')
      setSuccess('Order created successfully!')
      setTimeout(() => setSuccess(''), 3000)
      await fetchData()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.customer_id === customerId)
    return customer ? customer.name : 'Unknown'
  }

  const getCustomerDiscount = (customerId) => {
    const customer = customers.find(c => c.customer_id === parseInt(customerId))
    return customer ? customer.discount_percentage : 0
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Management</h1>
        <p className="text-gray-600">Create and manage customer orders</p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <div className="flex-1">{error}</div>
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
          <div className="flex-1">{success}</div>
        </div>
      )}

      {/* Create Order Form */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Plus className="h-5 w-5 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Create New Order</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="h-4 w-4 inline mr-1" />
              Select Customer
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            >
              <option value="">Choose a customer</option>
              {customers.map(customer => (
                <option key={customer.customer_id} value={customer.customer_id}>
                  {customer.name} ({customer.discount_percentage}% discount)
                </option>
              ))}
            </select>
          </div>

          {/* Order Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              <ShoppingCart className="h-4 w-4 inline mr-1" />
              Order Items
            </label>
            <div className="space-y-3">
              {orderItems.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <select
                      value={item.item_id}
                      onChange={(e) => handleItemChange(index, 'item_id', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select item</option>
                      {items.map(i => (
                        <option key={i.item_id} value={i.item_id}>
                          {i.name} - ₹{parseFloat(i.price_per_unit).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="1"
                      placeholder="Qty"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    disabled={orderItems.length === 1}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            
            <button
              type="button"
              onClick={handleAddItem}
              className="mt-3 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Add Another Item
            </button>
          </div>

          {/* Order Summary */}
          {customerId && orderItems.some(item => item.item_id && item.quantity > 0) && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Order Summary</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Customer Discount:</span>
                  <span>{getCustomerDiscount(customerId)}%</span>
                </div>
                <div className="flex justify-between font-medium text-lg border-t pt-2">
                  <span>Total Amount:</span>
                  <span>₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Order...' : 'Create Order'}
          </button>
        </form>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <h2 className="text-xl font-bold text-gray-900">Order History</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-gray-600">Loading orders...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm ? 'No orders found matching your search.' : 'No orders created yet.'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.order_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-medium">
                          #{order.order_id}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">Order #{order.order_id}</div>
                          <div className="text-sm text-gray-500">{order.items?.length || 0} items</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{getCustomerName(order.customer_id)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {order.items?.length || 0} items
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default OrderList
