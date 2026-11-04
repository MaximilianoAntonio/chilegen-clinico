import React from 'react'
import { IconoLibro } from './Iconos'

interface HeaderChileGenProps {
  onAbrirDocs?: () => void
}

export function HeaderChileGen({ onAbrirDocs }: HeaderChileGenProps) {
  return (
    <header className="mb-8 text-center relative">
      <button
        type="button"
        onClick={onAbrirDocs}
        className="absolute top-0 right-0 inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg hover:bg-neutral-800 hover:border-neutral-700 transition-all duration-200 text-xs sm:text-sm font-sans text-neutral-300 hover:text-white"
      >
        <IconoLibro className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-400" />
        <span className="hidden sm:inline">API & CLI Docs</span>
        <span className="sm:hidden">Docs</span>
      </button>

      <h1 className="text-4xl font-bold text-white mb-2 font-sans tracking-tight">
        ChileGen
      </h1>
      <p className="text-sm text-neutral-500 font-sans">
        Generador de Identidad Chilena · Casos Clínicos y Hospitalarios
      </p>
    </header>
  )
}
