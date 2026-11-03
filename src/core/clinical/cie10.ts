export interface ItemCIE10 {
  codigo: string
  glosa: string
  especialidad: string
  servicioRecomendado: string
  esGes: boolean
  esLeyUrgenciaTipica: boolean
}

export const CATALOGO_CIE10: ItemCIE10[] = [
  // Cuidados Críticos / Shock / Cardiología
  {
    codigo: 'A41.9',
    glosa: 'Shock séptico de foco no especificado con falla multiorgánica',
    especialidad: 'Medicina Intensiva',
    servicioRecomendado: 'Unidad de Cuidados Intensivos (UCI)',
    esGes: false,
    esLeyUrgenciaTipica: true,
  },
  {
    codigo: 'I21.0',
    glosa: 'Infarto agudo del miocardio transmural de la pared anterior',
    especialidad: 'Cardiología',
    servicioRecomendado: 'Unidad de Tratamiento Intermedio (UTI)',
    esGes: true,
    esLeyUrgenciaTipica: true,
  },
  {
    codigo: 'I63.9',
    glosa: 'Infarto cerebral isquémico agudo no especificado en evolución',
    especialidad: 'Neurología / UPC',
    servicioRecomendado: 'Unidad de Paciente Crítico (UPC)',
    esGes: true,
    esLeyUrgenciaTipica: true,
  },
  {
    codigo: 'T07',
    glosa: 'Traumatismos múltiples de alta energía con compromiso hemodinámico',
    especialidad: 'Traumatología / Urgencia',
    servicioRecomendado: 'Unidad de Cuidados Intensivos (UCI)',
    esGes: true,
    esLeyUrgenciaTipica: true,
  },

  // Quirúrgico Adulto
  {
    codigo: 'K35.8',
    glosa: 'Apendicitis aguda con peritonitis localizada en preparación para pabellón',
    especialidad: 'Cirugía General',
    servicioRecomendado: 'Cirugía Adulto',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'K80.0',
    glosa: 'Colecistitis aguda litiásica con dolor refractario',
    especialidad: 'Cirugía General',
    servicioRecomendado: 'Cirugía Adulto',
    esGes: true,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'S72.0',
    glosa: 'Fractura de cuello de fémur en adulto mayor (GES)',
    especialidad: 'Traumatología',
    servicioRecomendado: 'Traumatología y Ortopedia',
    esGes: true,
    esLeyUrgenciaTipica: false,
  },

  // Urología / Red SSVQ Caso Canónico
  {
    codigo: 'N10',
    glosa: 'PNA BILATERAL POR KPC NDM TRATADA',
    especialidad: 'Urología',
    servicioRecomendado: 'Médico Quirúrgico 2',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },

  // Medicina Interna / Respiratorio / Infeccioso
  {
    codigo: 'J18.9',
    glosa: 'Neumonía adquirida en la comunidad grave con insuficiencia respiratoria',
    especialidad: 'Medicina Interna',
    servicioRecomendado: 'Medicina Interna',
    esGes: true,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'A04.7',
    glosa: 'Enterocolitis por Clostridioides difficile con requerimiento de aislamiento de contacto',
    especialidad: 'Infectología',
    servicioRecomendado: 'Medicina Aislamiento',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'E10.1',
    glosa: 'Cetoacidosis diabética severa sin coma',
    especialidad: 'Medicina Interna',
    servicioRecomendado: 'Unidad de Tratamiento Intermedio (UTI)',
    esGes: true,
    esLeyUrgenciaTipica: true,
  },

  // Pediátrico / Neonatal
  {
    codigo: 'J21.0',
    glosa: 'Bronquiolitis aguda debida a virus respiratorio sincicial (VRS) con apremio respiratorio',
    especialidad: 'Pediatría',
    servicioRecomendado: 'Servicio de Pediatría y Neonatología',
    esGes: false,
    esLeyUrgenciaTipica: true,
  },
  {
    codigo: 'J20.9',
    glosa: 'Bronquitis aguda con síndrome bronquial obstructivo moderado a severo',
    especialidad: 'Pediatría',
    servicioRecomendado: 'Pediatría Básica / Media',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'P59.9',
    glosa: 'Ictericia neonatal no especificada en fototerapia intensiva',
    especialidad: 'Neonatología',
    servicioRecomendado: 'Neonatología Intermedia',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },

  // Obstetricia / Maternidad
  {
    codigo: 'O14.1',
    glosa: 'Preeclampsia severa con crisis hipertensiva y proteinuria significativa',
    especialidad: 'Gineco-Obstetricia',
    servicioRecomendado: 'Servicio Gineco-Obstetricia (Maternidad)',
    esGes: false,
    esLeyUrgenciaTipica: true,
  },
  {
    codigo: 'O60.1',
    glosa: 'Trabajo de parto prematuro con dinámica uterina activa a las 33 semanas',
    especialidad: 'Gineco-Obstetricia',
    servicioRecomendado: 'Maternidad y Prepartos',
    esGes: false,
    esLeyUrgenciaTipica: true,
  },

  // Geriátrico / Sociosanitario / Rehabilitación
  {
    codigo: 'I69.3',
    glosa: 'Secuelas de enfermedad cerebrovascular con compromiso motor y afasia motora',
    especialidad: 'Geriatría / Rehabilitación',
    servicioRecomendado: 'Hospital de Quintero / HGPT',
    esGes: true,
    esLeyUrgenciaTipica: false,
  },
  {
    codigo: 'L89.3',
    glosa: 'Úlcera por presión en etapa 3 y 4 con requerimiento de curaciones avanzadas',
    especialidad: 'Dermatología / Curaciones',
    servicioRecomendado: 'Cuidados Medios y Retorno de Origen',
    esGes: false,
    esLeyUrgenciaTipica: false,
  },
]

