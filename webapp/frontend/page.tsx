import Navigation from "../components/Navigation"
import Dashboard from "../components/Dashboard"

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <Dashboard />
      </main>
    </>
  )
}
