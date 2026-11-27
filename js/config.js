/* =====================================================================
   CONFIGURACIÓN   ← empieza a modificar aquí
   Cambia aquí colores, precios, paseadores, textos y la simulación del paseo.
   Cuidado con las comas y las comillas: si falta una, la app no carga.
   ===================================================================== */
const CONFIG = {

  marca: { parte1: 'Pet', parte2: 'xi' },       // "Pet" en blanco y "xi" en naranja
  moneda: 'S/',

  // ---------- Redes sociales: botones "Síguenos" ----------
  redes: [
    { id: 'instagram', nombre: 'Instagram', usuario: '@petxi.pe', url: 'https://www.instagram.com/petxi.pe/' },
    { id: 'tiktok',    nombre: 'TikTok',    usuario: '@petxi.pe', url: 'https://www.tiktok.com/@petxi.pe' },
  ],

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
  // resenas: opiniones de ejemplo que se ven en su perfil.
  paseadores: [
    { id: 'carlos', nombre: 'Carlos M.', calificacion: 4.9, paseos: 128, distrito: 'Miraflores',
      precioMinimo: 22.00, color: '#2FA8D8', sobre: 'Capacitado en bienestar animal y primeros auxilios caninos.',
      experiencia: '3 años paseando perros',
      resenas: [
        { autor: 'Lucía G.', estrellas: 5, texto: 'Muy puntual y mandó fotos desde el parque.' },
        { autor: 'Andrés P.', estrellas: 5, texto: 'Mi perro llegó cansado y feliz.' },
      ] },
    { id: 'andrea', nombre: 'Andrea R.', calificacion: 4.8, paseos: 96, distrito: 'San Isidro',
      precioMinimo: 21.00, color: '#7A5AF8', sobre: 'Estudiante de veterinaria. Mucha paciencia con cachorros y perros sénior.',
      experiencia: '2 años paseando perros',
      resenas: [
        { autor: 'María J.', estrellas: 5, texto: 'Súper paciente con mi cachorro.' },
        { autor: 'Rodrigo S.', estrellas: 4, texto: 'Buena comunicación durante todo el paseo.' },
      ] },
    { id: 'diego', nombre: 'Diego P.', calificacion: 4.7, paseos: 64, distrito: 'Surco',
      precioMinimo: 20.00, color: '#2E9E5B', sobre: 'Experiencia en adiestramiento y manejo de perros reactivos.',
      experiencia: '4 años en adiestramiento',
      resenas: [
        { autor: 'Camila T.', estrellas: 5, texto: 'Sabe cómo calmar a mi perro cuando se pone nervioso.' },
        { autor: 'José L.', estrellas: 4, texto: 'Cumplió el horario y fue muy amable.' },
      ] },
  ],

  // ---------- Distritos de Lima Top y su zona de paseo ----------
  // mar: true dibuja la costa. calles: nombres que se ven en el mapa.
  // v90 = calle vertical en x = 90 · h250 = calle horizontal en y = 250
  distritos: [
    { nombre: 'Miraflores', parque: 'Malecón de Miraflores', mar: true,
      calles: { v90: 'Malecón Cisneros', v190: 'Calle Porta', v300: 'Av. José Larco', v410: 'Calle Alcanfores', v520: 'Av. La Paz',
        h250: 'Av. Benavides', h350: 'Calle Schell', h450: 'Calle San Martín' } },
    { nombre: 'San Isidro', parque: 'Bosque El Olivar',
      calles: { v90: 'Av. Paz Soldán', v190: 'Calle Choquehuanca', v300: 'Calle Los Olivos', v410: 'Av. Conquistadores', v520: 'Calle Alzamora',
        h250: 'Av. Camino Real', h350: 'Calle Los Incas', h450: 'Calle Los Castaños' } },
    { nombre: 'Surco', parque: 'Parque de la Amistad',
      calles: { v90: 'Av. Caminos del Inca', v190: 'Jr. Monte Rosa', v300: 'Av. Velasco Astete', v410: 'Calle Monte Real', v520: 'Av. La Encalada',
        h250: 'Av. Primavera', h350: 'Calle Monte Casino', h450: 'Calle Los Tulipanes' } },
    { nombre: 'San Borja', parque: 'El Pentagonito',
      calles: { v90: 'Av. San Luis', v190: 'Calle Morelli', v300: 'Av. Boulevard', v410: 'Calle Rembrandt', v520: 'Av. Aviación',
        h250: 'Av. San Borja Sur', h350: 'Calle Chardín', h450: 'Calle Mozart' } },
    { nombre: 'Barranco', parque: 'Parque Municipal', mar: true,
      calles: { v90: 'Malecón Souza', v190: 'Jr. Cajamarca', v300: 'Av. San Martín', v410: 'Jr. Ayacucho', v520: 'Av. Bolognesi',
        h250: 'Av. Grau', h350: 'Jr. Domeyer', h450: 'Jr. Unión' } },
    { nombre: 'La Molina', parque: 'Parque Ecológico',
      calles: { v90: 'Av. La Fontana', v190: 'Calle Los Fresnos', v300: 'Av. Raúl Ferrero', v410: 'Calle Los Cedros', v520: 'Av. Los Frutales',
        h250: 'Av. La Molina', h350: 'Calle Las Acacias', h450: 'Calle Los Robles' } },
  ],

  metodosPago: [
    { id: 'yape',     nombre: 'Yape',     icono: '🟣' },
    { id: 'plin',     nombre: 'Plin',     icono: '🔵' },
    { id: 'tarjeta',  nombre: 'Tarjeta',  icono: '💳' },
    { id: 'efectivo', nombre: 'Efectivo', icono: '💵' },
  ],

  // ---------- Simulación del paseo ----------
  // El paseo tiene su propio reloj. Con velocidad 10, un segundo real son 10 segundos del paseo.
  simulacion: {
    velocidades: [                 // botones para elegir la velocidad
      { factor: 1,  nombre: 'Real' },
      { factor: 10, nombre: 'Normal' },
      { factor: 60, nombre: 'Rápida' },
    ],
    velocidadInicial: 10,
    minutosLlegada: 5,             // lo que tarda el paseador en llegar a tu casa
    minutosAvisoCerca: 2,          // avisa "está cerca" cuando faltan estos minutos
    minutosPaseo: 60,              // el paseo dura lo contratado: 1 hora
    duracionContratada: '1 hora',
  },

  // ---------- Paradas durante el paseo ----------
  // en: lugar de la ruta (0 = salida, 1 = llegada) · minutos: cuánto se detienen
  // resumen: aparece en el reporte · avisar: manda notificación · mensaje: lo escribe el paseador
  // foto: envía una foto · radio: cuánto se mueven sin salir de la parada
  // anuncio: cómo se llama antes de que pase ("Sigue: ..."); si no está, se usa texto
  paradas: [
    { en: 0.09, minutos: 2, icono: '👃', estado: 'Olfateando', texto: 'Parada para olfatear' },
    { en: 0.18, minutos: 1, icono: '💦', estado: 'Haciendo pis', texto: 'Hizo pis', resumen: 'Pis', anuncio: 'Parada para hacer pis' },
    { en: 0.40, minutos: 8, icono: '🎾', estado: 'Jugando', texto: 'Juego libre en el parque', resumen: '8 min de juego',
      avisar: true, mensaje: '¡Miren cuánta energía! 📸', foto: 'juego', radio: 11 },
    { en: 0.50, minutos: 3, icono: '💧', estado: 'Tomando agua', texto: 'Pausa para tomar agua', resumen: 'Agua', clave: 'agua',
      avisar: true, mensaje: 'Agua fresca para {perro} 💧', foto: 'agua' },
    { en: 0.57, minutos: 2, icono: '💩', estado: 'Haciendo popó', texto: 'Hizo popó, ya recogido ♻️', resumen: 'Popó recogido',
      mensaje: 'Popó recogido y al tacho ♻️', anuncio: 'Parada para hacer popó' },
    { en: 0.76, minutos: 1, icono: '👃', estado: 'Olfateando', texto: 'Un último olfateo' },
  ],

  // ---------- Mapa simulado (mide 600 × 540) ----------
  // Cada punto es [x, y]: x crece hacia la derecha, y crece hacia abajo.
  mapa: {
    metrosPorUnidad: 1.5,          // escala: 1 unidad del dibujo = 1.5 metros
    casa: [470, 468],
    parque: { x: 100, y: 60, ancho: 190, alto: 180 },
    // Por dónde llega el paseador a tu casa
    rutaLlegada: [[520, 250], [520, 450], [470, 450]],
    // El paseo: sale de casa, da una vuelta por el parque y regresa
    rutaPaseo: [
      [470, 450], [410, 450], [410, 350], [300, 350], [300, 250], [245, 250],
      [245, 232], [268, 200], [270, 160], [255, 120], [225, 95], [185, 85], [145, 95], [118, 125],
      [112, 165], [125, 200], [160, 222], [205, 225], [228, 200], [212, 170], [175, 158], [135, 150],
      [90, 150], [90, 350], [190, 350], [190, 450], [470, 450],
    ],
  },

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
    verificaciones: [
      'Identidad confirmada con DNI',
      'Antecedentes policiales y penales revisados',
      'Entrevista y prueba práctica aprobadas',
      'Capacitación en primeros auxilios caninos',
    ],
    pasos: ['Reserva', 'Recojo', 'En vivo', 'Fin'],
    puerta: '{paseador} está en tu puerta',
    codigoEntrega:'Antes de entregar a {perro}, pide a {paseador} que te muestre este código en su app:',
    recojoUnPerro: '¡{perro} ya salió a pasear!',
    recojoDosPerros: '¡{perro} ya salieron a pasear!',
    detalleRecojo: '{paseador} recogió a {perro} a las {hora}',
    notaPaseador: 'Paseo tranquilo, con buen rato de juego en {parque}, agua fresca y regreso sin novedades. ¡Hasta la próxima, {perro}! 🐾',
    etiquetas: ['Puntual', 'Trato cariñoso', 'Buena comunicación', 'Ruta segura'],
    siguenos: '¡Síguenos en nuestras redes!',
    siguenosFin: '¿Te gustó Petxi? ¡Síguenos!',
    notaDemo: 'Versión beta académica · datos y pagos simulados',
  },

  // ---------- Chat simulado: si el mensaje contiene una palabra, responde esa regla ----------
  // Escribe las palabras clave en minúsculas y sin tildes.
  // {donde}, {falta}, {agua} y {situacion} cambian según por dónde va el paseo.
  chat: {
    paseador: {
      saludo: '¡Hola, {tutor}! Soy {paseador} y voy a cuidar muy bien a {perro} 🐾',
      // Mensajes que el paseador envía solo, en cada momento del paseo
      momentos: {
        cerca:   'Ya estoy a un par de cuadras 🚶',
        puerta:  '¡Llegué! Estoy en tu puerta 🔔',
        salida:  '¡Salimos a pasear con {perro}! 🐾',
        parque:  'Ya llegamos a la zona de paseo: {parque} 🌳',
        regreso: 'Ya vamos de regreso a casa 🏠',
        llegada: '¡Listo! Dejé a {perro} en casa. ¡Gracias por confiar! 🐾',
      },
      rapidas: ['¿Dónde están?', '¿Cuánto falta?', '¿Tomó agua?', 'Envíame una foto'],
      reglas: [
        { palabras: ['donde', 'ubicacion'],                             respuesta: '{donde} 📍' },
        { palabras: ['cuanto falta', 'demora', 'tarda', 'a que hora'],  respuesta: '{falta} ⏱️' },
        { palabras: ['agua', 'sed'],                                    respuesta: '{agua}' },
        { palabras: ['foto', 'video'], foto: true,                      respuesta: '¡Claro! Aquí va 📸', antes: 'Apenas salgamos te envío una foto 📸' },
        { palabras: ['como va', 'como esta'],                           respuesta: '¡Todo excelente! {situacion} 🐕' },
        { palabras: ['gracias'],                                        respuesta: '¡A ti por la confianza! 🙌' },
      ],
      porDefecto: '¡Recibido! Te mantengo al tanto 👍',
    },
    soporte: {
      saludo: '¡Hola, {tutor}! Somos el soporte de Petxi (chat simulado). ¿En qué te ayudamos?',
      rapidas: ['Verificación de paseadores', 'Métodos de pago', 'Cancelar un paseo', 'Tengo una emergencia'],
      reglas: [
        { palabras: ['verifica', 'antecedente', 'segur'], respuesta: 'Antes de ingresar, cada paseador pasa revisión de antecedentes, entrevista, prueba práctica y capacitación.' },
        { palabras: ['codigo', 'coincide'],               respuesta: 'Si el código o la persona no coinciden, no entregues a tu perro. Te contactamos con el paseador asignado (demo).' },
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
