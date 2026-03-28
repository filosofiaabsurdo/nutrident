import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex bg-zinc-50 min-h-screen">
      {/* Sidebar Fija */}
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header Superior */}
        <Header />

        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="mx-auto max-w-7xl h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
