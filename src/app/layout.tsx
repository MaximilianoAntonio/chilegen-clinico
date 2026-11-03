import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ChileGen Clínico · Generador de Casos Clínicos Sintéticos',
  description: 'Fork Clínico de ChileGen para validación y testing de plataformas de salud chilenas (MINSAL / GESCAS / Red SSVQ-P).',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col antialiased">
        <div className="franja-republicana w-full" />
        {children}
      </body>
    </html>
  )
}

