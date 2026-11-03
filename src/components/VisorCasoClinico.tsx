import React from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
import { FilaDato } from './FilaDato'
import {
  IconoUsuario,
  IconoIdCard,
  IconoCalendario,
  IconoTelefono,
  IconoUbicacion,
  IconoActividad,
  IconoEstetoscopio,
  IconoHospital,
  IconoEscudoAlerta,
  IconoDocumento,
  IconoFlechaDerecha,
  IconoCheck,
} from './Iconos'

interface VisorCasoClinicoProps {
  caso: CasoClinicoChileno
}

export function VisorCasoClinico({ caso }: VisorCasoClinicoProps) {
  const red = caso.trasladoRed

  return (
    <div className="space-y-4">
      {/* ── 1. Datos Básicos (ChileGen Standard) ── */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
            <IconoUsuario className="w-5 h-5 text-neutral-400" />
            Datos Básicos
          </h2>
          <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
            {caso.sexo === 'M' ? 'Masculino' : 'Femenino'}
          </span>
        </div>

        <div className="divide-y divide-neutral-800">
          <FilaDato
            icon={IconoUsuario}
            label="Nombre Completo"
            value={caso.nombreCompleto}
            fieldKey="nombre"
          />
          <FilaDato
            icon={IconoIdCard}
            label="RUT"
            value={caso.run}
            fieldKey="run"
            badge="Módulo 11 Válido"
          />
          <FilaDato
            icon={IconoCalendario}
            label="Edad y Nacimiento"
            value={`${caso.edad} años (${caso.fechaNacimiento})`}
            fieldKey="edad"
          />
          <FilaDato
            icon={IconoTelefono}
            label="Teléfono"
            value={caso.telefono}
            fieldKey="telefono"
          />
          <FilaDato
            icon={IconoUbicacion}
            label="Dirección"
            value={caso.direccion}
            fieldKey="direccion"
          />
          <FilaDato
            icon={IconoUbicacion}
            label="Comuna y Región"
            value={`${caso.comuna}, Región de ${caso.region}`}
            fieldKey="comuna"
          />
        </div>
      </div>

      {/* ── 2. Datos Clínicos y de Salud (MINSAL) ── */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
            <IconoActividad className="w-5 h-5 text-neutral-400" />
            Datos de Salud y Clínicos
          </h2>
          <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
            {caso.canal.toUpperCase()}
          </span>
        </div>

        <div className="divide-y divide-neutral-800">
          <FilaDato
            icon={IconoActividad}
            label="Previsión de Salud"
            value={caso.prevision}
            fieldKey="prevision"
          />
          <FilaDato
            icon={IconoActividad}
            label="Grupo Sanguíneo"
            value={caso.grupoSanguineo}
            fieldKey="grupoSanguineo"
          />
          <FilaDato
            icon={IconoEstetoscopio}
            label="Diagnóstico Principal CIE-10"
            value={`${caso.diagnosticoCie10} - ${caso.diagnosticoGlosa}`}
            fieldKey="diagnostico"
            badge={caso.esGesaUge ? 'Garantía GES' : undefined}
          />
          <FilaDato
            icon={IconoActividad}
            label="Triage / Categorización"
            value={`${caso.triage} (${caso.triageEsi})`}
            fieldKey="triage"
            badge={caso.esLeyUrgencia19650 ? 'Ley 19.650' : undefined}
          />
          <FilaDato
            icon={IconoHospital}
            label="Nivel de Cuidado Requerido"
            value={caso.nivelCuidado.toUpperCase()}
            fieldKey="nivelCuidado"
          />
          <FilaDato
            icon={IconoHospital}
            label="Servicio Destino Recomendado"
            value={caso.servicioSugerido}
            fieldKey="servicio"
          />
          <FilaDato
            icon={IconoDocumento}
            label="Categorización CUDYR"
            value={`${caso.cudyr} (Dependencia: ${caso.puntajeDependencia} | Riesgo: ${caso.puntajeRiesgo})`}
            fieldKey="cudyr"
          />
          <FilaDato
            icon={IconoEscudoAlerta}
            label="Vigilancia IAAS / Aislamiento"
            value={
              caso.aislamiento.patogeno
                ? caso.aislamiento.patogeno
                : caso.aislamiento.contacto
                ? 'Precaución de Contacto'
                : 'Sin Aislamiento Activo'
            }
            fieldKey="iaas"
          />
        </div>
      </div>

      {/* ── 3. Expediente de Traslado Red SSVQ · GESCAS (si aplica) ── */}
      {red && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
                <IconoDocumento className="w-5 h-5 text-neutral-400" />
                Portal Mi SSVQ · GESCAS — Solicitud {red.numeroSolicitud}
              </h2>
              <p className="text-xs text-neutral-500 font-sans mt-0.5">
                Ingresada por {red.ingresadaPor} ({new Date(red.ingresadaEn).toLocaleDateString('es-CL')})
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-200 font-mono border border-neutral-700 uppercase">
              {red.estado}
            </span>
          </div>

          <div className="p-6 space-y-6">
            {/* Ruta Origen / Destino */}
            <div>
              <div className="text-xs text-neutral-500 uppercase tracking-wide mb-2 font-sans">
                Ruta Asistencial de Red
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-neutral-950 border border-neutral-800">
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block font-sans">Origen</span>
                  <strong className="text-sm font-sans text-white block">{red.establecimientoOrigen}</strong>
                  <span className="text-xs text-neutral-400 font-sans">{red.servicioOrigen}</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-500 uppercase block font-sans">Destino</span>
                  <strong className="text-sm font-sans text-neutral-200 block">{red.establecimientoDestino}</strong>
                  <span className="text-xs text-neutral-400 font-sans">{red.servicioDestino}</span>
                </div>
              </div>
            </div>

            {/* Motivos del Traslado */}
            <div>
              <div className="text-xs text-neutral-500 uppercase tracking-wide mb-2 font-sans">
                Motivo(s) del Traslado
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {red.motivos.map((m) => (
                  <div
                    key={m}
                    className="flex items-center gap-2 p-2.5 rounded bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 font-sans"
                  >
                    <IconoCheck className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Descripción Clínica */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-neutral-500 uppercase tracking-wide font-sans">
                  Descripción Clínica
                </span>
                <span className="text-xs font-mono text-neutral-500">
                  {red.descripcionClinica.length} / 1800
                </span>
              </div>
              <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 font-mono leading-relaxed whitespace-pre-wrap">
                {red.descripcionClinica}
              </div>
            </div>

            {/* Archivos Adjuntos */}
            <div>
              <div className="text-xs text-neutral-500 uppercase tracking-wide mb-2 font-sans">
                Archivos Adjuntos ({red.adjuntos.length})
              </div>
              <div className="space-y-2">
                {red.adjuntos.map((adj) => (
                  <div
                    key={adj.id}
                    className="flex items-center justify-between p-3 rounded bg-neutral-950 border border-neutral-800 text-xs font-sans"
                  >
                    <div className="flex items-center gap-2">
                      <IconoDocumento className="w-4 h-4 text-neutral-400" />
                      <span className="text-white font-mono">{adj.nombre}</span>
                      <span className="text-neutral-500">({adj.tamanio})</span>
                    </div>
                    <span className="text-neutral-400 font-mono text-[11px]">Digital Clínico</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bitácora de Negociación */}
            <div>
              <div className="text-xs text-neutral-500 uppercase tracking-wide mb-3 font-sans">
                Historial de Negociación y Bitácora de Red
              </div>
              <div className="space-y-3">
                {red.comentariosBitacora.map((com) => (
                  <div
                    key={com.id}
                    className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-sans space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                      <div className="flex items-center gap-2">
                        <strong className="text-white">{com.autor}</strong>
                        <span className="text-neutral-500 font-sans">({com.institucion})</span>
                      </div>
                      <span className="text-[11px] font-mono text-neutral-500">
                        {new Date(com.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {com.causalRechazo && (
                      <div className="text-[11px] font-semibold text-neutral-300 font-mono">
                        Causal: {com.causalRechazo}
                      </div>
                    )}
                    <p className="text-neutral-300 whitespace-pre-line leading-relaxed font-sans">
                      {com.texto}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
