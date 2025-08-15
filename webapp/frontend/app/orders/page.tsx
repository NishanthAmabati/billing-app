import Navigation from "../../components/Navigation"
import OrderList from "../../components/OrderList"

export default function OrdersPage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <OrderList />
      </main>
    </>
  )
}
