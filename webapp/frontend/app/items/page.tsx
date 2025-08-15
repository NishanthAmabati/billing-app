import Navigation from "../../components/Navigation"
import ItemList from "../../components/ItemList"

export default function ItemsPage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <ItemList />
      </main>
    </>
  )
}
