#!/usr/bin/env node

/**
 * ChileGen Clínico CLI
 * Generador de Casos Clínicos Sintéticos en Línea de Comandos
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  generarCasoClinico,
  generarLoteCasosClinicos,
  ARQUETIPOS_CLINICOS,
  generarBundleFHIR,
  type CasoClinicoChileno,
} from '../src/core/index'

function printHelp() {
  console.log(`
\x1b[1m\x1b[36mChileGen Clínico CLI v1.0.0\x1b[0m
Generador de Casos Clínicos Sintéticos para el Sistema de Salud Chileno
MINSAL · Fonasa · GES/AUGE · CUDYR · Ley 19.650 · HL7 FHIR R4 CL-Core

\x1b[1mUSO:\x1b[0m
  npx chilegen-clinico [opciones]
  npm run cli -- [opciones]

\x1b[1mOPCIONES:\x1b[0m
  -n, --qty <número>        Cantidad de casos a generar (1-100, default: 1)
  -a, --archetype <id>      ID del arquetipo clínico (ver lista con --list)
  -f, --format <formato>    Formato de salida: json | csv | fhir (default: json)
  -o, --out <archivo>       Guardar salida en un archivo
  -i, --inject <url>        Inyectar caso(s) en backend hospitalario (ej: http://localhost:8080)
  -l, --list                Listar arquetipos clínicos disponibles
  -h, --help                Mostrar esta ayuda

\x1b[1mEJEMPLOS:\x1b[0m
  \x1b[90m# Generar 1 caso crítico de shock en JSON\x1b[0m
  npx chilegen-clinico -a critico-shock

  \x1b[90m# Generar 10 casos en formato CSV y guardarlos en un archivo\x1b[0m
  npx chilegen-clinico -n 10 -f csv -o ./pacientes.csv

  \x1b[90m# Generar un caso pediátrico en HL7 FHIR R4 CL-Core\x1b[0m
  npx chilegen-clinico -a pediatrico-respiratorio -f fhir

  \x1b[90m# Generar un caso e inyectarlo directamente en GESCA Integra\x1b[0m
  npx chilegen-clinico -a critico-iam --inject http://localhost:8080
`)
}

function printArchetypes() {
  console.log(`\n\x1b[1m\x1b[36mArquetipos Clínicos Disponibles en ChileGen:\x1b[0m\n`)
  ARQUETIPOS_CLINICOS.forEach((arq) => {
    console.log(`  \x1b[1m${arq.id.padEnd(26)}\x1b[0m \x1b[33m[${arq.triage} · ${arq.cie10Codigo}]\x1b[0m`)
    console.log(`  \x1b[37m${arq.nombre}\x1b[0m`)
    console.log(`  \x1b[90m${arq.descripcion}\x1b[0m\n`)
  })
}

function convertirACSV(casos: CasoClinicoChileno[]): string {
  const encabezados = [
    'ID', 'RUN', 'RUNLimpio', 'NombreCompleto', 'Sexo', 'Edad', 'Prevision',
    'Comuna', 'Arquetipo', 'CIE10', 'Diagnostico', 'Triage', 'NivelCuidado',
    'CUDYR', 'PresionArterial', 'PAM', 'FC', 'FR', 'SatO2', 'Glasgow', 'DolorEVA',
  ]

  const filas = casos.map((c) => [
    `"${c.id}"`,
    `"${c.run}"`,
    `"${c.runLimpio}"`,
    `"${c.nombreCompleto}"`,
    `"${c.sexo}"`,
    c.edad,
    `"${c.prevision}"`,
    `"${c.comuna}"`,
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
  ])

  return [encabezados.join(';'), ...filas.map((f) => f.join(';'))].join('\r\n')
}

async function inyectarEnIntegra(caso: CasoClinicoChileno, targetUrl: string) {
  const payloadSolicitud = {
    paciente_ref: caso.run,
    episodio_ref: `EP-${Date.now().toString().slice(-5)}`,
    area_destino: caso.servicioSugerido,
    nivel_cuidado: caso.nivelCuidado,
    categorizacion: caso.triage,
    categorizacion_esi: caso.triageEsi,
    diagnostico_cie10: caso.diagnosticoCie10,
  }

  const idempotencyKey = `CLI-${caso.id}-${Date.now()}`

  try {
    const res = await fetch(`${targetUrl}/api/v1/solicitudes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payloadSolicitud),
    })

    if (res.ok) {
      const data = await res.json()
      console.log(`  \x1b[32m✓ Inyectado en ${targetUrl}/api/v1/solicitudes\x1b[0m`)
      console.log(`    Solicitud ID: \x1b[1m${data.solicitud_id || 'OK'}\x1b[0m (t0: ${data.t0 || 'inmutable'})\n`)
    } else {
      const txt = await res.text()
      console.error(`  \x1b[31m✗ Error desde ${targetUrl} (${res.status}): ${txt}\x1b[0m\n`)
    }
  } catch (err) {
    console.error(`  \x1b[31m✗ Error de conexión con ${targetUrl}: ${err instanceof Error ? err.message : String(err)}\x1b[0m\n`)
  }
}

async function main() {
  const args = process.argv.slice(2)

  let qty = 1
  let archetype: string | undefined = undefined
  let format: 'json' | 'csv' | 'fhir' = 'json'
  let outFile: string | undefined = undefined
  let injectUrl: string | undefined = undefined

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--help' || arg === '-h') {
      printHelp()
      process.exit(0)
    }
    if (arg === '--list' || arg === '-l') {
      printArchetypes()
      process.exit(0)
    }
    if (arg === '--qty' || arg === '-n') {
      qty = parseInt(args[++i], 10) || 1
    } else if (arg === '--archetype' || arg === '-a') {
      archetype = args[++i]
    } else if (arg === '--format' || arg === '-f') {
      const f = args[++i]?.toLowerCase()
      if (f === 'csv' || f === 'fhir' || f === 'json') {
        format = f
      }
    } else if (arg === '--out' || arg === '-o') {
      outFile = args[++i]
    } else if (arg === '--inject' || arg === '-i') {
      injectUrl = args[++i] || 'http://localhost:8080'
    }
  }

  const casos = generarLoteCasosClinicos({
    cantidad: qty,
    arquetipoId: archetype,
    incluirDossierRed: true,
  })

  // Inyección HTTP si se solicitó
  if (injectUrl) {
    console.log(`\n\x1b[1mInyectando ${casos.length} caso(s) en ${injectUrl}...\x1b[0m`)
    for (const caso of casos) {
      console.log(`\n→ Paciente: \x1b[1m${caso.nombreCompleto}\x1b[0m (${caso.run}) · ${caso.arquetipoNombre}`)
      await inyectarEnIntegra(caso, injectUrl)
    }
    return
  }

  // Generación de formato de salida
  let salidaTexto = ''
  if (format === 'csv') {
    salidaTexto = convertirACSV(casos)
  } else if (format === 'fhir') {
    const bundles = casos.map((c) => generarBundleFHIR(c))
    const payload = casos.length === 1 ? bundles[0] : {
      resourceType: 'Bundle',
      type: 'batch-response',
      entry: bundles.flatMap((b) => b.entry),
    }
    salidaTexto = JSON.stringify(payload, null, 2)
  } else {
    salidaTexto = JSON.stringify(casos.length === 1 ? casos[0] : casos, null, 2)
  }

  if (outFile) {
    const destino = path.resolve(process.cwd(), outFile)
    fs.writeFileSync(destino, salidaTexto, 'utf-8')
    console.log(`\x1b[32m✓ Generados ${casos.length} caso(s) exitosamente en ${destino}\x1b[0m`)
  } else {
    // Si es solo 1 caso y formato json en terminal interactiva, mostrar un resumen visual primero
    if (casos.length === 1 && format === 'json' && process.stdout.isTTY) {
      const c = casos[0]
      console.log(`
\x1b[1m\x1b[32m✓ Caso Clínico Sintético Generado:\x1b[0m
  \x1b[1mPaciente\x1b[0m        : ${c.nombreCompleto} ${c.nombreSocial ? `(Nombre Social: ${c.nombreSocial})` : ''}
  \x1b[1mRUN\x1b[0m             : \x1b[1m${c.run}\x1b[0m (Limpio: ${c.runLimpio})
  \x1b[1mEdad / Previsión\x1b[0m: ${c.edad} años · ${c.sexo === 'M' ? 'Masculino' : 'Femenino'} · ${c.prevision} ${c.esBeneficiarioPrais ? '(PRAIS)' : ''}
  \x1b[1mArquetipo\x1b[0m       : ${c.arquetipoNombre}
  \x1b[1mDiagnóstico\x1b[0m     : \x1b[33m${c.diagnosticoCie10}\x1b[0m - ${c.diagnosticoGlosa}
  \x1b[1mTriage / Cuidado\x1b[0m: \x1b[31m${c.triage} (${c.triageEsi})\x1b[0m · Nivel ${c.nivelCuidado.toUpperCase()} · CUDYR ${c.cudyr}
  \x1b[1mSignos Vitales\x1b[0m  : PA ${c.signosVitales.presionArterialSistolica}/${c.signosVitales.presionArterialDiastolica} (PAM ${c.signosVitales.presionArterialMedia}) · FC ${c.signosVitales.frecuenciaCardiaca} lpm · SatO2 ${c.signosVitales.saturacionOxigeno}% · GCS ${c.signosVitales.escalaGlasgow}/15
  \x1b[1mServicio Sugerido\x1b[0m: ${c.servicioSugerido}
`)
    } else {
      console.log(salidaTexto)
    }
  }
}

main().catch((err) => {
  console.error('\x1b[31mError fatal en CLI:\x1b[0m', err)
  process.exit(1)
})

