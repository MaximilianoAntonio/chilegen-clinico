import type { SignosVitalesSinteticos, FarmacoActivo } from './tipos'

/**
 * Genera signos vitales y tratamientos farmacológicos coherentes con la fisiopatología
 * de cada arquetipo clínico y edad del paciente.
 */
export function generarFisiopatologia(
  arquetipoId: string,
  edad: number,
  esCanonicoHugo = false,
): {
  signosVitales: SignosVitalesSinteticos
  farmacosActivos: FarmacoActivo[]
} {
  if (esCanonicoHugo) {
    const pas = 128
    const pad = 76
    return {
      signosVitales: {
        presionArterialSistolica: pas,
        presionArterialDiastolica: pad,
        presionArterialMedia: Math.round((2 * pad + pas) / 3),
        frecuenciaCardiaca: 78,
        frecuenciaRespiratoria: 16,
        saturacionOxigeno: 96,
        temperaturaAxilar: 36.6,
        escalaGlasgow: 15,
        escalaDolorEva: 3,
        fio2Porcentaje: 21,
        ventilacionMecanica: false,
      },
      farmacosActivos: [
        {
          nombre: 'Meropenem',
          dosis: '1g',
          via: 'EV',
          frecuencia: 'cada 8 horas',
          indicacion: 'Tratamiento PNA complicada por KPC-NDM (esquema completado)',
        },
        {
          nombre: 'Paracetamol',
          dosis: '1g',
          via: 'VO',
          frecuencia: 'cada 8 horas SOS',
          indicacion: 'Manejo de dolor peri-ostomía',
        },
        {
          nombre: 'Enoxaparina sódica',
          dosis: '40mg',
          via: 'SC',
          frecuencia: 'cada 24 horas',
          indicacion: 'Tromboprofilaxis por estancia prolongada',
        },
        {
          nombre: 'Apósito hidrocoloide + barrera protectora',
          dosis: '1 unidad',
          via: 'VO', // tópico/cutáneo
          frecuencia: 'según saturación',
          indicacion: 'Curación avanzada por dermatitis peri-ostomía severa',
        },
      ],
    }
  }

  // Generación dinámica según el perfil fisiopatológico
  switch (arquetipoId) {
    case 'critico-shock': {
      const pas = Math.floor(Math.random() * 15) + 70 // 70-85 mmHg
      const pad = Math.floor(Math.random() * 12) + 38 // 38-50 mmHg
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3), // PAM < 65 típica de shock
          frecuenciaCardiaca: Math.floor(Math.random() * 25) + 115, // 115-140 lpm taquicardia
          frecuenciaRespiratoria: Math.floor(Math.random() * 8) + 24, // 24-32 rpm taquipnea
          saturacionOxigeno: Math.floor(Math.random() * 5) + 91, // 91-95% con VMI
          temperaturaAxilar: Number((Math.random() * 1.5 + 38.3).toFixed(1)), // 38.3 - 39.8 °C
          escalaGlasgow: Math.floor(Math.random() * 3) + 9, // 9-11 bajo sedación
          escalaDolorEva: 0, // sedado/intubado
          fio2Porcentaje: 55,
          ventilacionMecanica: true,
        },
        farmacosActivos: [
          {
            nombre: 'Noradrenalina',
            dosis: '0.28 mcg/kg/min',
            via: 'BIC',
            frecuencia: 'infusión continua',
            indicacion: 'Soporte hemodinámico vasoactivo en shock séptico',
          },
          {
            nombre: 'Fentanilo',
            dosis: '100 mcg/h',
            via: 'BIC',
            frecuencia: 'infusión continua',
            indicacion: 'Analgesia y acople a ventilación mecánica invasiva',
          },
          {
            nombre: 'Midazolam',
            dosis: '5 mg/h',
            via: 'BIC',
            frecuencia: 'infusión continua',
            indicacion: 'Sedación profunda RASS -4 para protección pulmonar',
          },
          {
            nombre: 'Ceftriaxona + Vancomicina',
            dosis: '2g EV c/24h + 1g EV c/12h',
            via: 'EV',
            frecuencia: 'horario estricto',
            indicacion: 'Terapia antibiótica empírica de amplio espectro',
          },
        ],
      }
    }

    case 'critico-iam': {
      const pas = Math.floor(Math.random() * 30) + 145 // 145-175 mmHg
      const pad = Math.floor(Math.random() * 20) + 85  // 85-105 mmHg
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 25) + 92, // 92-117 lpm
          frecuenciaRespiratoria: Math.floor(Math.random() * 6) + 20, // 20-26 rpm
          saturacionOxigeno: Math.floor(Math.random() * 4) + 92, // 92-95%
          temperaturaAxilar: Number((Math.random() * 0.6 + 36.4).toFixed(1)),
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 8, // 8-10 dolor opresivo
          fio2Porcentaje: 32, // con cánula nasal
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Aspirina (Ácido Acetilsalicílico)',
            dosis: '300 mg masticable',
            via: 'VO',
            frecuencia: 'dosis de carga única',
            indicacion: 'Antiagregación plaquetaria inmediata por SCACEST',
          },
          {
            nombre: 'Clopidogrel',
            dosis: '300 mg',
            via: 'VO',
            frecuencia: 'dosis de carga pre-angioplastia',
            indicacion: 'Doble antiagregación protocolizada GES',
          },
          {
            nombre: 'Heparina No Fraccionada',
            dosis: '5000 UI bolo + BIC',
            via: 'EV',
            frecuencia: 'infusión continua',
            indicacion: 'Anticoagulación sistémica urgente',
          },
          {
            nombre: 'Atorvastatina',
            dosis: '80 mg',
            via: 'VO',
            frecuencia: 'dosis única',
            indicacion: 'Estabilización de placa ateromatosa',
          },
        ],
      }
    }

    case 'pediatrico-respiratorio': {
      // Lactante / pediátrico: FC normal 110-150, FR 40-60
      const pas = Math.floor(Math.random() * 15) + 85
      const pad = Math.floor(Math.random() * 10) + 48
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 25) + 138, // 138-163 lpm
          frecuenciaRespiratoria: Math.floor(Math.random() * 12) + 48, // 48-60 rpm (apremio)
          saturacionOxigeno: Math.floor(Math.random() * 4) + 90, // 90-93% con CNAF
          temperaturaAxilar: Number((Math.random() * 1.2 + 38.0).toFixed(1)),
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 4, // Llanto / Score FLACC 4-6
          fio2Porcentaje: 40,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Salbutamol en aerosol',
            dosis: '2 puff con aerocámara',
            via: 'Inhalatoria',
            frecuencia: 'cada 4 a 6 horas',
            indicacion: 'Broncodilatación por hiperreactividad bronquial VRS',
          },
          {
            nombre: 'Paracetamol jarabe 120mg/5ml',
            dosis: '15 mg/kg',
            via: 'VO',
            frecuencia: 'cada 8 horas SOS T° > 38°C',
            indicacion: 'Antipirético y analgesia',
          },
          {
            nombre: 'Cánula Nasal de Alto Flujo (CNAF)',
            dosis: '2 L/kg/min (FiO2 40%)',
            via: 'Inhalatoria',
            frecuencia: 'soporte respiratorio continuo',
            indicacion: 'Prevención de falla respiratoria e intubación',
          },
        ],
      }
    }

    case 'obstetrico-urgencia': {
      const pas = Math.floor(Math.random() * 25) + 160 // 160-185 mmHg (crisis)
      const pad = Math.floor(Math.random() * 15) + 105 // 105-120 mmHg
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 15) + 88,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 18,
          saturacionOxigeno: 98,
          temperaturaAxilar: 36.7,
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 6, // Cefalea pulsátil
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Sulfato de Magnesio',
            dosis: 'Bolo 4g EV en 20 min, luego 1g/h',
            via: 'BIC',
            frecuencia: 'infusión continua con bomba',
            indicacion: 'Profilaxis de eclampsia y neuroprotección fetal',
          },
          {
            nombre: 'Labetalol clorhidrato',
            dosis: '20 mg bolo EV lento',
            via: 'EV',
            frecuencia: 'cada 20 min SOS cifras severas',
            indicacion: 'Manejo de crisis hipertensiva en el embarazo',
          },
          {
            nombre: 'Betametasona',
            dosis: '12 mg',
            via: 'SC',
            frecuencia: 'cada 24 horas por 2 dosis',
            indicacion: 'Maduración pulmonar fetal por riesgo de parto prematuro',
          },
        ],
      }
    }

    case 'adulto-quirurgico': {
      const pas = Math.floor(Math.random() * 20) + 115
      const pad = Math.floor(Math.random() * 12) + 72
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 20) + 98, // Taquicardia reactiva al dolor
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 20,
          saturacionOxigeno: 97,
          temperaturaAxilar: Number((Math.random() * 1.0 + 37.8).toFixed(1)),
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 7, // 7-9 dolor FID
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Ceftriaxona + Metronidazol',
            dosis: '1g EV + 500mg EV',
            via: 'EV',
            frecuencia: 'pre-quirúrgico inmediato',
            indicacion: 'Profilaxis antibiótica perioperatoria en apendicitis peritonítica',
          },
          {
            nombre: 'Ketoprofeno',
            dosis: '100 mg',
            via: 'EV',
            frecuencia: 'cada 8 horas',
            indicacion: 'Analgesia antiinflamatoria EV',
          },
          {
            nombre: 'Suero Ringer Lactato',
            dosis: '2000 cc',
            via: 'EV',
            frecuencia: 'a 120 ml/h en bomba',
            indicacion: 'Hidratación y reposición hidroelectrolítica de ayuno',
          },
        ],
      }
    }

    case 'geriatrico-sociosanitario': {
      const pas = Math.floor(Math.random() * 20) + 125
      const pad = Math.floor(Math.random() * 12) + 72
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 15) + 74,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 16,
          saturacionOxigeno: Math.floor(Math.random() * 4) + 94,
          temperaturaAxilar: Number((Math.random() * 0.6 + 36.4).toFixed(1)),
          escalaGlasgow: 14,
          escalaDolorEva: 3,
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Ceftriaxona',
            dosis: '1g',
            via: 'EV',
            frecuencia: 'cada 24 horas',
            indicacion: 'Fase de consolidación antibiótica por ITU complicada',
          },
          {
            nombre: 'Enoxaparina sódica',
            dosis: '40 mg',
            via: 'SC',
            frecuencia: 'cada 24 horas',
            indicacion: 'Tromboprofilaxis por movilidad reducida CUDYR B1',
          },
          {
            nombre: 'Paracetamol',
            dosis: '1g',
            via: 'VO',
            frecuencia: 'cada 8 horas',
            indicacion: 'Analgesia basal osteoarticular',
          },
        ],
      }
    }

    case 'trauma-urgencia': {
      const pas = Math.floor(Math.random() * 20) + 120
      const pad = Math.floor(Math.random() * 12) + 75
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 18) + 88,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 18,
          saturacionOxigeno: 98,
          temperaturaAxilar: 36.6,
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 7,
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Cefazolina',
            dosis: '1g',
            via: 'EV',
            frecuencia: 'cada 8 horas',
            indicacion: 'Profilaxis en fractura expuesta Gustilo reducida',
          },
          {
            nombre: 'Ketorolaco trometamol',
            dosis: '30 mg',
            via: 'EV',
            frecuencia: 'cada 8 horas por 48 horas máx.',
            indicacion: 'Analgesia aguda postraumática',
          },
          {
            nombre: 'Tramadol clorhidrato',
            dosis: '50 mg en infusión corta',
            via: 'EV',
            frecuencia: 'cada 8 horas SOS dolor severo',
            indicacion: 'Rescate analgésico opioide',
          },
        ],
      }
    }

    case 'medicina-infeccioso': {
      const pas = Math.floor(Math.random() * 20) + 118
      const pad = Math.floor(Math.random() * 12) + 70
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 18) + 94,
          frecuenciaRespiratoria: Math.floor(Math.random() * 6) + 22,
          saturacionOxigeno: Math.floor(Math.random() * 4) + 91,
          temperaturaAxilar: Number((Math.random() * 1.2 + 38.1).toFixed(1)),
          escalaGlasgow: 15,
          escalaDolorEva: 4,
          fio2Porcentaje: 32, // con bigotera de O2
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Vancomicina',
            dosis: '1g (ajuste según niveles plasmáticos)',
            via: 'EV',
            frecuencia: 'cada 12 horas en infusión de 2 horas',
            indicacion: 'Tratamiento dirigido SAMR con aislamiento de contacto',
          },
          {
            nombre: 'Ceftriaxona',
            dosis: '2g',
            via: 'EV',
            frecuencia: 'cada 24 horas',
            indicacion: 'Cobertura NAC severa multilobar',
          },
          {
            nombre: 'Bromuro de Ipratropio + Salbutamol',
            dosis: 'Neumocort / combivent',
            via: 'Inhalatoria',
            frecuencia: 'cada 6 horas',
            indicacion: 'Terapia broncodilatadora coadyuvante',
          },
        ],
      }
    }

    case 'paliativo-alivio-dolor': {
      const pas = Math.floor(Math.random() * 18) + 105
      const pad = Math.floor(Math.random() * 12) + 65
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 15) + 72,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 16,
          saturacionOxigeno: Math.floor(Math.random() * 4) + 93,
          temperaturaAxilar: 36.5,
          escalaGlasgow: 14,
          escalaDolorEva: Math.floor(Math.random() * 2) + 2, // 2-3 dolor controlado con analgesia
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Morfina clorhidrato',
            dosis: '20 mg/24 horas',
            via: 'SC',
            frecuencia: 'infusión continua subcutánea',
            indicacion: 'Alivio del dolor oncológico refractario y disnea',
          },
          {
            nombre: 'Metoclopramida',
            dosis: '10 mg',
            via: 'SC',
            frecuencia: 'cada 8 horas SOS',
            indicacion: 'Antiemético profiláctico por uso de opioides',
          },
          {
            nombre: 'Haloperidol gotas',
            dosis: '1 mg',
            via: 'VO',
            frecuencia: 'en la noche o SOS agitación',
            indicacion: 'Manejo de confort y delirio hiperactivo',
          },
        ],
      }
    }

    case 'rescate-ugcc': {
      const pas = Math.floor(Math.random() * 25) + 150 // ACV con autorregulación cerebral
      const pad = Math.floor(Math.random() * 15) + 90
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 18) + 82,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 18,
          saturacionOxigeno: 96,
          temperaturaAxilar: 36.8,
          escalaGlasgow: Math.floor(Math.random() * 3) + 11, // 11-13 déficit neurológico
          escalaDolorEva: 2,
          fio2Porcentaje: 24,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Aspirina (Ácido Acetilsalicílico)',
            dosis: '100 mg',
            via: 'VO',
            frecuencia: 'cada 24 horas',
            indicacion: 'Prevención secundaria de ACV isquémico',
          },
          {
            nombre: 'Atorvastatina',
            dosis: '80 mg',
            via: 'VO',
            frecuencia: 'cada 24 horas en la noche',
            indicacion: 'Efecto pleiotrópico y neuroprotección post ACV',
          },
          {
            nombre: 'Enoxaparina profiláctica',
            dosis: '40 mg',
            via: 'SC',
            frecuencia: 'cada 24 horas',
            indicacion: 'Tromboprofilaxis por hemiparesia aguda',
          },
        ],
      }
    }

    default: {
      // Normocompensado habitual
      const pas = Math.floor(Math.random() * 20) + 118
      const pad = Math.floor(Math.random() * 12) + 72
      return {
        signosVitales: {
          presionArterialSistolica: pas,
          presionArterialDiastolica: pad,
          presionArterialMedia: Math.round((2 * pad + pas) / 3),
          frecuenciaCardiaca: Math.floor(Math.random() * 18) + 72,
          frecuenciaRespiratoria: Math.floor(Math.random() * 4) + 16,
          saturacionOxigeno: Math.floor(Math.random() * 3) + 96,
          temperaturaAxilar: Number((Math.random() * 0.6 + 36.3).toFixed(1)),
          escalaGlasgow: 15,
          escalaDolorEva: Math.floor(Math.random() * 3) + 2,
          fio2Porcentaje: 21,
          ventilacionMecanica: false,
        },
        farmacosActivos: [
          {
            nombre: 'Paracetamol',
            dosis: '1g',
            via: 'VO',
            frecuencia: 'cada 8 horas SOS dolor o fiebre',
            indicacion: 'Manejo analgésico de primer escalón',
          },
          {
            nombre: 'Solución Glucosalina Isotónica',
            dosis: '1500 cc',
            via: 'EV',
            frecuencia: 'a 60 ml/h',
            indicacion: 'Mantención hidromineral parenteral',
          },
        ],
      }
    }
  }
}

