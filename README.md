# ChileGen Clínico

> **Fork Clínico de ChileGen (`0xSS3K/Chile-gen-app`)** para la generación de casos clínicos sintéticos de alta fidelidad, identidades con validación Módulo 11 (RUN chileno e identificadores provisorios IPA/IPE), codificación MINSAL (CIE-10, CUDYR, IAAS, Ley 19.650, GES/AUGE, PRAIS), signos vitales cuantitativos (LOINC), fármacos activos y expedientes de traslado de red (Portal Mi SSVQ / GESCAS / UGCC).

Diseñado específicamente para desarrolladores, investigadores de salud digital y equipos de QA que necesitan **validar plataformas hospitalarias, sistemas de gestión de camas (como GESCA Integra), HIS/EHR y portales de red asistencial** con datos sintéticos médica y demográficamente coherentes.

---

## Características Principales

1. **Identidad Chilena con Módulo 11 Real e Identificadores Provisorios**:
   - Generación de RUNs con dígito verificador matemáticamente exacto.
   - Identificadores Provisorios de Salud (**IPA** e **IPE**) según Circular A15 N° 4 MINSAL / Fonasa para población migrante o neonatos.
   - Soporte de Nombre Social conforme a **Ley 21.120** de Identidad de Género / Circular 21 MINSAL.
   - Cobertura de Gratuidad Universal por Programa **PRAIS** (Ley 19.992 / 19.123).
   - Nombres, apellidos y comunas de referencia nacional (énfasis en Región de Valparaíso / Red SSVQ-P y Región Metropolitana).

2. **Motor Fisiopatológico y Signos Vitales Cuantitativos**:
   - Signos vitales ajustados dinámicamente a la patología:
     - Presión Arterial Sistólica / Diastólica y cálculo matemático estricto de **PAM** (`(2*PAD + PAS)/3`).
     - Frecuencia Cardíaca (FC) y Frecuencia Respiratoria (FR).
     - Saturación de Oxígeno (SpO2) y Fracción Inspirada de Oxígeno (FiO2).
     - Temperatura corporal axilar.
     - Escala de Coma de Glasgow (GCS) y Escala Visual Análoga del Dolor (EVA).
     - Soporte ventilatorio (Espontáneo vs Ventilación Mecánica Invasiva VMI).
   - Terapia farmacológica en curso: dosificación, vías (EV, BIC, VO, SC) e indicaciones clínicas protocolizadas.

