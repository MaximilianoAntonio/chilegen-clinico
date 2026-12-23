# ChileGen Clínico: Generador de Casos Clínicos Sintéticos y Suite de Validación HL7

> **100 % Datos Sintéticos (0 % PHI real):** Generador abierto de casos clínicos sintéticos y validador dual **HL7 FHIR R4 (Guía Core Chilena CL-Core MINSAL)** y **HL7 v2.5.1 (ADT^A01 / ADT^A08)** con verificación matemática **Módulo 11** (RUN chileno e identificadores provisorios IPA/IPE), codificación pública MINSAL (`CIE-10`, `CUDYR`, `IAAS`, Ley N° 19.650, GES/AUGE, PRAIS, Ley N° 21.120 de nombre social) y paneles vitales `LOINC`. Calibrado exclusivamente con reglas y catálogos normativos públicos de Chile, sin utilizar microdatos hospitalarios reales.

Diseñado como herramienta abierta bajo **Licencia MIT** para desarrolladores, estudiantes de ingeniería biomédica, investigadores de salud digital, comités de interoperabilidad y equipos de QA que necesiten **probar y validar sistemas clínicos, gestores de camas, HIS/EHR y portales asistenciales en Chile** sin exponer datos reales de pacientes (Ley N° 21.719).

---

## Capacidades Principales

```mermaid
flowchart LR
    A["Entrada: Caso Clínico / Archivo / Mensaje"] --> B["Motor de Validación HL7 Dual"]
    B --> C["Validador Sintáctico & Módulo 11"]
    B --> D["Validador Perfiles MINSAL CL-Core"]
    B --> E["Validador HL7 v2.5.1 ER7"]
    C & D & E --> F["Dictamen de Conformidad en Tiempo Real"]
    F --> G["Inyección Verificada a Red Asistencial (HPMM / Integra / UGCC)"]
```

### 1. Suite Dual de Validación HL7
- **HL7 FHIR R4 (Guía Core Chilena CL-Core MINSAL)**:
  - `Patient (CorePacienteCl)`: validación de RUN/IPA/IPE con Módulo 11 estricto, extensiones `PrevisionSalud`, `SegundoApellido`, `NombreSocial` (Ley 21.120) y `BeneficiarioPrais`.
  - `Encounter`: clase de atención y categorización de urgencia Manchester C1–C5 / ESI.
  - `Condition`: diagnóstico principal con codificación oficial CIE-10.
  - `Observation`: paneles LOINC de signos vitales (PA media/sistólica/diastólica, FC, FR, SpO2, temperatura, Glasgow) y puntaje CUDYR.
  - `ServiceRequest`: solicitud formal de traslado de red interhospitalaria.
- **HL7 v2.5.1 (Mensajería ER7 Hospitalaria ADT^A01 / ADT^A08)**:
  - Delimitadores canónicos `|^~\&|`, segmentos obligatorios `MSH`, `EVN`, `PID`, `PV1`, `DG1` y `OBX`.
  - Validación del identificador `PID-3` contra el algoritmo Módulo 11.
  - Estructuración de datos asistenciales para integración con HIS, LIS y sistemas de camas.

### 2. Validador Visual Ligero en el Navegador
- Editor monoespaciado en tiempo real con selector de estándar (`FHIR R4` vs `HL7 v2.5.1`).
- Acciones rápidas: *Cargar Caso Clínico Actual*, *Cargar Ejemplo Conforme*, *Cargar Caso con Error (Test Módulo 11)* y *Limpiar*.
- Diagnóstico instantáneo con badges de estado (Válido / Advertencias / Errores), conteo de reglas analizadas y desglose detallado de hallazgos con número de línea.

