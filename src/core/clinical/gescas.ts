import type { SolicitudTrasladoSintetica, CategoriaCUDYR } from './tipos'
import type { DefinicionArquetipoClinico } from './arquetipos'

export const MOTIVOS_MINSAL_CANONICOS = [
  'Continuar tratamiento farmacológico',
  'Continuar curaciones',
  'Rehabilitación integral',
  'Espera resolución social',
  'Espera resolución quirúrgica',
  'Completar estudio',
  'Buen morir',
  'Capacidad diagnóstica',
  'Retorno hospital de origen',
]

/**
 * Genera un expediente de Solicitud de Traslado idéntico al estándar oficial Portal Mi SSVQ - GESCAS.
 */
export function generarDossierGESCAS(
  nombrePaciente: string,
  arquetipo: DefinicionArquetipoClinico,
  cudyr: CategoriaCUDYR,
  patogenoIaas?: string,
): SolicitudTrasladoSintetica {
  const folio = Math.floor(Math.random() * 800) + 15700
  const esCasoCanonicoHugo = arquetipo.id === 'geriatrico-sociosanitario'

  const motivos = arquetipo.motivosTrasladoTipicos || [
    'Continuar tratamiento farmacológico',
    'Continuar curaciones',
  ]

  let descripcion = `PACIENTE CURSA EVOLUCIÓN ESTABLE. SE SOLICITA GESTIÓN DE CAMA EN RED PARA CONTINUIDAD DE TRATAMIENTO ASISTENCIAL.`
  if (esCasoCanonicoHugo) {
    descripcion =
      'COMPLETAR REHABILITACION KINESICA Y CURACIONES DE DERMATITIS PERI OSTOMIA. CASO PRESENTADO EN BASE A REPORTE DE CAMAS PARA LA RED CON EL FIN DE OPTIMIZAR EL RECURSO CAMA'
  }

  const comentarios = esCasoCanonicoHugo
    ? [
        {
          id: `com-${folio}-1`,
          autor: 'María Paulina Jorquera Vásquez',
          cargo: 'Gestora de Camas',
          institucion: 'Hospital de Quilpué',
          texto:
            'Estimada Camila, se presenta caso de paciente que requiere de curaciones y kinesiología. No califica con cuidador para UHD. Paciente no es sociosanitario. Una vez en condiciones de ser egresado, paciente puede retornar a su casa, ya que sus familiares se organizarán para el egreso.\nEn antecedente social no se describe usuario sociosanitario y no requiere de RHB integral, por lo que no califica para HGPT, por lo cual no fue presentado a dicho centro.\nSaludos.',
          fecha: new Date(Date.now() - 3600 * 1000).toISOString(),
          tipo: 'comentario' as const,
        },
        {
          id: `com-${folio}-2`,
          autor: 'María Paulina Jorquera Vásquez',
          cargo: 'Gestora de Camas',
          institucion: 'Hospital de Quilpué',
          texto: 'Resolicitó traslado hacia Hospital de Quintero.',
          fecha: new Date(Date.now() - 3720 * 1000).toISOString(),
          tipo: 'resolicitud' as const,
        },
        {
          id: `com-${folio}-3`,
          autor: 'Camila Maximiliana Vilches Marambio',
          cargo: 'Médico Coordinador / CGR',
          institucion: 'Hospital de Quintero',
          texto:
            'Estimadas, se presenta caso a dra Gandolfo el cual rechaza ya que contamos con el mayor % de casos sociosanitarios como HBC, (29% en el utimo correo enviado por referente) de hecho ahora contamos con un 33% por lo que pasamos la brecha de casos. Por otra parte, se recomienda poder redirigirlo a Hosp. geriatrico la paz de la tarde, esto con el fin de que el usuario esta más cerca de domicilio y pueda realizar su rehabilitación y curaciones. Eso es lo puedo comentar, saludos cordiales.',
          fecha: new Date(Date.now() - 7200 * 1000).toISOString(),
          tipo: 'rechazo' as const,
          causalRechazo: 'No cumplo criterios de inclusión',
        },
      ]
    : [
        {
          id: `com-${folio}-0`,
          autor: 'Admisión Central UEH / CR SAMU',
          cargo: 'Médico Regulador',
          institucion: 'Servicio de Salud Viña del Mar Quillota Petorca',
          texto: `Solicitud de traslado oficial ingresada a la red asistencial para paciente ${nombrePaciente}.`,
          fecha: new Date(Date.now() - 1800 * 1000).toISOString(),
          tipo: 'comentario' as const,
        },
      ]

  const adjuntos = esCasoCanonicoHugo
    ? [
        {
          id: `adj-${folio}-1`,
          nombre: 'Antecedente social.pdf',
          tamanio: '1.8 MB',
          tipoMime: 'application/pdf',
        },
        {
          id: `adj-${folio}-2`,
          nombre: `TRASLADO ${nombrePaciente.toUpperCase()}.docx`,
          tamanio: '420 KB',
          tipoMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        },
      ]
    : [
        {
          id: `adj-${folio}-1`,
          nombre: `EPICRISIS_${nombrePaciente.replace(/\s+/g, '_').toUpperCase()}.pdf`,
          tamanio: '1.2 MB',
          tipoMime: 'application/pdf',
        },
      ]

  const precauciones: ('contacto' | 'gotitas' | 'aire')[] = []
  if (patogenoIaas?.includes('KPC') || patogenoIaas?.includes('SAMR') || patogenoIaas?.includes('Clostridioides')) {
    precauciones.push('contacto')
  }
  if (patogenoIaas?.includes('VRS')) {
    precauciones.push('contacto', 'gotitas')
  }
  if (patogenoIaas?.includes('tuberculosis')) {
    precauciones.push('aire')
  }

  return {
    numeroSolicitud: `#${folio}`,
    folioNumerico: folio,
    ingresadaPor: esCasoCanonicoHugo ? 'Valery Aniluz Díaz Ruiz' : 'Gestor de Camas Red SSVQ',
    ingresadaEn: new Date(Date.now() - 7 * 3600 * 1000).toISOString(),
    estado: esCasoCanonicoHugo ? 'en_gestion' : 'enviada',
    establecimientoOrigen: esCasoCanonicoHugo ? 'Hospital de Quilpué' : 'Hospital Dr. Gustavo Fricke',
    servicioOrigen: esCasoCanonicoHugo ? 'MÉDICO QUIRÚRGICO 2' : 'UNIDAD DE EMERGENCIA ADULTO',
    establecimientoDestino: esCasoCanonicoHugo ? 'Hospital de Quintero' : 'Hospital Provincial Marga Marga',
    servicioDestino: arquetipo.servicioSugerido,
    motivos,
    descripcionClinica: descripcion,
    diagnostico: arquetipo.diagnosticoGlosa,
    especialidad: arquetipo.especialidad,
    cudyr,
    iaas: patogenoIaas || 'Sin aislamientos informados',
    esSociosanitario: arquetipo.esSociosanitario,
    precauciones,
    adjuntos,
    comentariosBitacora: comentarios,
  }
}

