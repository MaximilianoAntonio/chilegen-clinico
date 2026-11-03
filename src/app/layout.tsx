import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ChileGen - Chilean Identity Generator (Modo Clínico)',
  description: 'Generate random Chilean identities and clinical cases for testing purposes',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="dark">
      <body className="bg-neutral-950 text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
