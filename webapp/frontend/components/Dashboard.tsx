"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Users, Package, ShoppingCart, Receipt, TrendingUp, DollarSign, Activity } from "lucide-react"
import { apiEndpoints, apiRequest } from "../lib/api"

interface StatCardProps {
  title: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  color: string
  trend?: string
}

function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  return (
    <div className="card p-6 hover:scale-105 transition-transform duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className="text-sm text-green-600 flex items-center mt-2">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  )
}

interface Order {
  order_id: number
  customer_id: number
  created_at: string
  items: Array<{ item_id: number; quantity: number }>
}

interface Bill {
  bill_id: number
  order_id: number
  customer_name: string
  total_amount: string
  created_at?: string
}

interface Customer {
  customer_id: number
  name: string
  phone: string
  discount_percentage: number
}

interface RecentActivityProps {
  orders: Order[]
  customers: Customer[]
  bills: Bill[]
}

function RecentActivity({ orders, customers, bills }: RecentActivityProps) {
  const activities = [
    ...orders.slice(0, 3).map((order) => ({
      id: `order-${order.order_id}`,
      type: "order",
      message: `New order #${order.order_id} created`,
      time: order.created_at,
      icon: ShoppingCart,
      color: "text-blue-600",
    })),
    ...bills.slice(0, 2).map((bill) => ({
      id: `bill-${bill.bill_id}`,
      type: "bill",
      message: `Bill #${bill.bill_id} generated - ₹${bill.total_amount}`,
      time: bill.created_at || new Date().toISOString(),
      icon: Receipt,
      color: "text-green-600",
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 5)

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <Activity className="w-5 h-5 mr-2 text-green-600" />
        Recent Activity
      </h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className={`p-2 rounded-full bg-gray-100 ${activity.color}`}>
              <activity.icon className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">{activity.message}</p>
              <p className="text-xs text-gray-500">{new Date(activity.time).toLocaleString()}</p>
            </div>
          </div>
        ))}
        {activities.length === 0 && <p className="text-gray-500 text-center py-4">No recent activity</p>}
      </div>
    </div>
  )
}

function QuickActions() {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        <button className="btn-primary text-sm py-3 flex items-center justify-center space-x-2">
          <Users className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
        <button className="btn-secondary text-sm py-3 flex items-center justify-center space-x-2">
          <Package className="w-4 h-4" />
          <span>Add Item</span>
        </button>
        <button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm py-3 rounded-lg flex items-center justify-center space-x-2 hover:from-blue-600 hover:to-blue-700 transition-all">
          <ShoppingCart className="w-4 h-4" />
          <span>New Order</span>
        </button>
        <button className="bg-gradient-to-r from-purple-500 to-purple-600 text-white text-sm py-3 rounded-lg flex items-center justify-center space-x-2 hover:from-purple-600 hover:to-purple-700 transition-all">
          <Receipt className="w-4 h-4" />
          <span>Generate Bill</span>
        </button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    items: 0,
    orders: 0,
    bills: 0,
    totalRevenue: 0,
  })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [recentBills, setRecentBills] = useState<Bill[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customersRes, itemsRes, ordersRes, billsRes] = await Promise.all([
          apiRequest(apiEndpoints.customers),
          apiRequest(apiEndpoints.items),
          apiRequest(apiEndpoints.orders),
          apiRequest(apiEndpoints.bills),
        ])

        const [customersData, itemsData, ordersData, billsData] = await Promise.all([
          customersRes.json(),
          itemsRes.json(),
          ordersRes.json(),
          billsRes.json(),
        ])

        const totalRevenue = billsData.reduce(
          (sum: number, bill: Bill) => sum + Number.parseFloat(bill.total_amount || "0"),
          0,
        )

        setStats({
          customers: customersData.length,
          items: itemsData.length,
          orders: ordersData.length,
          bills: billsData.length,
          totalRevenue,
        })

        setRecentOrders(
          ordersData.sort((a: Order, b: Order) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
        )
        setRecentBills(billsData)
        setCustomers(customersData)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Shreedhari Organics Billing System</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Customers"
          value={stats.customers}
          icon={Users}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          trend="+12% this month"
        />
        <StatCard
          title="Items Available"
          value={stats.items}
          icon={Package}
          color="bg-gradient-to-br from-green-500 to-green-600"
          trend="+5 new items"
        />
        <StatCard
          title="Total Orders"
          value={stats.orders}
          icon={ShoppingCart}
          color="bg-gradient-to-br from-yellow-500 to-yellow-600"
          trend="+8% this week"
        />
        <StatCard
          title="Bills Generated"
          value={stats.bills}
          icon={Receipt}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          trend={`₹${stats.totalRevenue.toFixed(2)} total`}
        />
      </div>

      {/* Revenue Card */}
      <div className="card p-8 bg-gradient-to-r from-green-500 to-green-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">Total Revenue</h3>
            <p className="text-4xl font-bold">₹{stats.totalRevenue.toFixed(2)}</p>
            <p className="text-green-100 mt-2">Across all bills generated</p>
          </div>
          <div className="p-4 bg-white bg-opacity-20 rounded-full">
            <DollarSign className="w-12 h-12" />
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentActivity orders={recentOrders} customers={customers} bills={recentBills} />
        <QuickActions />
      </div>
    </div>
  )
}
