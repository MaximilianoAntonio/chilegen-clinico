import React from 'react'

export function HeaderInstitucional() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="w-8 h-8 rounded bg-[#003865] text-white flex items-center justify-center font-black text-sm tracking-wider">
              CG
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-slate-900 text-base leading-tight">
                  ChileGen Clínico
                </h1>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-blue-50 text-[#004B87] border border-blue-200">
                  Fork Clínico v1.0
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Generador de Casos Clínicos Sintéticos · MINSAL / Fonasa / Red SSVQ-P
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <a
            href="/api/clinical?qty=1"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-slate-600 hover:text-[#004B87] flex items-center space-x-1"
          >
            <span>Endpoint REST</span>
            <span className="bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-mono">
              /api/clinical
            </span>
          </a>
          <span className="text-slate-300">|</span>
          <span className="inline-flex items-center text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
            Módulo 11 Activo
          </span>
        </div>
      </div>
    </header>
  )
}