### 3. Motor Demográfico y Fisiopatológico Clínico
- 11 arquetipos clínicos con coherencia médica y hemodinámica:
  - Shock Séptico (C1, VMI, DVA en BIC).
  - Infarto Agudo de Miocardio (C2, ICP primaria).
  - Apendicitis Aguda con Peritonitis (C2, profilaxis quirúrgica).
  - Neumonía SAMR con aislamiento de contacto (C3).
  - Bronquiolitis por VRS Pediátrico (C2, CNAF).
  - Preeclampsia severa / Crisis hipertensiva gestante (C2).
  - Fractura expuesta con tutor externo (C2).
  - Cuidados Paliativos Oncológicos (C3, BIC morfina).
  - Caso Canónico Hugo Estay (#15721, PNA por KPC NDM).
  - Rescate UGCC Ley 19.650 (ACV agudo).

---

## Inicio Rápido

### Requisitos
- Node.js 18+ (recomendado Node 20+)
- npm o pnpm

### 1. Clonar y Ejecutar la Plataforma Web
```bash
# Clonar el repositorio
git clone https://github.com/MaximilianoAntonio/chilegen-clinico.git
cd chilegen-clinico

# Instalar dependencias
npm install

# Iniciar servidor en puerto :3001
npm run dev

# Abrir en el navegador
http://localhost:3001
```

La plataforma presenta en una única pantalla minimalista:
1. **Generador Clínico**: síntesis de casos con arquetipos, controles de edad y previsión.
2. **Visor Clínico Integral**: parámetros vitales, fármacos, CUDYR y traslado de red.
3. **Inyección Asistencial Directa**: envío verificado a GESCA Integra (:8080).
4. **Validador HL7 en Vivo**: estudio de validación de conformidad y comprobación Módulo 11.
5. **Exportador Multiformato**: descarga en JSON, CSV y FHIR Bundle.

---

## API REST & Interoperabilidad

La especificación formal de la API se encuentra disponible en formato OpenAPI 3.0 en:
[`docs/openapi-chilegen.yaml`](./docs/openapi-chilegen.yaml).

### 1. Validar Mensajes HL7 (`POST /api/validate`)
Permite a cualquier sistema externo someter sus cargas HL7 a validación:

```bash
# Validar un mensaje HL7 v2
curl -X POST http://localhost:3001/api/validate \
  -H "Content-Type: application/json" \
  -d '{
    "mensaje": "MSH|^~\\&|CHILEGEN|SSVQ|INTEGRA|HPMM|20261104120000||ADT^A01^ADT_A01|MSG-01|P|2.5.1\\r\\nPID|1||14285714-3^^^MINSAL^RUT||GONZALEZ^JUAN||19800512|M\\r\\nPV1|1|I|URGENCIA",
    "formato": "hl7-v2"
  }'
```

**Respuesta HTTP 200 (Válido):**
```json
{
  "success": true,
  "valido": true,
  "diagnostico": {
    "valido": true,
    "formato": "hl7-v2",
    "resumen": "Mensaje HL7 v2 totalmente comprobado. Sintaxis canónica correcta e identidad 14285714-3 validada.",
    "errores": [],
    "detalles": {
      "identidadVerificada": true,
      "runDetectado": "14285714-3",
      "normativasCumplidas": [
        "HL7 v2.5.1",
        "Identidad Chilena RUN (Módulo 11 Registro Civil)"
      ],
      "conteoReglasVerificadas": 9
    }
  }
}
```

### 2. Generar Casos Sintéticos (`GET /api/clinical`)
```bash
# 1 caso aleatorio en JSON
curl -s http://localhost:3001/api/clinical

# 1 caso crítico en HL7 FHIR R4 Bundle
curl -s "http://localhost:3001/api/clinical?archetype=critico-shock&format=fhir"

# 1 caso en HL7 v2.5.1 ER7
curl -s "http://localhost:3001/api/clinical?archetype=critico-iam&format=hl7v2"

# 10 casos en CSV para hojas de cálculo
curl -s "http://localhost:3001/api/clinical?qty=10&format=csv" -o casos.csv
```

### 3. Inyectar Paciente a Sistema Asistencial (`POST /api/inject`)
Transmite el caso al sistema de admisión y censo hospitalario:
```bash
curl -X POST http://localhost:3001/api/inject \
  -H "Content-Type: application/json" \
  -d '{
    "caso": { ... },
    "targetUrl": "http://localhost:8080"
  }'
```

---

## Uso de la CLI de Consola

```bash
# Ayuda y opciones
npx tsx bin/cli.ts --help

# Generar 1 caso en HL7 FHIR R4
npx tsx bin/cli.ts -a critico-shock -f fhir

# Exportar 20 casos en CSV a archivo local
npx tsx bin/cli.ts -n 20 -f csv -o ./urgencias_ssvq.csv

# Inyectar caso directamente a GESCA Integra (:8080)
npx tsx bin/cli.ts -a critico-iam --inject http://localhost:8080
```

---

## Pruebas Automatizadas

```bash
# Correr suite de 18 pruebas unitarias (Módulo 11, HL7 v2, FHIR CL-Core, Validador, etc.)
npm test

# Compilar para producción (Next.js)
npm run build
```

---

## Licencia
[Licencia MIT](./LICENSE) (c) 2026 Maximiliano Antonio Gaete Pizarro. Herramienta abierta orientada a pruebas técnicas, docencia y validación de interoperabilidad clínica en Chile con datos 100 % sintéticos (0 % PHI real).
