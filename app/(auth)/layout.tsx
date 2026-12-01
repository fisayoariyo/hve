export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-page text-ink sm:flex sm:items-center sm:justify-center sm:p-6">
      <main className="mx-auto min-h-dvh w-full max-w-md px-[18px] py-6 sm:min-h-0 sm:rounded-2xl sm:border sm:border-line/60 sm:bg-surface sm:p-8 sm:shadow-sm">
        {children}
      </main>
    </div>
  )
}
