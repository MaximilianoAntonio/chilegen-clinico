# ChileGen Clínico 🇨🇱 🏥

> **Fork Clínico de ChileGen (`0xSS3K/Chile-gen-app`)** para la generación de casos clínicos sintéticos, identidades con validación Módulo 11 (RUN chileno), codificación MINSAL (CIE-10, CUDYR, IAAS) y expedientes de traslado de red (Portal Mi SSVQ / GESCAS / UGCC Ley 19.650).

Diseñado específicamente para desarrolladores, investigadores de salud digital y equipos de QA que necesitan **validar plataformas hospitalarias, sistemas de gestión de camas (como GESCA Integra), HIS/EHR y portales de red asistencial** con datos sintéticos médica y demográficamente coherentes.

---

## Características Principales

1. **Identidad Chilena con Módulo 11 Real**:
   - Generación de RUNs con dígito verificador matemáticamente exacto.
   - Nombres y apellidos comunes en Chile.
   - Distribución de previsión según realidad nacional (Fonasa A, B, C, D, Isapres, Dipreca, Capredena).
   - Comunas y centros de salud de referencia (énfasis en Región de Valparaíso / Red SSVQ-P y Región Metropolitana).

2. **Motor Fisiopatológico por Arquetipos Asistenciales**:
   - **UPC / Crítico Shock**: Shock séptico de foco pulmonar (A41.9, C1 / ESI-1, CUDYR A1, Ley de Urgencia).
   - **Cardiovascular Agudo**: Infarto agudo de miocardio transmural (I21.0, C2 / ESI-2, CUDYR A2, GES/AUGE).
   - **Adulto Quirúrgico**: Apendicitis aguda con peritonitis (K35.8, C2, CUDYR B1).
   - **Medicina Infecciosa**: Neumonía multilobar comunitaria con aislamiento por SAMR (J18.9, C3, CUDYR B2).
   - **Pediátrico Respiratorio**: Bronquiolitis aguda por VRS en lactantes (J21.0, C2, Aislamiento VRS).
   - **Gineco-Obstetricia**: Preeclampsia severa / crisis hipertensiva gestante (O14.1, C2, CUDYR A2).
   - **Geriátrico Sociosanitario (Caso Canónico Hugo Estay #15721)**: PNA bilateral por KPC NDM tratada (N10, CUDYR B1, Aislamiento de contacto).
   - **Rescate UGCC Ley 19.650**: ACV isquémico agudo con rescate extra-red a prestador público.

3. **Expediente de Red Mi SSVQ · GESCAS**:
   - Motivos de traslado oficiales MINSAL (9 opciones con checks).
   - Contador estricto de caracteres (1800 para descripción, 500 para diagnóstico).
   - Bitácora interactiva de negociación entre hospitales (comentarios, resolicitudes y rechazos por brecha sociosanitaria).

4. **Interoperabilidad y Conectividad**:
   - **API REST**: `GET /api/clinical?qty=N&archetype=X&format=json|csv`.
   - **Inyección Directa**: Disparador vía Webhook/POST hacia GESCA Integra (`http://localhost:8080`) o cualquier endpoint hospitalario configurable.
   - **Exportación**: Descarga en formatos JSON y CSV por lotes.

---

## Inicio Rápido

### Requisitos
- Node.js 18+ (recomendado Node 20+)
- npm o pnpm

### Instalación y Ejecución Local
```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo en puerto :3001
npm run dev

# Abrir en el navegador
http://localhost:3001
```

---

## Uso de la API REST

### 1. Obtener 1 caso clínico aleatorio (JSON)
```bash
curl -s http://localhost:3001/api/clinical
```

### 2. Obtener 3 casos pediátricos respiratorios
```bash
curl -s "http://localhost:3001/api/clinical?qty=3&archetype=pediatrico-respiratorio"
```

### 3. Exportar un lote de 10 pacientes en CSV
```bash
curl -s "http://localhost:3001/api/clinical?qty=10&format=csv" -o pacientes.csv
```

---

## Licencia
Licencia MIT. Diseñado para pruebas y desarrollo seguro con datos 100% sintéticos (conforme a Ley 21.719 de Protección de Datos Personales).

