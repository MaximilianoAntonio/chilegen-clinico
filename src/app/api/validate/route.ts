import { NextResponse } from 'next/server'
import { validarMensajeHL7 } from '@/core/clinical/validador'

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    },
  })
}

/**
 * Endpoint de Validación de Interoperabilidad HL7 (FHIR R4 CL-Core y HL7 v2.x ER7).
 *
 * Acepta JSON:
 * {
 *   "mensaje": string | object,
 *   "formato": "hl7-v2" | "fhir-r4" | "auto"
 * }
 *
 * Retorna diagnóstico de conformidad, reglas aplicadas y validez de identidad Módulo 11.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body || (!body.mensaje && !body.content && !body.data)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cuerpo de solicitud inválido. Debe proporcionar el campo "mensaje" con la cadena HL7 v2 o el recurso JSON FHIR.',
        },
        {
          status: 400,
          headers: { 'Access-Control-Allow-Origin': '*' },
        }
      )
    }

    const contenido = body.mensaje ?? body.content ?? body.data
    const formatoSolicitado = body.formato === 'hl7-v2' || body.formato === 'fhir-r4' ? body.formato : undefined

    const diagnostico = validarMensajeHL7(contenido, formatoSolicitado)

    return NextResponse.json(
      {
        success: true,
        valido: diagnostico.valido,
        diagnostico,
      },
      {
        status: diagnostico.valido ? 200 : 422,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8',
        },
      }
    )
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Error procesando solicitud de validación',
      },
      {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
      }
    )
  }
}

