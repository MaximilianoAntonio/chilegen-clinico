import type { SolicitudTrasladoSintetica, CategoriaCUDYR, ComentarioBitacora, AdjuntoClinicoSintetico } from './tipos'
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
] as const

export interface PacienteContextoDossier {
  nombreCompleto: string
  primerNombre?: string
  apellidoPaterno?: string
  sexo?: 'M' | 'F'
  edad?: number
  run?: string
}

interface RutaAsistencialSSVQ {
  origenEstablecimiento: string
  origenServicio: string
  destinoEstablecimiento: string
  destinoServicio: string
}

interface PlantillaNarrativa {
  generarDescripcion: (p: {
    nombre: string
    sexo: 'M' | 'F'
    edad: number
    diagnostico: string
    iaas?: string
  }) => string
  rutasSugeridas: RutaAsistencialSSVQ[]
  motivos: string[]
  generarBitacora: (
    folio: number,
    p: { nombre: string; sexo: 'M' | 'F'; edad: number; diagnostico: string },
    ruta: RutaAsistencialSSVQ,
  ) => ComentarioBitacora[]
  generarAdjuntos: (
    folio: number,
    p: { nombre: string; runLimpio: string },
  ) => AdjuntoClinicoSintetico[]
}

const GESTORES_ORIGEN_POOL = [
  { nombre: 'Enf. Natalia Andrea Carvajal Peña', cargo: 'Gestora de Camas', institucion: 'Hospital Provincial Marga Marga' },
  { nombre: 'Enf. Valentina Paz Henríquez Araya', cargo: 'Gestora de Camas', institucion: 'Hospital de Quilpué' },
  { nombre: 'Dr. Rodrigo Salgado Valenzuela', cargo: 'Médico Urgenciólogo UEH', institucion: 'Hospital Dr. Gustavo Fricke' },
  { nombre: 'Enf. Claudia Patricia Morales Silva', cargo: 'Enlace de Gestión de Camas', institucion: 'Hospital Biprovincial Quillota Petorca' },
  { nombre: 'Dr. Andrés Tapia Montenegro', cargo: 'Médico Residente Urgencia', institucion: 'Hospital Santo Tomás de Limache' },
  { nombre: 'Matr. Francisca Andrea Orellana Cruz', cargo: 'Matrona Coordinadora de Turno', institucion: 'Hospital de Quintero' },
  { nombre: 'Enf. Paulina Abarca Riquelme', cargo: 'Enfermera Coordinadora de Red', institucion: 'Servicio de Salud Viña del Mar Quillota Petorca' },
]

function elegirAleatorio<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

// ─────────────────────────────────────────────────────────────────────────────
// Catálogo de Plantillas Narrativas por Arquetipo
// ─────────────────────────────────────────────────────────────────────────────

