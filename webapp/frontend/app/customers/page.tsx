import Navigation from "../../components/Navigation"
import CustomerList from "../../components/CustomerList"

export default function CustomersPage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <CustomerList />
      </main>
    </>
  )
}