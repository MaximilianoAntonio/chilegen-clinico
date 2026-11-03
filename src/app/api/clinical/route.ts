import { NextResponse } from 'next/server'
import { generarLoteCasosClinicos, ARQUETIPOS_CLINICOS } from '@/core/clinical/generador'
import { generarBundleFHIR } from '@/core/clinical/fhir'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'

function convertirACSV(casos: CasoClinicoChileno[]): string {
  const encabezados = [
    'ID',
    'RUN',
    'NombreCompleto',
    'Sexo',
    'Edad',
    'Prevision',
    'Comuna',
    'Telefono',
    'Arquetipo',
    'CIE10',
    'Diagnostico',
    'Triage',
    'NivelCuidado',
    'CUDYR',
    'Aislamiento',
    'Sociosanitario',
    'LeyUrgencia',
  ]

  const filas = casos.map((c) => [
    `"${c.id}"`,
    `"${c.run}"`,
    `"${c.nombreCompleto}"`,
    `"${c.sexo}"`,
    c.edad,
    `"${c.prevision}"`,
    `"${c.comuna}"`,
    `"${c.telefono}"`,
    `"${c.arquetipoId}"`,
    `"${c.diagnosticoCie10}"`,
    `"${c.diagnosticoGlosa.replace(/"/g, '""')}"`,
    `"${c.triage}"`,
    `"${c.nivelCuidado}"`,
    `"${c.cudyr}"`,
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