const PLANTILLAS_POR_ARQUETIPO: Record<string, PlantillaNarrativa> = {
  'critico-shock': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quintero',
        origenServicio: 'UNIDAD DE EMERGENCIA HOSPITALARIA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Unidad de Cuidados Intensivos (UCI)',
      },
      {
        origenEstablecimiento: 'Hospital Santo Tomás de Limache',
        origenServicio: 'SERVICIO DE URGENCIA ADULTO',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Unidad de Paciente Crítico (UPC)',
      },
      {
        origenEstablecimiento: 'Hospital San Agustín de La Ligua',
        origenServicio: 'URGENCIA GENERAL',
        destinoEstablecimiento: 'Hospital Biprovincial Quillota Petorca',
        destinoServicio: 'Unidad de Cuidados Intensivos (UCI)',
      },
    ],
    motivos: ['Capacidad diagnóstica', 'Continuar tratamiento farmacológico'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, SEXO ${sexo === 'F' ? 'FEMENINO' : 'MASCULINO'}, CURSANDO SHOCK SÉPTICO EN FASE DE RESUCITACIÓN ACTIVA TRAS RESUCITACIÓN CON CRISTALOIDES Y DROGAS VASOACTIVAS (NORADRENALINA A 0.28 MCG/KG/MIN). CONECTADO A VENTILACIÓN MECÁNICA INVASIVA (VMI), PEEP 10, FIO2 0.55, PAFI 185. CUENTA CON ACCESO VENOSO CENTRAL Y LÍNEA ARTERIAL FUNCIONANTE. SE SOLICITA CAMA UCI EN RED POR REQUERIMIENTO DE MONITORIZACIÓN HEMODINÁMICA INVASIVA Y DESTETE DE DVA.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Sebastián Manríquez Soto',
        cargo: 'Médico Regulador',
        institucion: 'CR SAMU SSVQ (131)',
        texto: `Solicitud crítica recepcionada con código rojo. Se coordina móvil medicalizado M1 con médico a bordo para rescate desde ${ruta.origenEstablecimiento}.`,
        fecha: new Date(Date.now() - 3600 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Dr. Carlos Montero H.',
        cargo: 'Jefe UPC',
        institucion: ruta.destinoEstablecimiento,
        texto: `Se evalúa cupo en box UCI. Criterios de ingreso cumplidos. Se solicita confirmar estabilidad gasométrica y parámetros de sedoanalgesia previo al despacho del móvil.`,
        fecha: new Date(Date.now() - 2400 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-3`,
        autor: 'Enf. Referente de Gestión de Camas',
        cargo: 'Referente de Red',
        institucion: 'Dirección SSVQ',
        texto: `Cama UCI reservada formalmente en ${ruta.destinoEstablecimiento}. Móvil SAMU en ruta de origen.`,
        fecha: new Date(Date.now() - 900 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Gases_Arteriales_y_Lactato_${runLimpio}.pdf`, tamanio: '1.1 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Informe_Hemodinamico_Intubacion_${runLimpio}.pdf`, tamanio: '2.4 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Certificado_Ley_19650_Riesgo_Vital_${runLimpio}.pdf`, tamanio: '520 KB', tipoMime: 'application/pdf' },
    ],
  },

  'critico-iam': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital Provincial Marga Marga',
        origenServicio: 'UNIDAD DE EMERGENCIA HOSPITALARIA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Laboratorio de Hemodinamia / UCO',
      },
      {
        origenEstablecimiento: 'Hospital Biprovincial Quillota Petorca',
        origenServicio: 'URGENCIA ADULTO',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Unidad Coronaria (UCO)',
      },
      {
        origenEstablecimiento: 'Hospital de Quilpué',
        origenServicio: 'UNIDAD DE CORTO TIEMPO (UCE)',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Pabellón de Hemodinamia',
      },
    ],
    motivos: ['Capacidad diagnóstica', 'Continuar tratamiento farmacológico'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'MUJER' : 'HOMBRE'}, INGRESA CON CUADRO DE DOLOR TORÁCICO OPRESIVO EVA 9/10 DE 85 MINUTOS DE EVOLUCIÓN CON IRRADIACIÓN A BRAZO IZQUIERDO Y MANDÍBULA. ECG DE INGRESO MUESTRA SUPRADESNIVEL ST DE 4 MM EN DERIVACIONES V1 A V4. SE ADMINISTRA CARGA COMPLETA DE ASPIRINA 300 MG, CLOPIDOGREL 300 MG Y HEPARINA NO FRACCIONADA 5000 UI. SE SOLICITA TRASLADO INMEDIATO PARA ANGIOPLASTIA CORONARIA PERCUTÁNEA (ICP) PRIMARIA DE RESCATE EN RED ASISTENCIAL.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Rodrigo Salgado V.',
        cargo: 'Médico Urgenciólogo',
        institucion: ruta.origenEstablecimiento,
        texto: `Activación Código Infarto Red SSVQ. Paciente dentro de ventana terapéutica para angioplastia primaria. Se adjunta trazado electrocardiográfico de ingreso.`,
        fecha: new Date(Date.now() - 3000 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Dr. Mauricio Pavez G.',
        cargo: 'Cardiólogo Hemodinamista',
        institucion: 'Hospital Dr. Gustavo Fricke',
        texto: `Caso evaluado. Criterio de angioplastia inmediata aceptado. Pabellón de Hemodinamia preparado para recepción directa desde camilla SAMU.`,
        fecha: new Date(Date.now() - 1800 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
      {
        id: `com-${folio}-3`,
        autor: 'Médico Regulador SAMU',
        cargo: 'Regulador Médico',
        institucion: 'CR SAMU 131',
        texto: `Móvil M1 medicalizado con monitor-desfibrilador despachado para traslado prioritario código rojo.`,
        fecha: new Date(Date.now() - 900 * 1000).toISOString(),
        tipo: 'comentario',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Electrocardiograma_12_Derivaciones_${runLimpio}.pdf`, tamanio: '890 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Troponinas_Ultrasensibles_${runLimpio}.pdf`, tamanio: '410 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Ficha_Codigo_Infarto_SSVQ_${runLimpio}.pdf`, tamanio: '620 KB', tipoMime: 'application/pdf' },
    ],
  },

  'pediatrico-respiratorio': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quintero',
        origenServicio: 'URGENCIA PEDIÁTRICA',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Servicio de Pediatría y Neonatología',
      },
      {
        origenEstablecimiento: 'Hospital Santo Tomás de Limache',
        origenServicio: 'SALA PEDIÁTRICA BÁSICA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'UPC Pediátrica',
      },
      {
        origenEstablecimiento: 'Hospital San Agustín de La Ligua',
        origenServicio: 'URGENCIA GENERAL',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Pediatría y Cuidados Medios',
      },
    ],
    motivos: ['Continuar tratamiento farmacológico', 'Capacidad diagnóstica'],
    generarDescripcion: ({ edad }) =>
      `PACIENTE PEDIÁTRICO DE ${edad} ${edad === 1 ? 'AÑO' : 'AÑOS'} CON CUADRO DE 3 DÍAS DE RINORREA Y ALZAS TÉRMICAS QUE EVOLUCIONA CON DIFICULTAD RESPIRATORIA MARCADA, POLIPNEA (FR 56 X MIN), RETRACCIÓN SUBCOSTAL E INTERCOSTAL MODERADA Y ALETEO NASAL. SCORE TAL 8 PUNTOS. PANEL IFI POSITIVO A VIRUS RESPIRATORIO SINCICIAL (VRS). REQUIERE HOSPITALIZACIÓN EN CAMA MEDIA PEDIÁTRICA CON SOPORTE DE CÁNULA NASAL DE ALTO FLUJO (CNAF) Y AISLAMIENTO DE CONTACTO Y GOTITAS.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dra. Andrea Larenas T.',
        cargo: 'Pediatra de Turno',
        institucion: ruta.origenEstablecimiento,
        texto: `Se presenta lactante que no logra estabilizar al aire ambiente ni con aerocámara. Requiere CNAF no disponible en nuestra unidad básica.`,
        fecha: new Date(Date.now() - 4200 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Enf. Katherine Lizana Rivas',
        cargo: 'Enfermera IAAS',
        institucion: ruta.destinoEstablecimiento,
        texto: `Cohorte de aislamiento respiratorio confirmada para VRS en sala 204. Precauciones de contacto y gotitas indicadas para el personal de traslado.`,
        fecha: new Date(Date.now() - 2500 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-3`,
        autor: 'Dr. Claudio Baeza M.',
        cargo: 'Jefe Servicio Pediatría',
        institucion: ruta.destinoEstablecimiento,
        texto: `Cama media pediátrica con equipo CNAF habilitada. Se autoriza traslado con enfermero SAMU de apoyo.`,
        fecha: new Date(Date.now() - 1100 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Panel_Viral_Respiratorio_IFI_${runLimpio}.pdf`, tamanio: '740 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Radiografia_Torax_Pediatrica_${runLimpio}.pdf`, tamanio: '2.8 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Registro_Enfermeria_Score_Tal_${runLimpio}.pdf`, tamanio: '380 KB', tipoMime: 'application/pdf' },
    ],
  },

  'adulto-quirurgico': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quintero',
        origenServicio: 'MÉDICO QUIRÚRGICO DE URGENCIA',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Cirugía Adulto y Pabellón',
      },
      {
        origenEstablecimiento: 'Hospital Santo Tomás de Limache',
        origenServicio: 'URGENCIA ADULTO',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Servicio de Cirugía y Pabellón',
      },
      {
        origenEstablecimiento: 'Hospital de Quilpué',
        origenServicio: 'MÉDICO QUIRÚRGICO 1',
        destinoEstablecimiento: 'Hospital Biprovincial Quillota Petorca',
        destinoServicio: 'Cirugía General y Pabellón',
      },
    ],
    motivos: ['Espera resolución quirúrgica', 'Continuar tratamiento farmacológico'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'FEMENINA' : 'MASCULINO'}, INGRESA CON CUADRO DE DOLOR ABDOMINAL INTENSO EN FOSA ILÍACA DERECHA DE 28 HORAS DE EVOLUCIÓN CON SIGNO DE BLUMBERG POSITIVO, DEFENSA MUSCULAR INVOLUNTARIA Y FIEBRE DE 38.4 °C. ECOGRAFÍA ABDOMINAL CONFIRMA APÉNDICE ENGROSADO DE 13 MM CON COCCIÓN DE GRASA PERICEPAL Y LÍQUIDO LIBRE. EN RÉGIMEN CERO, HIDRATACIÓN ENDOVENOSA Y ANALGESIA REGLADA. SE SOLICITA CAMA Y PABELLÓN QUIRÚRGICO DE URGENCIA.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Francisco Salinas P.',
        cargo: 'Médico Urgenciólogo',
        institucion: ruta.origenEstablecimiento,
        texto: `Paciente con abdomen agudo quirúrgico. Pruebas de coagulación y hemograma en rangos aceptables. Se solicita tabla quirúrgica de urgencia.`,
        fecha: new Date(Date.now() - 3100 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Dr. Hernán Silva B.',
        cargo: 'Cirujano de Guardia',
        institucion: ruta.destinoEstablecimiento,
        texto: `Caso revisado con anestesiología. Se programa apendicectomía laparoscópica en turno de pabellón 2. Cama de postoperatorio intermedio asignada.`,
        fecha: new Date(Date.now() - 1500 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Informe_Ecografia_Abdominal_${runLimpio}.pdf`, tamanio: '1.9 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Hemograma_Pruebas_Coagulacion_${runLimpio}.pdf`, tamanio: '460 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Consentimiento_Quirurgico_${runLimpio}.pdf`, tamanio: '320 KB', tipoMime: 'application/pdf' },
    ],
  },

  'obstetrico-urgencia': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quintero',
        origenServicio: 'MATERNIDAD / URGENCIA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Servicio Gineco-Obstetricia (Maternidad)',
      },
      {
        origenEstablecimiento: 'Hospital Santo Tomás de Limache',
        origenServicio: 'URGENCIA GINECO-OBSTÉTRICA',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Maternidad y Neonatología',
      },
      {
        origenEstablecimiento: 'Hospital de Cabildo',
        origenServicio: 'URGENCIA RURAL',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'UPC Materno-Fetal',
      },
    ],
    motivos: ['Continuar tratamiento farmacológico', 'Capacidad diagnóstica'],
    generarDescripcion: ({ edad }) =>
      `PACIENTE DE ${edad} AÑOS, GESTANTE DE 33 SEMANAS CON EMBARAZO CONTROLADO, CONSULTA POR CEFALEA INTENSA HOLOCRÁNEA, ESCOTOMAS CENTELLEANTES Y EPIGASTRALGIA. REGISTRO TENSIONAL DE INGRESO 175/112 MMHG. SE INICIA PROTOCOLO DE CRISIS HIPERTENSIVA CON LABETALOL EV Y ESQUEMA DE ZUSPAN CON SULFATO DE MAGNESIO ENDOVENOSO. SE SOLICITA TRASLADO URGENTE A MATERNIDAD DE ALTA COMPLEJIDAD CON DISPONIBILIDAD DE UCI NEONATAL POR RIESGO DE INTERRUPCIÓN PREMATURA.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Matr. Francisca Orellana Cruz',
        cargo: 'Matrona Coordinadora',
        institucion: ruta.origenEstablecimiento,
        texto: `Gestante cursando preeclampsia severa. Impregnación de sulfato de magnesio completa sin compromiso de reflejos ni bradipnea. Se requiere cama en centro con UPC neonatal.`,
        fecha: new Date(Date.now() - 3600 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Dr. Alejandro Riquelme C.',
        cargo: 'Residente Gineco-Obstetricia',
        institucion: ruta.destinoEstablecimiento,
        texto: `Caso aceptado. Se habilita box de preparto de alto riesgo con monitor cardiotocográfico continuo. Equipo de Neonatología en conocimiento para recepción.`,
        fecha: new Date(Date.now() - 1700 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Monitoreo_Cardiotocografico_${runLimpio}.pdf`, tamanio: '1.2 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Perfil_Toxemico_Laboratorio_${runLimpio}.pdf`, tamanio: '510 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Hoja_Seguimiento_Sulfato_Magnesio_${runLimpio}.pdf`, tamanio: '390 KB', tipoMime: 'application/pdf' },
    ],
  },

  'geriatrico-sociosanitario': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quilpué',
        origenServicio: 'MÉDICO QUIRÚRGICO 1',
        destinoEstablecimiento: 'Hospital de Quintero',
        destinoServicio: 'Médico Quirúrgico / Cuidados Medios',
      },
      {
        origenEstablecimiento: 'Hospital Provincial Marga Marga',
        origenServicio: 'MÉDICO QUIRÚRGICO 2',
        destinoEstablecimiento: 'Hospital Santo Tomás de Limache',
        destinoServicio: 'Cuidados Básicos y Medios',
      },
      {
        origenEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        origenServicio: 'MEDICINA INTERNA INDIFERENCIADA',
        destinoEstablecimiento: 'Hospital Geriátrico La Paz de la Tarde',
        destinoServicio: 'Rehabilitación Geriátrica Integral',
      },
      {
        origenEstablecimiento: 'Hospital Provincial Marga Marga',
        origenServicio: 'MÉDICO QUIRÚRGICO 1',
        destinoEstablecimiento: 'Hospital de Peñablanca',
        destinoServicio: 'Rehabilitación Integral y Cardiorrespiratoria',
      },
      {
        origenEstablecimiento: 'Hospital Biprovincial Quillota Petorca',
        origenServicio: 'MEDICINA GENERAL',
        destinoEstablecimiento: 'Hospital de Quintero',
        destinoServicio: 'Médico Quirúrgico 2',
      },
    ],
    motivos: ['Continuar tratamiento farmacológico', 'Continuar curaciones', 'Rehabilitación integral'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'ADULTA MAYOR' : 'ADULTO MAYOR'}, CURSANDO PROCESO DE RECUPERACIÓN SUBAGUDA TRAS CUADRO INFECCIOSO COMPLICADO RESUELTO. HEMODINÁMICAMENTE ESTABLE, AFEBRIL, CON TOLERANCIA A VÍA ORAL Y SIN REQUERIMIENTO DE OXIGENOTERAPIA. REQUIERE CONTINUIDAD DE TRATAMIENTO ASISTENCIAL EN RED PARA COMPLETAR TERAPIA FARMACOLÓGICA, PROTOCOLO DE CURACIONES AVANZADAS Y KINESIOLOGÍA MOTORA PREVIO A PLANIFICACIÓN DE EGRESO DEFINITIVO. CASO PRESENTADO PARA OPTIMIZAR RECURSO CAMA EN LA RED ASISTENCIAL SSVQ.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Enf. Paulina Jorquera V.',
        cargo: 'Gestora de Camas',
        institucion: ruta.origenEstablecimiento,
        texto: `Se presenta caso de paciente estable para optimización de recurso cama en red. Cursando día 6 de tratamiento antibiótico. Familiares organizados para el alta una vez completada la rehabilitación motora.`,
        fecha: new Date(Date.now() - 4800 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Enf. Camila Vilches M.',
        cargo: 'Coordinadora de Camas',
        institucion: ruta.destinoEstablecimiento,
        texto: `Caso revisado con equipo clínico de sala. Se evalúa cupo en sala de cuidados medios. Se solicita confirmar informe social y ausencia de requerimiento de cuidador exclusivo para formalizar ingreso.`,
        fecha: new Date(Date.now() - 2800 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-3`,
        autor: 'T.S. Evelyn Soto G.',
        cargo: 'Trabajadora Social Enlace',
        institucion: ruta.origenEstablecimiento,
        texto: `Se adjunta informe social de red de apoyo. Hija principal cuidadora acreditada y comprometida para el egreso domiciliario. Paciente con condiciones para traslado asistido.`,
        fecha: new Date(Date.now() - 1200 * 1000).toISOString(),
        tipo: 'resolicitud',
      },
    ],
    generarAdjuntos: (folio, { runLimpio, nombre }) => [
      { id: `adj-${folio}-1`, nombre: `Informe_Social_Red_Familiar_${runLimpio}.pdf`, tamanio: '1.4 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Evaluacion_Kinesica_${nombre.replace(/\s+/g, '_').toUpperCase()}.pdf`, tamanio: '890 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Protocolo_Curaciones_${runLimpio}.docx`, tamanio: '420 KB', tipoMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    ],
  },

  'trauma-urgencia': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quintero',
        origenServicio: 'URGENCIA GENERAL',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Servicio de Cirugía y Pabellón',
      },
      {
        origenEstablecimiento: 'Hospital Biprovincial Quillota Petorca',
        origenServicio: 'TRAUMATOLOGÍA Y CIRUGÍA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Traumatología de Alta Complejidad',
      },
    ],
    motivos: ['Espera resolución quirúrgica', 'Continuar curaciones'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'FEMENINA' : 'MASCULINO'}, SUFRE ACCIDENTE DE ALTA ENERGÍA CON FRACTURA EXPUESTA GUSTILO-ANDERSON GRADO IIIA DE TIBIA Y PERONÉ DISTAL. REDUCIDA EN URGENCIA CON ASEO QUIRÚRGICO INICIAL Y FIJACIÓN EXTERNA TRANSITORIA. PULSOS DISTALES CONSERVADOS, SIN DÉFICIT NEUROLÓGICO AGUDO. SE DERIVA PARA RESOLUCIÓN QUIRÚRGICA DEFINITIVA CON OSTEOSÍNTESIS INTERNA Y MANEJO EN CAMA DE TRAUMATOLOGÍA.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Matías Soto G.',
        cargo: 'Traumatólogo Residente',
        institucion: ruta.origenEstablecimiento,
        texto: `Se presenta paciente post aseo inicial con tutor biplanar estable. Requiere tabla quirúrgica de osteosíntesis y cama en servicio traumatológico.`,
        fecha: new Date(Date.now() - 3400 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Dr. Jorge Castro L.',
        cargo: 'Jefe Traumatología',
        institucion: ruta.destinoEstablecimiento,
        texto: `Caso aceptado para programación quirúrgica electiva diferida de osteosíntesis con placa anatómica. Se autoriza traslado en ambulancia básica.`,
        fecha: new Date(Date.now() - 1400 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Radiografias_Extremidad_Tutor_${runLimpio}.pdf`, tamanio: '3.6 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Protocolo_Aseo_Quirurgico_${runLimpio}.pdf`, tamanio: '480 KB', tipoMime: 'application/pdf' },
    ],
  },

  'medicina-infeccioso': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital de Quilpué',
        origenServicio: 'MEDICINA INTERNA INDIFERENCIADA',
        destinoEstablecimiento: 'Hospital Santo Tomás de Limache',
        destinoServicio: 'Cuidados Básicos y Medios',
      },
      {
        origenEstablecimiento: 'Hospital Provincial Marga Marga',
        origenServicio: 'MEDICINA ADULTO',
        destinoEstablecimiento: 'Hospital de Quintero',
        destinoServicio: 'Médico Quirúrgico / Cuidados Medios',
      },
    ],
    motivos: ['Continuar tratamiento farmacológico', 'Continuar curaciones'],
    generarDescripcion: ({ edad, sexo, iaas }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'FEMENINA' : 'MASCULINO'}, CURSANDO NEUMONÍA ADQUIRIDA EN LA COMUNIDAD EN TRATAMIENTO ANTIBIÓTICO ENDOVENOSO DIRIGIDO CON VANCOMICINA POR AISLAMIENTO MICROBIOLÓGICO DE ${iaas || 'SAMR'}. HEMODINÁMICAMENTE ESTABLE, AFEBRIL POR MÁS DE 48 HORAS, SATURANDO 96% AL AIRE AMBIENTE. SE SOLICITA CAMA DE DERIVACIÓN EN LA RED CON PRECAUCIÓN DE CONTACTO PARA COMPLETAR CICLO ANTIBIÓTICO EV HASTA EL DÍA 10.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dra. Marcela Vidal O.',
        cargo: 'Médico Internista',
        institucion: ruta.origenEstablecimiento,
        texto: `Paciente con parámetros inflamatorios en franco descenso. Se solicita cama de menor complejidad para optimizar camas de agudos.`,
        fecha: new Date(Date.now() - 4100 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Enf. Katherine Lizana Rivas',
        cargo: 'Enfermera IAAS',
        institucion: ruta.destinoEstablecimiento,
        texto: `Box con aislamiento de contacto habilitado. Se solicita verificar que los niveles plasmáticos de vancomicina estén dentro de rango terapéutico previo al traslado.`,
        fecha: new Date(Date.now() - 2100 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Antibiograma_Cultivo_Bacteriologico_${runLimpio}.pdf`, tamanio: '620 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Cinética_Vancomicina_Laboratorio_${runLimpio}.pdf`, tamanio: '380 KB', tipoMime: 'application/pdf' },
    ],
  },

  'paliativo-alivio-dolor': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        origenServicio: 'ONCOLOGÍA ADULTO',
        destinoEstablecimiento: 'Hospital Geriátrico La Paz de la Tarde',
        destinoServicio: 'Cuidados Paliativos y Alivio del Dolor',
      },
      {
        origenEstablecimiento: 'Hospital Provincial Marga Marga',
        origenServicio: 'MEDICINA INTERNA',
        destinoEstablecimiento: 'Hospital Geriátrico La Paz de la Tarde',
        destinoServicio: 'Cuidados Paliativos',
      },
    ],
    motivos: ['Buen morir', 'Espera resolución social', 'Continuar tratamiento farmacológico'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE DE ${edad} AÑOS, ${sexo === 'F' ? 'FEMENINA' : 'MASCULINO'}, CON ANTECEDENTE DE NEOPLASIA AVANZADA EN PROGRESIÓN FUERA DE ALCANCE TERAPÉUTICO CURATIVO. MANEJO SINTOMÁTICO CON BOMBA DE INFUSIÓN CONTINUA DE MORFINA Y COADYUVANTES PARA CONTROL DE DOLOR TOTAL. SE ACUERDAN OBJETIVOS DE CONFORT, NO REANIMACIÓN (RCE NEGATIVO) Y SEDACIÓN PALIATIVA PROPORCIONADA SI FUERA PRECISO CON LA FAMILIA. SE SOLICITA CAMA DE CUIDADOS PALIATIVOS EN HGPT PARA ACOMPAÑAMIENTO INTEGRAL Y BUEN MORIR.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Tomás Valenzuela N.',
        cargo: 'Médico Paliativista',
        institucion: ruta.origenEstablecimiento,
        texto: `Plan de confort integral consensuado con paciente y familiares directos. Se solicita traslado a unidad especializada para manejo en entorno de tranquilidad y apoyo psicosocial.`,
        fecha: new Date(Date.now() - 5400 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Referente Gestión de Camas HGPT',
        cargo: 'Coordinador de Camas',
        institucion: 'Hospital Geriátrico La Paz de la Tarde',
        texto: `Solicitud aceptada. Cupo habilitado en Unidad de Alivio del Dolor con facilidades para acompañamiento permanente de familiares las 24 horas.`,
        fecha: new Date(Date.now() - 2700 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Informe_Comite_Oncologico_${runLimpio}.pdf`, tamanio: '1.6 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Consentimiento_Cuidados_Paliativos_${runLimpio}.pdf`, tamanio: '530 KB', tipoMime: 'application/pdf' },
    ],
  },

  'rescate-ugcc': {
    rutasSugeridas: [
      {
        origenEstablecimiento: 'Clínica Los Carrera',
        origenServicio: 'SERVICIO DE URGENCIA EXTRA-RED',
        destinoEstablecimiento: 'Hospital Provincial Marga Marga',
        destinoServicio: 'Unidad de Paciente Crítico (UPC)',
      },
      {
        origenEstablecimiento: 'Clínica Ciudad del Mar',
        origenServicio: 'UNIDAD DE TERAPIA INTENSIVA EXTRA-RED',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Unidad de Paciente Crítico (UPC)',
      },
      {
        origenEstablecimiento: 'Clínica Bupa Reñaca',
        origenServicio: 'URGENCIA PRIVADA',
        destinoEstablecimiento: 'Hospital Dr. Gustavo Fricke',
        destinoServicio: 'Unidad Coronaria (UCO)',
      },
    ],
    motivos: ['Continuar tratamiento farmacológico', 'Capacidad diagnóstica', 'Retorno hospital de origen'],
    generarDescripcion: ({ edad, sexo }) =>
      `PACIENTE BENEFICIARIO FONASA DE ${edad} AÑOS, ${sexo === 'F' ? 'FEMENINA' : 'MASCULINO'}, INGRESADO EN PRESTADOR PRIVADO EXTRA-RED BAJO LEY DE URGENCIA 19.650 POR RIESGO VITAL CERTIFICADO (ACV ISQUÉMICO AGUDO CON HEMIPARESIA FACIO-BRAQUIAL). POSTERIOR A ESTABILIZACIÓN MÉDICA INICIAL Y RESOLUCIÓN DE RIESGO VITAL AGUDO INMEDIATO, EN CONFORMIDAD CON EL D.S. 37/2009 DEL MINSAL, SE SOLICITA RESCATE ASISTIDO A LA RED PÚBLICA SSVQ PARA CONTINUIDAD DE TRATAMIENTO Y REHABILITACIÓN.`,
    generarBitacora: (folio, p, ruta) => [
      {
        id: `com-${folio}-1`,
        autor: 'Dr. Gonzalo Henríquez B.',
        cargo: 'Médico Auditor UGCC',
        institucion: 'Unidad de Gestión Centralizada de Camas (MINSAL)',
        texto: `Notificación de rescate Ley 19.650 validada dentro del plazo normativo de 3 horas. Paciente estabilizado médicamente, apto para traslado asistido a prestador de la red pública de salud.`,
        fecha: new Date(Date.now() - 4000 * 1000).toISOString(),
        tipo: 'comentario',
      },
      {
        id: `com-${folio}-2`,
        autor: 'Referente Gestión de Camas SSVQ',
        cargo: 'Referente de Red',
        institucion: 'Servicio de Salud Viña del Mar Quillota Petorca',
        texto: `Se gestiona cupo en UPC de ${ruta.destinoEstablecimiento}. Móvil SAMU interhospitalario activado para recepción sin copago conforme a normativa vigente.`,
        fecha: new Date(Date.now() - 1900 * 1000).toISOString(),
        tipo: 'aceptacion',
      },
    ],
    generarAdjuntos: (folio, { runLimpio }) => [
      { id: `adj-${folio}-1`, nombre: `Certificado_Ley_19650_Riesgo_Vital_${runLimpio}.pdf`, tamanio: '680 KB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-2`, nombre: `Informe_TAC_Encefalo_Clinica_${runLimpio}.pdf`, tamanio: '3.1 MB', tipoMime: 'application/pdf' },
      { id: `adj-${folio}-3`, nombre: `Resolucion_Notificacion_UGCC_${runLimpio}.pdf`, tamanio: '450 KB', tipoMime: 'application/pdf' },
    ],
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Generador Principal de Dossier GESCAS
// ─────────────────────────────────────────────────────────────────────────────

export function generarDossierGESCAS(
  pacienteInput: string | PacienteContextoDossier,
  arquetipo: DefinicionArquetipoClinico,
  cudyr: CategoriaCUDYR,
  patogenoIaas?: string,
  forzarCanonicoHugo?: boolean,
): SolicitudTrasladoSintetica {
  // 1. Normalizar contexto del paciente
  const p: PacienteContextoDossier =
    typeof pacienteInput === 'string'
      ? {
          nombreCompleto: pacienteInput,
          primerNombre: pacienteInput.split(' ')[0],
          sexo: 'M',
          edad: 65,
          run: '12.345.678-9',
        }
      : pacienteInput

  const nombreCompleto = p.nombreCompleto
  const sexo = p.sexo || 'M'
  const edad = p.edad ?? 65
  const runLimpio = (p.run || '11452889-4').replace(/[^0-9kK]/g, '')

  // 2. Determinar si es el caso canónico estricto de Hugo Estay #15721
  const esCanonicoEstricto =
    forzarCanonicoHugo === true ||
    arquetipo.id === 'canonico-hugo-estay' ||
    nombreCompleto.toLowerCase().includes('hugo estay')

  if (esCanonicoEstricto) {
    const folio = 15721
    return {
      numeroSolicitud: '#15721',
      folioNumerico: folio,
      ingresadaPor: 'Valery Aniluz Díaz Ruiz',
      ingresadaEn: '2026-09-15T04:25:00-03:00',
      estado: 'resolicitada',
      establecimientoOrigen: 'Hospital de Quilpué',
      servicioOrigen: 'MÉDICO QUIRÚRGICO 2',
      establecimientoDestino: 'Hospital de Quintero',
      servicioDestino: 'Médico Quirúrgico 2',
      motivos: [
        'Continuar tratamiento farmacológico',
        'Continuar curaciones',
        'Rehabilitación integral',
      ],
      descripcionClinica:
        'COMPLETAR REHABILITACION KINESICA Y CURACIONES DE DERMATITIS PERI OSTOMIA. CASO PRESENTADO EN BASE A REPORTE DE CAMAS PARA LA RED CON EL FIN DE OPTIMIZAR EL RECURSO CAMA',
      diagnostico: 'PNA BILATERAL POR KPC NDM TRATADA',
      especialidad: 'Urología',
      cudyr: 'B1',
      iaas: 'KPC NDM tratada',
      esSociosanitario: true,
      precauciones: ['contacto'],
      adjuntos: [
        {
          id: `adj-${folio}-1`,
          nombre: 'Antecedente social.pdf',
          tamanio: '1.8 MB',
          tipoMime: 'application/pdf',
        },
        {
          id: `adj-${folio}-2`,
          nombre: `TRASLADO HUGO ESTAY.docx`,
          tamanio: '420 KB',
          tipoMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        },
      ],
      comentariosBitacora: [
        {
          id: `com-${folio}-1`,
          autor: 'María Paulina Jorquera Vásquez',
          cargo: 'Gestora de Camas',
          institucion: 'Hospital de Quilpué',
          texto:
            'Estimada Camila, se presenta caso de paciente que requiere de curaciones y kinesiología. No califica con cuidador para UHD. Paciente no es sociosanitario. Una vez en condiciones de ser egresado, paciente puede retornar a su casa, ya que sus familiares se organizarán para el egreso.\nEn antecedente social no se describe usuario sociosanitario y no requiere de RHB integral, por lo que no califica para HGPT, por lo cual no fue presentado a dicho centro.\nSaludos.',
          fecha: '2026-09-15T10:11:00-03:00',
          tipo: 'comentario',
        },
        {
          id: `com-${folio}-2`,
          autor: 'María Paulina Jorquera Vásquez',
          cargo: 'Gestora de Camas',
          institucion: 'Hospital de Quilpué',
          texto: 'Resolicitó traslado hacia Hospital de Quintero.',
          fecha: '2026-09-15T10:09:00-03:00',
          tipo: 'resolicitud',
        },
        {
          id: `com-${folio}-3`,
          autor: 'Camila Maximiliana Vilches Marambio',
          cargo: 'Médico Coordinador / CGR',
          institucion: 'Hospital de Quintero',
          texto:
            'Estimadas, se presenta caso a dra Gandolfo el cual rechaza ya que contamos con el mayor % de casos sociosanitarios como HBC, (29% en el utimo correo enviado por referente) de hecho ahora contamos con un 33% por lo que pasamos la brecha de casos. Por otra parte, se recomienda poder redirigirlo a Hosp. geriatrico la paz de la tarde, esto con el fin de que el usuario esta más cerca de domicilio y pueda realizar su rehabilitación y curaciones. Eso es lo puedo comentar, saludos cordiales.',
          fecha: '2026-09-15T09:35:00-03:00',
          tipo: 'rechazo',
          causalRechazo: 'No cumplo criterios de inclusión',
        },
      ],
    }
  }

  // 3. Generación Dinámica Contextual basada en el Arquetipo
  const folio = Math.floor(Math.random() * 800) + 15800
  const plantilla = PLANTILLAS_POR_ARQUETIPO[arquetipo.id] || PLANTILLAS_POR_ARQUETIPO['geriatrico-sociosanitario']

  const ruta = elegirAleatorio(plantilla.rutasSugeridas)
  const gestorOrigen = elegirAleatorio(GESTORES_ORIGEN_POOL)

  const descripcion = plantilla.generarDescripcion({
    nombre: nombreCompleto,
    sexo,
    edad,
    diagnostico: arquetipo.diagnosticoGlosa,
    iaas: patogenoIaas,
  })

  const comentarios = plantilla.generarBitacora(folio, { nombre: nombreCompleto, sexo, edad, diagnostico: arquetipo.diagnosticoGlosa }, ruta)
  const adjuntos = plantilla.generarAdjuntos(folio, { nombre: nombreCompleto, runLimpio })

  // Precauciones de aislamiento microbiológico oficiales
  const precauciones: ('contacto' | 'gotitas' | 'aire')[] = []
  if (
    patogenoIaas?.includes('KPC') ||
    patogenoIaas?.includes('SAMR') ||
    patogenoIaas?.includes('Clostridioides') ||
    patogenoIaas?.includes('Pseudomonas')
  ) {
    precauciones.push('contacto')
  }
  if (patogenoIaas?.includes('VRS') || patogenoIaas?.includes('Influenza') || patogenoIaas?.includes('Meningococo')) {
    precauciones.push('contacto', 'gotitas')
  }
  if (patogenoIaas?.includes('tuberculosis') || patogenoIaas?.includes('Varicela')) {
    precauciones.push('aire')
  }

  // Estado dinámico
  const estadosPosibles: ('en_gestion' | 'enviada' | 'aceptada' | 'resolicitada')[] = [
    'en_gestion',
    'enviada',
    'aceptada',
    'resolicitada',
  ]
  const estado = comentarios.some((c) => c.tipo === 'aceptacion')
    ? 'aceptada'
    : comentarios.some((c) => c.tipo === 'resolicitud')
    ? 'resolicitada'
    : elegirAleatorio(estadosPosibles)

  return {
    numeroSolicitud: `#${folio}`,
    folioNumerico: folio,
    ingresadaPor: gestorOrigen.nombre,
    ingresadaEn: new Date(Date.now() - Math.floor(Math.random() * 12 + 2) * 3600 * 1000).toISOString(),
    estado,
    establecimientoOrigen: ruta.origenEstablecimiento,
    servicioOrigen: ruta.origenServicio,
    establecimientoDestino: ruta.destinoEstablecimiento,
    servicioDestino: ruta.destinoServicio,
    motivos: arquetipo.motivosTrasladoTipicos || plantilla.motivos,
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
