import React from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
import { MOTIVOS_MINSAL_CANONICOS } from '@/core/clinical/gescas'

interface VisorCasoClinicoProps {
  caso: CasoClinicoChileno
}

export function VisorCasoClinico({ caso }: VisorCasoClinicoProps) {
  const getBadgeTriage = (triage: string) => {
    switch (triage) {
      case 'C1':
        return 'badge-triage-c1'
      case 'C2':
        return 'badge-triage-c2'
      case 'C3':
        return 'badge-triage-c3'
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-300'
    }
  }

  const red = caso.trasladoRed

  return (
    <div className="space-y-6">
      {/* ── Ficha Demográfica e Identidad ChileGen ── */}
      <div className="tarjeta-clinica p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center space-x-3">
              <span className="font-mono text-lg font-bold text-slate-900 tracking-tight">
                {caso.run}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                DV Válido (Módulo 11)
              </span>
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {caso.prevision}
              </span>
              <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                Sangre: {caso.grupoSanguineo}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              {caso.nombreCompleto}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {caso.edad} años ({caso.sexo === 'M' ? 'Masculino' : 'Femenino'}) · Nacimiento: {caso.fechaNacimiento} · Tel: {caso.telefono}
            </p>
          </div>

          <div className="text-right text-xs">
            <span className="block font-semibold text-slate-700">Residencia Adscrita</span>
            <span className="text-slate-600">{caso.direccion}</span>
            <span className="block text-slate-500">{caso.comuna}, Región de {caso.region}</span>
          </div>
        </div>

        {/* ── Resumen Asistencial y Fisiopatológico ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-4 text-xs">
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Triage / Prioridad</span>
            <span className={`inline-block px-2 py-0.5 rounded mt-1 text-xs ${getBadgeTriage(caso.triage)}`}>
              {caso.triage} ({caso.triageEsi})
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Nivel de Cuidado</span>
            <span className="font-semibold text-slate-800 capitalize mt-1 block">
              {caso.nivelCuidado}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">CUDYR (Enfermería)</span>
            <span className="font-mono font-bold text-slate-800 mt-1 block">
              {caso.cudyr} (Dep: {caso.puntajeDependencia} | Rsg: {caso.puntajeRiesgo})
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Ley de Urgencia</span>
            <span className="font-semibold text-slate-800 mt-1 block">
              {caso.esLeyUrgencia19650 ? 'Ley 19.650 Activa' : 'No Aplica'}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Condición Social</span>
            <span className="font-semibold text-slate-800 mt-1 block">
              {caso.esSociosanitario ? 'Caso Sociosanitario' : 'Red de Apoyo OK'}
            </span>
          </div>

          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="block text-[10px] uppercase font-bold text-slate-400">IAAS / Aislamiento</span>
            <span className="font-semibold text-slate-800 mt-1 block truncate" title={caso.aislamiento.patogeno || 'Sin aislamiento'}>
              {caso.aislamiento.contacto ? 'Por Contacto' : caso.aislamiento.gotitas ? 'Por Gotitas' : caso.aislamiento.aire ? 'Por Aire' : 'Sin Aislamiento'}
            </span>
          </div>
        </div>

        {/* Diagnóstico Oficial CIE-10 */}
        <div className="mt-4 p-3 rounded bg-blue-50/50 border border-blue-200/60 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-[#003865] uppercase tracking-wide">
              Diagnóstico Principal CIE-10: <span className="font-mono">{caso.diagnosticoCie10}</span>
            </span>
            {caso.esGesaUge && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                Garantía Explícita GES/AUGE
              </span>
            )}
          </div>
          <p className="font-medium text-slate-800">
            {caso.diagnosticoGlosa}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Servicio Clínico Sugerido: <strong>{caso.servicioSugerido}</strong> · Canal: <strong>{caso.canal.toUpperCase()}</strong>
          </p>
        </div>
      </div>

      {/* ── Dossier Portal Mi SSVQ / GESCAS (Si Aplica) ── */}
      {red && (
        <div className="tarjeta-clinica p-5 border-l-4 border-l-[#004B87]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-[#004B87] uppercase tracking-wider">
                  Portal Mi SSVQ · GESCAS
                </span>
                <span className="text-slate-300">/</span>
                <span className="font-bold text-slate-900 text-sm">
                  Solicitud de Traslado {red.numeroSolicitud}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ingresada hace 7 horas por {red.ingresadaPor}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-100 text-blue-900 border border-blue-300 uppercase">
              {red.estado}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Columna Izquierda: Motivos, Descripción y Ruta */}
            <div className="space-y-4">
              {/* Motivo(s) del Traslado */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-2">
                  Motivo(s) del Traslado
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {MOTIVOS_MINSAL_CANONICOS.map((motivo) => {
                    const activo = red.motivos.includes(motivo)
                    return (
                      <div
                        key={motivo}
                        className={`flex items-center space-x-2 px-2.5 py-1.5 rounded border text-[11px] ${
                          activo
                            ? 'bg-blue-50 border-blue-300 text-[#003865] font-semibold'
                            : 'bg-white border-slate-200 text-slate-400'
                        }`}
                      >
                        <span>{activo ? '✓' : '○'}</span>
                        <span className="truncate">{motivo}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Descripción Clínica con Contador */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Descripción
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400">
                    {red.descripcionClinica.length} / 1800
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs text-slate-800 leading-relaxed font-sans">
                  {red.descripcionClinica}
                </div>
              </div>

              {/* Ruta Asistencial */}
              <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Origen</span>
                    <strong className="text-slate-900 block">{red.establecimientoOrigen}</strong>
                    <span className="text-slate-500 text-[11px]">{red.servicioOrigen}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#004B87] uppercase block">Destino</span>
                    <strong className="text-[#004B87] block">{red.establecimientoDestino}</strong>
                    <span className="text-slate-500 text-[11px]">{red.servicioDestino}</span>
                  </div>
                </div>
              </div>

              {/* Archivos Adjuntos */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                  Archivos Adjuntos ({red.adjuntos.length})
                </h3>
                <div className="space-y-1.5">
                  {red.adjuntos.map((adj) => (
                    <div
                      key={adj.id}
                      className="flex items-center justify-between p-2 rounded bg-white border border-slate-200 text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-400">📄</span>
                        <span className="font-medium text-slate-800">{adj.nombre}</span>
                        <span className="text-[10px] text-slate-400">({adj.tamanio})</span>
                      </div>
                      <span className="text-[10px] text-blue-600 hover:underline cursor-pointer">
                        Descargar
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Bitácora de Negociación de Red */}
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-2">
                Bitácora de Negociación y Comentarios de Red
              </h3>
              <div className="space-y-3">
                {red.comentariosBitacora.map((com) => {
                  const esRechazo = com.tipo === 'rechazo'
                  const esResolicitud = com.tipo === 'resolicitud'
                  return (
                    <div
                      key={com.id}
                      className={`p-3 rounded border text-xs leading-relaxed ${
                        esRechazo
                          ? 'bg-red-50/60 border-red-200'
                          : esResolicitud
                          ? 'bg-amber-50/60 border-amber-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 pb-1 border-b border-slate-100">
                        <strong className="text-slate-900">
                          {com.autor} <span className="text-[10px] font-normal text-slate-500">({com.institucion})</span>
                        </strong>
                        <span className="text-[10px] text-slate-400">
                          {new Date(com.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {com.causalRechazo && (
                        <div className="text-[11px] font-bold text-red-700 mb-1">
                          Causal: {com.causalRechazo}
                        </div>
                      )}
                      <p className="text-slate-700 whitespace-pre-line text-[11px]">
                        {com.texto}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

