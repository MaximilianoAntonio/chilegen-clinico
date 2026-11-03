export const NOMBRES_MASCULINOS = [
  'Juan Carlos', 'Rodrigo Andrés', 'José Luis', 'Sebastián Ignacio', 'Francisco Javier',
  'Eduardo Enrique', 'Esteban Manuel', 'Hernán Patricio', 'Hugo Alberto', 'Carlos Mauricio',
  'Matías Alejandro', 'Nicolás Eduardo', 'Cristóbal Andrés', 'Jorge Antonio', 'Claudio Marcelo',
  'Víctor Manuel', 'Felipe Ignacio', 'Gonzalo Alexis', 'Diego Alonso', 'Alonso Gabriel',
  'Lucas Benjamín', 'Agustín Mateo', 'Tomás Emiliano', 'Vicente Gaspar', 'Gaspar Maximiliano',
]

export const NOMBRES_FEMENINOS = [
  'María Elena', 'Camila Paz', 'Claudia Andrea', 'Valentina Sol', 'Daniela Paz',
  'Paulina Alejandra', 'Constanza Belén', 'Valery Aniluz', 'Camila Maximiliana', 'María Paulina',
  'Francisca Javiera', 'Catalina Ignacia', 'Javiera Nicole', 'Bárbara Andrea', 'Fernanda Sofía',
  'Isidora Paz', 'Antonia Belén', 'Florencia Ignacia', 'Martina Sofía', 'Trinidad Esperanza',
  'Renata Isabel', 'Emma Lucía', 'Julieta Valentina', 'Carmen Gloria', 'Ana María',
]

export const APELLIDOS_CHILENOS = [
  'González', 'Muñoz', 'Rojas', 'Díaz', 'Pérez', 'Soto', 'Contreras', 'Silva',
  'Martínez', 'Sepúlveda', 'Morales', 'Rodríguez', 'López', 'Fuentes', 'Valenzuela',
  'Araya', 'Carrasco', 'Espinoza', 'Torres', 'Castro', 'Vásquez', 'Cáceres',
  'Vilches', 'Marambio', 'Jorquera', 'Ruiz', 'Estay', 'Vergara', 'Bravo',
]

export function generarNombreChileno(sexo: 'M' | 'F'): {
  nombreCompleto: string
  primerNombre: string
  apellidoPaterno: string
  apellidoMaterno: string
} {
  const listaNombres = sexo === 'M' ? NOMBRES_MASCULINOS : NOMBRES_FEMENINOS
  const primerNombre = listaNombres[Math.floor(Math.random() * listaNombres.length)]
  const apellidoPaterno = APELLIDOS_CHILENOS[Math.floor(Math.random() * APELLIDOS_CHILENOS.length)]
  let apellidoMaterno = APELLIDOS_CHILENOS[Math.floor(Math.random() * APELLIDOS_CHILENOS.length)]
  while (apellidoMaterno === apellidoPaterno) {
    apellidoMaterno = APELLIDOS_CHILENOS[Math.floor(Math.random() * APELLIDOS_CHILENOS.length)]
  }

  return {
    nombreCompleto: `${primerNombre} ${apellidoPaterno} ${apellidoMaterno}`,
    primerNombre,
    apellidoPaterno,
    apellidoMaterno,
  }
}

