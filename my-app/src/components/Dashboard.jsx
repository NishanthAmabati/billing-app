import { useState, useEffect } from 'react'
import { TrendingUp, Users, Package, ShoppingCart, Receipt, DollarSign, Calendar, Star } from 'lucide-react'

function StatCard({ title, value, icon: Icon, trend, color = "indigo" }) {
  const colorClasses = {
    indigo: "from-indigo-500 to-purple-600",
    green: "from-green-500 to-emerald-600", 
    blue: "from-blue-500 to-cyan-600",
    orange: "from-orange-500 to-red-600",
    pink: "from-pink-500 to-rose-600"
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <div className="flex items-center mt-2">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-500 text-sm font-medium">{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-gradient-to-r ${colorClasses[color]}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  )
}

function QuickActionCard({ title, description, icon: Icon, onClick, color = "indigo" }) {
  const colorClasses = {
    indigo: "hover:from-indigo-500 hover:to-purple-600",
    green: "hover:from-green-500 hover:to-emerald-600",
    blue: "hover:from-blue-500 hover:to-cyan-600",
    orange: "hover:from-orange-500 hover:to-red-600"
  }

  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer hover:bg-gradient-to-r ${colorClasses[color]} hover:text-white group`}
    >
      <div className="flex items-center space-x-4">
        <div className="p-3 rounded-lg bg-gray-100 group-hover:bg-white/20 transition-colors">
          <Icon className="h-6 w-6 text-gray-600 group-hover:text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-white">{title}</h3>
          <p className="text-gray-600 text-sm group-hover:text-white/80">{description}</p>
        </div>
      </div>
    </div>
  )
}

function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalItems: 0,
    totalOrders: 0,
    totalBills: 0,
    totalRevenue: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [topItems, setTopItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [customersRes, itemsRes, ordersRes, billsRes] = await Promise.all([
          fetch('http://localhost:8002/customers/'),
          fetch('http://localhost:8002/items/'),
          fetch('http://localhost:8002/orders/'),
          fetch('http://localhost:8002/bills/')
        ])

        const [customers, items, orders, bills] = await Promise.all([
          customersRes.json(),
          itemsRes.json(),
          ordersRes.json(),
          billsRes.json()
        ])

        const totalRevenue = bills.reduce((sum, bill) => sum + parseFloat(bill.total_amount || 0), 0)
        
        setStats({
          totalCustomers: customers.length,
          totalItems: items.length,
          totalOrders: orders.length,
          totalBills: bills.length,
          totalRevenue: totalRevenue.toFixed(2)
        })

        // Get recent orders (last 5)
        const sortedOrders = orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        setRecentOrders(sortedOrders.slice(0, 5))

        // Calculate top items (mock data for now)
        setTopItems([
          { name: 'Chips', sales: 45, revenue: 2250 },
          { name: 'Cookies', sales: 32, revenue: 1600 },
          { name: 'Soda', sales: 28, revenue: 1400 },
          { name: 'Candy', sales: 21, revenue: 1050 }
        ])

      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your business today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue}`}
          icon={DollarSign}
          trend="+12.5%"
          color="green"
        />
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          icon={Users}
          trend="+5.2%"
          color="blue"
        />
        <StatCard
          title="Items"
          value={stats.totalItems}
          icon={Package}
          color="orange"
        />
        <StatCard
          title="Orders"
          value={stats.totalOrders}
          icon={ShoppingCart}
          trend="+8.1%"
          color="indigo"
        />
        <StatCard
          title="Bills"
          value={stats.totalBills}
          icon={Receipt}
          color="pink"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            title="New Customer"
            description="Add a new customer"
            icon={Users}
            onClick={() => window.location.href = '/customers'}
            color="blue"
          />
          <QuickActionCard
            title="Add Item"
            description="Add new inventory item"
            icon={Package}
            onClick={() => window.location.href = '/items'}
            color="green"
          />
          <QuickActionCard
            title="Create Order"
            description="Process new order"
            icon={ShoppingCart}
            onClick={() => window.location.href = '/orders'}
            color="indigo"
          />
          <QuickActionCard
            title="Generate Bill"
            description="Create customer bill"
            icon={Receipt}
            onClick={() => window.location.href = '/bills'}
            color="orange"
          />
        </div>
      </div>

      {/* Recent Activity & Top Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recentOrders.length > 0 ? recentOrders.map((order, index) => (
              <div key={order.order_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Order #{order.order_id}</p>
                  <p className="text-sm text-gray-600">{order.items?.length || 0} items</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            )) : (
              <p className="text-gray-500 text-center py-4">No recent orders</p>
            )}
          </div>
        </div>

        {/* Top Items */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Top Selling Items</h2>
            <Star className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {topItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.sales} sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">₹{item.revenue}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
