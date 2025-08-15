import Navigation from "../components/Navigation"
import Dashboard from "../components/Dashboard"
import "./globals.css"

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
