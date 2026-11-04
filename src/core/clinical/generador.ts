import type { CasoClinicoChileno, ParametrosGeneracion, TipoIdentificadorSalud } from './tipos'
import { obtenerArquetipo, ARQUETIPOS_CLINICOS } from './arquetipos'
import { generarRUNAleatorio, generarIdentificadorProvisorio } from '../identity/rut'
import { generarNombreChileno } from '../identity/nombres'
import { generarDireccionChilena } from '../identity/direcciones'
import { generarPrevisionChilena, determinarBeneficiarioPRAIS } from '../identity/prevision'
import { calcularCUDYR } from './cudyr'
import { obtenerAlertaIAAS } from './iaas'
import { generarDossierGESCAS } from './gescas'
import { generarFisiopatologia } from './fisiopatologia'

const GRUPOS_SANGUINEOS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-'] as const

/**
 * Genera un caso clínico sintético chileno completo, fidedigno y coherente con estándares MINSAL.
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

  // 4. Identidad ChileGen con algoritmo Módulo 11 oficial o identificador provisorio IPA/IPE
  let tipoIdentificador: TipoIdentificadorSalud = params.tipoIdentificador || 'RUN'
  if (!params.tipoIdentificador && !esCanonicoHugo && Math.random() < 0.04) {
    tipoIdentificador = arquetipo.tipoRangoRUN === 'pediatrico' ? 'IPE' : 'IPA'
  }

  const identidadRUN = tipoIdentificador === 'RUN'
    ? generarRUNAleatorio(arquetipo.tipoRangoRUN)
    : generarIdentificadorProvisorio(tipoIdentificador === 'IPE' ? 'IPE' : 'IPA')

  const identidadNombre = generarNombreChileno(sexo)
  const direccion = generarDireccionChilena(params.comuna)
  const esVulnerable = arquetipo.esSociosanitario || edad > 75
  const prevision = esCanonicoHugo ? 'Fonasa B' : generarPrevisionChilena(params.prevision, esVulnerable)
  const esBeneficiarioPrais = esCanonicoHugo
    ? false
    : (params.esBeneficiarioPrais ?? determinarBeneficiarioPRAIS(edad, arquetipo.esSociosanitario))

  // Nombre Social facultativo según Ley 21.120 de Identidad de Género (~2.5% de la población simulada)
  let nombreSocial: string | undefined = undefined
  if (!esCanonicoHugo && Math.random() < 0.025) {
    const nombreAlt = generarNombreChileno(sexo === 'M' ? 'F' : 'M')
    nombreSocial = `${nombreAlt.primerNombre} ${identidadNombre.apellidoPaterno}`
  }

  const runFinal = esCanonicoHugo ? '11.452.889-4' : identidadRUN.rutFormateado
  const runLimpioFinal = esCanonicoHugo ? '114528894' : identidadRUN.rutLimpio
  const runSinPuntosFinal = esCanonicoHugo ? '11452889-4' : identidadRUN.rutSinPuntos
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

  // 8. Signos Vitales y Fisiopatología Adaptada
  const { signosVitales, farmacosActivos } = generarFisiopatologia(arquetipo.id, edad, esCanonicoHugo)

  // 9. Dossier de traslado de red (Portal Mi SSVQ / GESCAS) si aplica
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
    tipoIdentificador,
    run: runFinal,
    runLimpio: runLimpioFinal,
    runSinPuntos: runSinPuntosFinal,
    nombreCompleto: nombreFinal,
    primerNombre: primerNombreFinal,
    apellidoPaterno: apellidoPaternoFinal,
    apellidoMaterno: apellidoMaternoFinal,
    nombreSocial,
    sexo,
    edad,
    fechaNacimiento,
    telefono: direccion.telefono,
    direccion: direccion.direccion,
    comuna: direccion.comuna,
    region: direccion.region,
    prevision,
    esBeneficiarioPrais,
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
    signosVitales,
    farmacosActivos,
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
