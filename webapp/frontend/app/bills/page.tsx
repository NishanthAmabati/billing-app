import Navigation from "../../components/Navigation"
import BillList from "../../components/BillList"

export default function BillsPage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <BillList />
      </main>
    </>
  )
}
