import type { CasoClinicoChileno, ParametrosGeneracion } from './tipos'
import { obtenerArquetipo, ARQUETIPOS_CLINICOS } from './arquetipos'
import { generarRUNAleatorio } from '../identity/rut'
import { generarNombreChileno } from '../identity/nombres'
import { generarDireccionChilena } from '../identity/direcciones'
import { generarPrevisionChilena } from '../identity/prevision'
import { calcularCUDYR } from './cudyr'
import { obtenerAlertaIAAS } from './iaas'
import { generarDossierGESCAS } from './gescas'

const GRUPOS_SANGUINEOS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-'] as const

/**
 * Genera un caso clínico sintético chileno completo y coherente.
 */
export function generarCasoClinico(params: ParametrosGeneracion = {}): CasoClinicoChileno {
  // 1. Selección y resolución del arquetipo asistencial
  const arquetipo = obtenerArquetipo(params.arquetipoId)
  const esCanonicoHugo = arquetipo.id === 'canonico-hugo-estay'

  // 2. Sexo coherente con el arquetipo (ej. obstétrico siempre 'F', canónico Hugo siempre 'M')
  const sexo = esCanonicoHugo
    ? 'M'
    : params.sexo ?? arquetipo.sexoPermitido ?? (Math.random() > 0.5 ? 'M' : 'F')

  // 3. Edad coherente dentro del rango biológico del arquetipo
  const edadMin = params.edadMin ?? arquetipo.edadMin
  const edadMax = params.edadMax ?? arquetipo.edadMax
  const edad = esCanonicoHugo
    ? 62
    : Math.floor(Math.random() * (edadMax - edadMin + 1)) + edadMin

  // 4. Identidad ChileGen con algoritmo Módulo 11 oficial
  const identidadRUN = generarRUNAleatorio(arquetipo.tipoRangoRUN)
  const identidadNombre = generarNombreChileno(sexo)
  const direccion = generarDireccionChilena(params.comuna)
  const esVulnerable = arquetipo.esSociosanitario || edad > 75
  const prevision = esCanonicoHugo ? 'Fonasa B' : generarPrevisionChilena(params.prevision, esVulnerable)

  const runFinal = esCanonicoHugo ? '11.452.889-4' : identidadRUN.rutFormateado
  const runLimpioFinal = esCanonicoHugo ? '114528894' : identidadRUN.rutLimpio
  const nombreFinal = esCanonicoHugo ? 'Hugo Estay Poblete' : identidadNombre.nombreCompleto
  const primerNombreFinal = esCanonicoHugo ? 'Hugo' : identidadNombre.primerNombre
  const apellidoPaternoFinal = esCanonicoHugo ? 'Estay' : identidadNombre.apellidoPaterno
  const apellidoMaternoFinal = esCanonicoHugo ? 'Poblete' : identidadNombre.apellidoMaterno

  // 5. Fecha de nacimiento coherente
  const ahora = new Date()
  const anioNacimiento = ahora.getFullYear() - edad
  const mesNacimiento = Math.floor(Math.random() * 12) + 1
  const diaNacimiento = Math.floor(Math.random() * 28) + 1
  const fechaNacimiento = `${anioNacimiento}-${String(mesNacimiento).padStart(2, '0')}-${String(diaNacimiento).padStart(2, '0')}`

  // 6. Evaluación de Enfermería CUDYR
  const evaluacionCUDYR = calcularCUDYR(arquetipo.cudyrTipico)

  // 7. Alertas microbiológicas e IAAS
  const alertaIAAS = obtenerAlertaIAAS(arquetipo.patogenoIaas)

  // 8. Dossier de traslado de red (Portal Mi SSVQ / GESCAS) si aplica
  const incluirDossier = params.incluirDossierRed ?? arquetipo.requiereTrasladoRed
  const trasladoRed = incluirDossier
    ? generarDossierGESCAS(
        {
          nombreCompleto: nombreFinal,
          primerNombre: primerNombreFinal,
          apellidoPaterno: apellidoPaternoFinal,
          sexo,
          edad,
          run: runFinal,
        },
        arquetipo,
        evaluacionCUDYR.categoria,
        arquetipo.patogenoIaas,
        esCanonicoHugo,
      )
    : undefined

  const grupoSanguineo = GRUPOS_SANGUINEOS[Math.floor(Math.random() * GRUPOS_SANGUINEOS.length)]
  const casoId = `caso-${Date.now()}-${Math.floor(Math.random() * 10000)}`

  return {
    id: casoId,
    run: runFinal,
    runLimpio: runLimpioFinal,
    nombreCompleto: nombreFinal,
    primerNombre: primerNombreFinal,
    apellidoPaterno: apellidoPaternoFinal,
    apellidoMaterno: apellidoMaternoFinal,
    sexo,
    edad,
    fechaNacimiento,
    telefono: direccion.telefono,
    direccion: direccion.direccion,
    comuna: direccion.comuna,
    region: direccion.region,
    prevision,
    grupoSanguineo,
    arquetipoId: arquetipo.id,
    arquetipoNombre: arquetipo.nombre,
    diagnosticoCie10: arquetipo.cie10Codigo,
    diagnosticoGlosa: arquetipo.diagnosticoGlosa,
    triage: arquetipo.triage,
    triageEsi: arquetipo.triageEsi,
    nivelCuidado: arquetipo.nivelCuidado,
    servicioSugerido: arquetipo.servicioSugerido,
    canal: arquetipo.canalSugerido,
    esLeyUrgencia19650: arquetipo.esLeyUrgencia,
    esGesaUge: arquetipo.esGes,
    esSociosanitario: arquetipo.esSociosanitario,
    cudyr: evaluacionCUDYR.categoria,
    puntajeDependencia: evaluacionCUDYR.puntosDependencia,
    puntajeRiesgo: evaluacionCUDYR.puntosRiesgo,
    aislamiento: alertaIAAS.precaucion,
    trasladoRed,
    generadoEn: new Date().toISOString(),
    versionGenerador: 'ChileGen Clínico v1.0.0 (MINSAL Compliant)',
  }
}

/**
 * Genera una lista de casos clínicos.
 */
export function generarLoteCasosClinicos(params: ParametrosGeneracion = {}): CasoClinicoChileno[] {
  const cantidad = Math.max(1, Math.min(params.cantidad ?? 1, 100))
  const casos: CasoClinicoChileno[] = []
  for (let i = 0; i < cantidad; i++) {
    casos.push(generarCasoClinico(params))
  }
  return casos
}

export { ARQUETIPOS_CLINICOS }
