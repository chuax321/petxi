/* =====================================================================
   CONFIGURACIÓN   ← empieza a modificar aquí
   Cambia aquí colores, precios, paseadores, textos y tiempos.
   Cuidado con las comas y las comillas: si falta una, la app no carga.
   ===================================================================== */
const CONFIG = {

  marca: { parte1: 'Pet', parte2: 'xi' },       // "Pet" en blanco y "xi" en naranja
  moneda: 'S/',

  colores: {
    marino:  '#0B2540',   // fondo
    naranja: '#F08A3C',   // botones y paso activo
    azul:    '#1F5FD6',   // patitas del logo
    celeste: '#2FA8D8',   // ruta recorrida y enlaces
    tarjeta: '#F2F4F7',   // tarjetas
    verde:   '#2E9E5B',   // "Verificado"
    rojo:    '#D64545',   // alertas
    gris:    '#5B6B7F',   // texto secundario
  },

  // ---------- Tipos de paseo (precio por hora) ----------
  tiposPaseo: [
    { id: 'grupal', nombre: 'Paseo Grupal Estándar', precio: 22.00, icono: '🐕',
      descripcion: 'Para perros sociables y dóciles.', limite: 'Máx. 3 perros por paseador',
      negociable: true,  permitePlanes: true,  requiereBozal: false },
    { id: 'individual', nombre: 'Paseo Individual Exclusivo', precio: 35.00, icono: '⭐',
      descripcion: 'Para perros sénior, cachorros o reactivos.', limite: 'Atención exclusiva',
      negociable: false, permitePlanes: false, requiereBozal: false },
    { id: 'rpp', nombre: 'Razas Potencialmente Peligrosas (RPP)', precio: 47.25, icono: '🛡️',
      descripcion: 'Paseador con experiencia. Bozal obligatorio.', limite: 'Máx. 2 perros por paseador',
      negociable: false, permitePlanes: false, requiereBozal: true },
  ],

  // ---------- Planes (sin cargo por servicio) ----------
  planes: [
    { id: 'semanal', nombre: 'Plan Semanal', paseos: 5,  precio: 90.00 },
    { id: 'mensual', nombre: 'Plan Mensual', paseos: 20, precio: 350.00 },
  ],

  // ---------- Reglas de precio ----------
  precios: {
    cargoServicio: 1.50,          // solo en uso ocasional
    descuentoSegundoPerro: 0.35,  // 0.35 = 35 %
    descuentoPrimerPaseo: 0.50,   // 0.50 = mitad de precio (1.00 = gratis)
    descuentoReferido: 5.00,      // monto de ejemplo, en soles
    codigosReferido: ['PATITAS', 'AMIGOPETXI'],
  },

  // ---------- Precio tipo inDrive ----------
  negociacion: { minimo: 18.00, maximo: 25.00, paso: 0.50, sugerido: 20.00, segundosRespuesta: 1.8 },

  // ---------- Paseadores ----------
  // precioMinimo: si propones menos que esto, el paseador contraoferta.
  paseadores: [
    { id: 'carlos', nombre: 'Carlos M.', calificacion: 4.9, paseos: 128, distrito: 'Miraflores',
      precioMinimo: 22.00, color: '#2FA8D8', sobre: 'Capacitado en bienestar animal y primeros auxilios caninos.' },
    { id: 'andrea', nombre: 'Andrea R.', calificacion: 4.8, paseos: 96, distrito: 'San Isidro',
      precioMinimo: 21.00, color: '#7A5AF8', sobre: 'Estudiante de veterinaria. Mucha paciencia con cachorros y perros sénior.' },
    { id: 'diego', nombre: 'Diego P.', calificacion: 4.7, paseos: 64, distrito: 'Surco',
      precioMinimo: 20.00, color: '#2E9E5B', sobre: 'Experiencia en adiestramiento y manejo de perros reactivos.' },
  ],

  // ---------- Distritos de Lima Top y su zona de paseo ----------
  distritos: [
    { nombre: 'Miraflores', parque: 'Malecón de Miraflores' },
    { nombre: 'San Isidro', parque: 'Bosque El Olivar' },
    { nombre: 'Surco',      parque: 'Parque de la Amistad' },
    { nombre: 'San Borja',  parque: 'El Pentagonito' },
    { nombre: 'Barranco',   parque: 'Parque Municipal' },
    { nombre: 'La Molina',  parque: 'Parque Ecológico' },
  ],

  metodosPago: [
    { id: 'yape',     nombre: 'Yape',     icono: '🟣' },
    { id: 'plin',     nombre: 'Plin',     icono: '🔵' },
    { id: 'tarjeta',  nombre: 'Tarjeta',  icono: '💳' },
    { id: 'efectivo', nombre: 'Efectivo', icono: '💵' },
  ],

  // ---------- Tiempos de la demo ----------
  demo: {
    segundosEnCamino: 4,           // cuánto tarda el paseador en "recoger" al perro
    duracionPaseoSegundos: 25,     // duración REAL del recorrido animado
    minutosSimulados: 45,          // lo que muestra el reloj del paseo
    kmSimulados: 1.8,              // distancia que muestra el paseo
    duracionContratada: '1 hora',
  },

  // Ruta del mapa: M = punto inicial, H = línea horizontal, V = línea vertical
  mapa: { ruta: 'M50 245 V150 H115 V80 H205 V150 H270 V215 H160 V245 H50' },

  // Sucesos del paseo. "en" es el avance: 0 = inicio, 0.5 = mitad, 1 = final
  eventosPaseo: [
    { en: 0.00, texto: 'Salida desde casa 🏠',       estado: 'Paseando' },
    { en: 0.25, texto: 'Parada en: {parque} 🌳',     estado: 'En el parque', avisar: true },
    { en: 0.50, texto: 'Pausa para tomar agua 💧',   estado: 'Paseando',     avisar: true },
    { en: 0.72, texto: 'De regreso a casa 🐾',       estado: 'Regresando',   avisar: true },
    { en: 1.00, texto: 'Llegada a casa ✅',          estado: 'En casa' },
  ],

  // ---------- Textos. Las palabras entre {llaves} se reemplazan solas ----------
  textos: {
    eslogan: 'Paseos seguros, patitas felices',
    subtitulo: 'Seguimiento GPS en tiempo real',
    beneficios: [
      '✅ Paseadores con identidad y antecedentes verificados',
      '📡 Sigue el recorrido en vivo desde tu celular',
      '🤝 Propón tu precio y paga desde la app',
    ],
    botonEmpezar: 'Empezar',
    saludo: 'Hola, {tutor} 👋',
    pregunta: '¿Sacamos a pasear a {perro}?',
    botonReservar: 'Reservar paseo',
    promoPrimerPaseo: 'Primer paseo a mitad de precio',
    verificado: 'Verificado: identidad y antecedentes',
    pasos: ['Reserva', 'Recojo', 'En vivo', 'Fin'],
    recojoUnPerro: '¡{perro} ya salió a pasear!',
    recojoDosPerros: '¡{perro} ya salieron a pasear!',
    detalleRecojo: '{paseador} recogió a {perro} a las {hora}',
    etiquetas: ['Puntual', 'Trato cariñoso', 'Buena comunicación', 'Ruta segura'],
    notaDemo: 'Versión beta académica · datos y pagos simulados',
  },

  // ---------- Chat simulado: si el mensaje contiene una palabra, responde esa regla ----------
  // Escribe las palabras clave en minúsculas y sin tildes.
  chat: {
    paseador: {
      saludo: '¡Hola, {tutor}! Soy {paseador} y voy a cuidar muy bien a {perro} 🐾',
      rapidas: ['¿Dónde están?', '¿Cómo va el paseo?', '¿Tomó agua?', 'Envíame una foto'],
      reglas: [
        { palabras: ['donde', 'ubicacion'],       respuesta: 'Nuestra zona de paseo: {parque} 📍. En el mapa en vivo ves dónde vamos.' },
        { palabras: ['agua', 'sed'],              respuesta: 'Sí, llevo agua fresca y hacemos pausas 💧' },
        { palabras: ['foto', 'video'],            respuesta: '¡Claro! En la próxima parada te mando una foto 📸' },
        { palabras: ['como va', 'como esta'],     respuesta: '¡Todo excelente! Estamos disfrutando mucho 🐕' },
        { palabras: ['gracias'],                  respuesta: '¡A ti por la confianza! 🙌' },
      ],
      porDefecto: '¡Recibido! Te mantengo al tanto 👍',
    },
    soporte: {
      saludo: '¡Hola, {tutor}! Somos el soporte de Petxi (chat simulado). ¿En qué te ayudamos?',
      rapidas: ['Verificación de paseadores', 'Métodos de pago', 'Cancelar un paseo', 'Tengo una emergencia'],
      reglas: [
        { palabras: ['verifica', 'antecedente', 'segur'], respuesta: 'Antes de ingresar, cada paseador pasa revisión de antecedentes, entrevista, prueba práctica y capacitación.' },
        { palabras: ['pago', 'yape', 'plin', 'tarjeta'],  respuesta: 'Aceptamos Yape, Plin, tarjeta y efectivo. En esta demo no se cobra nada.' },
        { palabras: ['cancel'],                           respuesta: 'Puedes cancelar sin costo antes del recojo, desde la pantalla "Recojo".' },
        { palabras: ['emergencia', 'accidente'],          respuesta: 'En la app real, un agente te llamaría de inmediato y coordinaría con una veterinaria aliada.' },
      ],
      porDefecto: 'Gracias por escribir. Un agente revisará tu consulta (respuesta simulada).',
    },
  },
};

// Convierte los colores de CONFIG en variables CSS: --marino, --naranja, etc.
Object.entries(CONFIG.colores).forEach(([nombre, valor]) =>
  document.documentElement.style.setProperty('--' + nombre, valor));
document.querySelector('meta[name="theme-color"]').content = CONFIG.colores.marino;
