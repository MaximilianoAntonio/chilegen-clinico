import { NextResponse } from 'next/server'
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

/**
 * Health check para comprobar conectividad con el backend de GESCA Integra.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const targetUrl = searchParams.get('targetUrl') || 'http://localhost:8080'

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 2000)

    const res = await fetch(`${targetUrl}/api/v1/censo`, {
      method: 'GET',
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    return NextResponse.json({
      online: res.ok || res.status < 500,
      status: res.status,
      targetUrl,
    })
  } catch {
    return NextResponse.json({
      online: false,
      status: 0,
      targetUrl,
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const caso: CasoClinicoChileno = body.caso
    const targetUrl = body.targetUrl || 'http://localhost:8080'

    if (!caso || !caso.run) {
      return NextResponse.json(
        { success: false, error: 'Se requiere un objeto CasoClinicoChileno válido' },
        { status: 400 },
      )
    }

    // 1. Inyectar solicitud de cama en GESCA Integra
    const payloadSolicitud = {
      paciente_ref: caso.run,
      episodio_ref: `EP-${Date.now().toString().slice(-5)}`,
      area_destino: caso.servicioSugerido,
      nivel_cuidado: caso.nivelCuidado,
      categorizacion: caso.triage,
      categorizacion_esi: caso.triageEsi,
      diagnostico_cie10: caso.diagnosticoCie10,
    }

    const idempotencyKey = `CHILEGEN-${caso.id}-${Date.now()}`

    const resSolicitud = await fetch(`${targetUrl}/api/v1/solicitudes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payloadSolicitud),
    })

    if (!resSolicitud.ok) {
      const errText = await resSolicitud.text()
      return NextResponse.json(
        {
          success: false,
          error: `Error desde GESCA Integra (${resSolicitud.status}): ${errText}`,
        },
        { status: resSolicitud.status },
      )
    }

    const dataSolicitud = await resSolicitud.json()

    // 2. Si es rescate o traslado de red, inyectar también en /api/v1/rescates
    let dataRescate = null
    if (caso.canal === 'rescate') {
      try {
        const payloadRescate = {
          run_paciente: caso.run,
          centro_origen: caso.trasladoRed?.establecimientoOrigen || 'Hospital de Quilpué',
          nivel_cuidado: caso.nivelCuidado,
          medico_regulador: caso.trasladoRed?.ingresadaPor || 'CR SAMU / UGCC',
          id_gestion_ugcc: `UGCC-${Date.now().toString().slice(-6)}`,
          paciente_ref: caso.run,
        }

        const resRescate = await fetch(`${targetUrl}/api/v1/rescates`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': `RESCATE-${idempotencyKey}`,
          },
          body: JSON.stringify(payloadRescate),
        })

        if (resRescate.ok) {
          dataRescate = await resRescate.json()
        }
      } catch (e) {
        console.warn('Inyección secundaria en rescates opcional:', e)
      }
    }

    return NextResponse.json({
      success: true,
      mensaje: `Paciente ${caso.nombreCompleto} (${caso.run}) inyectado exitosamente en GESCA Integra.`,
      solicitud: dataSolicitud,
      rescate: dataRescate,
      targetUrl,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Error al conectar con la plataforma web de destino',
      },
      { status: 500 },
    )
  }
}
