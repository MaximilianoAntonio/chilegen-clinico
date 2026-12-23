import { NextResponse } from 'next/server'
import { generarLoteCasosClinicos, ARQUETIPOS_CLINICOS } from '@/core/clinical/generador'
import { generarBundleFHIR } from '@/core/clinical/fhir'
import { generarMensajeHL7v2 } from '@/core/clinical/hl7v2'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key, X-Idempotency-Key',
    },
  })
}

function convertirACSV(casos: CasoClinicoChileno[]): string {
  const encabezados = [
    'ID',
    'RUN',
    'RUNLimpio',
    'TipoIdentificador',
    'NombreCompleto',
    'NombreSocial',
    'Sexo',
    'Edad',
    'Prevision',
    'BeneficiarioPRAIS',
    'Comuna',
    'Telefono',
    'Arquetipo',
    'CIE10',
    'Diagnostico',
    'Triage',
    'NivelCuidado',
    'CUDYR',
    'PresionArterial',
    'PAM',
    'FrecuenciaCardiaca',
    'FrecuenciaRespiratoria',
    'SatO2',
    'Glasgow',
    'DolorEVA',
    'Aislamiento',
    'Sociosanitario',
    'LeyUrgencia',
  ]

  const filas = casos.map((c) => [
    `"${c.id}"`,
    `"${c.run}"`,
    `"${c.runLimpio}"`,
    `"${c.tipoIdentificador}"`,
    `"${c.nombreCompleto}"`,
    `"${c.nombreSocial || ''}"`,
    `"${c.sexo}"`,
    c.edad,
    `"${c.prevision}"`,
    c.esBeneficiarioPrais ? 'SI' : 'NO',
    `"${c.comuna}"`,
    `"${c.telefono}"`,
    `"${c.arquetipoId}"`,
    `"${c.diagnosticoCie10}"`,
    `"${c.diagnosticoGlosa.replace(/"/g, '""')}"`,
    `"${c.triage}"`,
    `"${c.nivelCuidado}"`,
    `"${c.cudyr}"`,
    `"${c.signosVitales?.presionArterialSistolica ?? ''}/${c.signosVitales?.presionArterialDiastolica ?? ''}"`,
    c.signosVitales?.presionArterialMedia ?? '',
    c.signosVitales?.frecuenciaCardiaca ?? '',
    c.signosVitales?.frecuenciaRespiratoria ?? '',
    c.signosVitales?.saturacionOxigeno ?? '',
    c.signosVitales?.escalaGlasgow ?? '',
    c.signosVitales?.escalaDolorEva ?? '',
    `"${c.aislamiento.patogeno || 'No'}"`,
    c.esSociosanitario ? 'SI' : 'NO',
    c.esLeyUrgencia19650 ? 'SI' : 'NO',
  ])

  return [encabezados.join(';'), ...filas.map((f) => f.join(';'))].join('\r\n')
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const qtyStr = searchParams.get('qty') || searchParams.get('cantidad') || '1'
  const archetype = searchParams.get('archetype') || searchParams.get('arquetipo') || undefined
  const format = searchParams.get('format') || 'json'
  const comuna = searchParams.get('comuna') || undefined
  const prevision = (searchParams.get('prevision') as 'fonasa' | 'isapre' | 'todas') || undefined

  const cantidad = Math.max(1, Math.min(parseInt(qtyStr, 10) || 1, 100))

  const casos = generarLoteCasosClinicos({
    cantidad,
    arquetipoId: archetype,
    comuna,
    prevision,
    incluirDossierRed: true,
  })

  if (format === 'csv') {
    const csvContent = convertirACSV(casos)
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="casos_clinicos_chilegen_${Date.now()}.csv"`,
      },
    })
  }

  if (format === 'fhir') {
    const fhirBundles = casos.map((c) => generarBundleFHIR(c))
    const payload = casos.length === 1 ? fhirBundles[0] : {
      resourceType: 'Bundle',
      type: 'batch-response',
      entry: fhirBundles.flatMap((b) => b.entry),
    }

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/fhir+json; charset=utf-8',
        'Content-Disposition': `attachment; filename="casos_fhir_minsal_${Date.now()}.json"`,
      },
    })
  }

  if (format === 'hl7v2' || format === 'hl7') {
    const mensajesHl7 = casos.map((c) => generarMensajeHL7v2(c, 'A01')).join('\r\n\r\n')
    return new NextResponse(mensajesHl7, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="mensajes_hl7v2_${Date.now()}.hl7"`,
      },
    })
  }

  return NextResponse.json({
    success: true,
    total: casos.length,
    arquetiposDisponibles: ARQUETIPOS_CLINICOS.map((a) => ({ id: a.id, nombre: a.nombre })),
    data: casos,
  })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const cantidad = Math.max(1, Math.min(body.cantidad || 1, 100))
    const casos = generarLoteCasosClinicos({
      cantidad,
      arquetipoId: body.arquetipoId,
      comuna: body.comuna,
      sexo: body.sexo,
      edadMin: body.edadMin,
      edadMax: body.edadMax,
      prevision: body.prevision,
      tipoIdentificador: body.tipoIdentificador,
      esBeneficiarioPrais: body.esBeneficiarioPrais,
      incluirDossierRed: body.incluirDossierRed ?? true,
    })

    return NextResponse.json({
      success: true,
      total: casos.length,
      data: casos,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Parámetros inválidos en el cuerpo JSON' },
      { status: 400 },
    )
  }
}
