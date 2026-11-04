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
  IconoCheck,
} from './Iconos'

interface VisorCasoClinicoProps {
  caso: CasoClinicoChileno
}

export function VisorCasoClinico({ caso }: VisorCasoClinicoProps) {
  const red = caso.trasladoRed
  const sv = caso.signosVitales
  const farmacos = caso.farmacosActivos || []

  return (
    <div className="space-y-4">
      {/* ── 1. Datos Básicos (ChileGen Standard) ── */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
            <IconoUsuario className="w-5 h-5 text-neutral-400" />
            Datos Básicos y Filiación
          </h2>
          <div className="flex items-center gap-2">
            {caso.esBeneficiarioPrais && (
              <span className="text-xs px-2.5 py-1 rounded bg-amber-950/60 text-amber-300 font-sans border border-amber-800">
                PRAIS Ley 19.992
              </span>
            )}
            <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
              {caso.sexo === 'M' ? 'Masculino' : 'Femenino'}
            </span>
          </div>
        </div>

        <div className="divide-y divide-neutral-800">
          <FilaDato
            icon={IconoUsuario}
            label="Nombre Completo"
            value={caso.nombreCompleto}
            fieldKey="nombre"
          />
          {caso.nombreSocial && (
            <FilaDato
              icon={IconoUsuario}
              label="Nombre Social (Ley 21.120)"
              value={caso.nombreSocial}
              fieldKey="nombreSocial"
              badge="Identidad de Género"
            />
          )}
          <FilaDato
            icon={IconoIdCard}
            label={caso.tipoIdentificador === 'RUN' ? 'RUN / RUT' : `Identificador Provisorio (${caso.tipoIdentificador})`}
            value={caso.run}
            fieldKey="run"
            badge={caso.tipoIdentificador === 'RUN' ? 'Módulo 11 Válido' : 'MINSAL Circular A15'}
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
            Perfil Clínico y Asistencial
          </h2>
          <span className="text-xs px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
            CANAL {caso.canal.toUpperCase()}
          </span>
        </div>

        <div className="divide-y divide-neutral-800">
          <FilaDato
            icon={IconoActividad}
            label="Previsión de Salud"
            value={caso.prevision}
            fieldKey="prevision"
            badge={caso.esBeneficiarioPrais ? 'Gratuidad Universal PRAIS' : undefined}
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

      {/* ── 3. Signos Vitales y Fisiopatología (LOINC) ── */}
      {sv && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
              <IconoActividad className="w-5 h-5 text-neutral-400" />
              Signos Vitales y Fisiopatología Cuantitativa
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 border border-neutral-700">
              Estándar LOINC / CL-Core
            </span>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Presión Arterial */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Presión Arterial</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.presionArterialSistolica}/{sv.presionArterialDiastolica}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  PAM: {sv.presionArterialMedia} mmHg
                </span>
              </div>

              {/* Frecuencia Cardíaca */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Frec. Cardíaca</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.frecuenciaCardiaca} <span className="text-xs text-neutral-400 font-sans">lpm</span>
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">LOINC 8867-4</span>
              </div>

              {/* Frecuencia Respiratoria */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Frec. Respiratoria</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.frecuenciaRespiratoria} <span className="text-xs text-neutral-400 font-sans">rpm</span>
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">LOINC 9279-1</span>
              </div>

              {/* Saturación O2 */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Sat. Oxígeno (SpO2)</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.saturacionOxigeno}%
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">FiO2: {sv.fio2Porcentaje}%</span>
              </div>

              {/* Temperatura */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Temperatura</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.temperaturaAxilar} °C
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">Axilar</span>
              </div>

              {/* Escala Glasgow */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Glasgow (GCS)</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.escalaGlasgow}/15
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">LOINC 9269-2</span>
              </div>

              {/* Dolor EVA */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Dolor (EVA)</span>
                <span className="text-lg font-mono font-bold text-white block">
                  {sv.escalaDolorEva}/10
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">Escala Visual Análoga</span>
              </div>

              {/* Vía Aérea / Ventilación */}
              <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800">
                <span className="text-[11px] text-neutral-500 uppercase block font-sans">Soporte Aéreo</span>
                <span className="text-sm font-semibold text-white block truncate mt-0.5">
                  {sv.ventilacionMecanica ? 'VMI Conectado' : sv.fio2Porcentaje > 21 ? 'CNAF / Oxígeno' : 'Aire Ambiente'}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {sv.ventilacionMecanica ? 'Invasivo' : 'Espontáneo'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 4. Esquema Farmacológico e Infusiones Activas ── */}
      {farmacos.length > 0 && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white font-sans flex items-center gap-2">
              <IconoEstetoscopio className="w-5 h-5 text-neutral-400" />
              Terapia Farmacológica e Infusiones en Curso ({farmacos.length})
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 border border-neutral-700">
              Tratamiento Activo
            </span>
          </div>

          <div className="p-6 space-y-2.5">
            {farmacos.map((f, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-white font-sans">{f.nombre}</strong>
                    <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
                      {f.dosis}
                    </span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-400 font-mono border border-neutral-800">
                      Vía {f.via}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 font-sans">{f.indicacion}</p>
                </div>
                <div className="text-xs text-neutral-500 font-mono whitespace-nowrap">
                  {f.frecuencia}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 5. Expediente de Traslado Red SSVQ · GESCAS (si aplica) ── */}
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