3. **11 Arquetipos Asistenciales Representativos de la Red**:
   - **UPC / Crítico Shock**: Shock séptico de foco pulmonar (A41.9, C1 / ESI-1, CUDYR A1, DVA en BIC, VMI).
   - **Cardiovascular Agudo**: Infarto agudo de miocardio transmural (I21.0, C2 / ESI-2, CUDYR A2, GES/AUGE, ICP primaria Fricke).
   - **Adulto Quirúrgico**: Apendicitis aguda con peritonitis (K35.8, C2, CUDYR B1, profilaxis antibiótica).
   - **Medicina Infecciosa**: Neumonía multilobar comunitaria con aislamiento por SAMR (J18.9, C3, CUDYR B2, Vancomicina).
   - **Pediátrico Respiratorio**: Bronquiolitis aguda por VRS en lactantes (J21.0, C2, CNAF, Aislamiento VRS).
   - **Gineco-Obstetricia**: Preeclampsia severa / crisis hipertensiva gestante (O14.1, C2, CUDYR A2, Sulfato de Magnesio).
   - **Traumatología Urgencia**: Fractura expuesta reducida con tutor externo (S82.8, C2, CUDYR B2).
   - **Cuidados Paliativos**: Alivio del dolor oncológico avanzado en HGPT Limache (C16.9, C3, CUDYR A2, infusión continua de morfina).
   - **Geriátrico Sociosanitario (Caso Canónico Hugo Estay #15721)**: PNA bilateral por KPC NDM tratada (N10, CUDYR B1, Aislamiento de contacto).
   - **Rescate UGCC Ley 19.650**: ACV isquémico agudo con rescate extra-red privada a prestador público.

4. **Interoperabilidad HL7 FHIR R4 (Guía Core Chilena CL-Core)**:
   - Bundle de colección con perfiles:
     - `Patient (CL-Core)`: RUN/IPA, extensiones SegundoApellido, PrevisionSalud, NombreSocial, BeneficiarioPrais.
     - `Encounter (CL-Core)`: Prioridad Manchester / ESI y clase de encuentro (urgencia vs hospitalización).
     - `Condition`: Diagnóstico principal con codificación ICD-10 MINSAL.
     - `Observation`: Signos vitales con terminología LOINC oficial (PA `85354-9`, FC `8867-4`, FR `9279-1`, SpO2 `2708-6`, Temp `8310-5`, Glasgow `9269-2`) y evaluación CUDYR.
     - `ServiceRequest`: Expediente formal de traslado interhospitalario con motivos y bitácora clínica.

5. **Distribución Tri-Modal (Web App, API REST y CLI de Consola)**:
   - **Web App**: Interfaz Next.js en puerto `:3001` con diseño dark minimalista, monitor de conectividad con GESCA Integra (:8080) y exportación fidedigna de datos en memoria.
   - **API REST**: Endpoints `/api/clinical` y `/api/inject` con soporte CORS universal y preflight `OPTIONS`.
   - **CLI de Consola**: Comando ejecutable (`npx chilegen-clinico` o `npm run cli`) para pipelines de datos, scripts y terminal interactiva.
   - **Librería TypeScript**: Exportaciones modulares directas desde `@/core`.

---

## Inicio Rápido

### Requisitos
- Node.js 18+ (recomendado Node 20+)
- npm o pnpm

### 1. Interfaz Web (Playground)
```bash
# Instalar dependencias
npm install

# Iniciar servidor en puerto :3001
npm run dev

# Abrir en el navegador
http://localhost:3001
```

### 2. Uso mediante CLI de Terminal
```bash
# Ver ayuda y parámetros
npm run cli -- --help

# Generar 1 caso crítico de shock séptico en formato JSON
npm run cli -- -a critico-shock

# Generar lote de 20 casos en CSV guardados en disco
npm run cli -- -n 20 -f csv -o ./pacientes_urgencia.csv

# Generar un caso pediátrico y exportarlo en HL7 FHIR R4 Bundle
npm run cli -- -a pediatrico-respiratorio -f fhir

# Inyectar paciente directamente en la lista de espera de GESCA Integra
npm run cli -- -a critico-iam --inject http://localhost:8080
```

---

## Uso de la API REST

### 1. Obtener 1 caso clínico aleatorio (JSON)
```bash
curl -s http://localhost:3001/api/clinical
```

### 2. Obtener 3 casos pediátricos respiratorios en HL7 FHIR R4
```bash
curl -s "http://localhost:3001/api/clinical?qty=3&archetype=pediatrico-respiratorio&format=fhir"
```

### 3. Exportar un lote de 10 pacientes en CSV
```bash
curl -s "http://localhost:3001/api/clinical?qty=10&format=csv" -o pacientes.csv
```

---

## Integración con GESCA Integra (`simular_recepcion.ps1`)

En el repositorio hermano `integra`, el script `simular_recepcion.ps1` detecta automáticamente si ChileGen Clínico está corriendo en `http://localhost:3001`:

```powershell
# Ejecutar simulación de admisión consumiendo el motor clínico local
.\scripts\simular_recepcion.ps1 -Modo individual

# Simular ráfaga de colisión o ciclo completo de camas
.\scripts\simular_recepcion.ps1 -Modo rafaga
```

---

## Ejecución de Pruebas Automatizadas

```bash
# Correr suite de 13 pruebas unitarias (Módulo 11, CUDYR, Fisiopatología PAM, FHIR CL-Core, etc.)
npm test

# Compilación de producción
npm run build
```

---

## Licencia
Licencia MIT. Diseñado para pruebas y desarrollo seguro con datos 100% sintéticos (conforme a Ley 21.719 de Protección de Datos Personales).
