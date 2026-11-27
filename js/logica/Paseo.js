'use strict';
/* =====================================================================
   CLASE Paseo
   Qué hace: controla la vida de un paseo:
   encamino  →  puerta  →  envivo  →  terminado
   (viene)      (verificas  (pasea)     (historial)
                el código)
   La usan: app.js (reloj y botones), Reserva, Chat y las pantallas.
   Dónde va el perro en cada momento lo calcula la clase Recorrido.
   ===================================================================== */
class Paseo {
  // Convierte la reserva confirmada en un paseo en curso
  static crear() {
    if (estado.paseoActivo) return;
    const r = estado.reserva;
    const { lineas, total } = Precios.calcular(r);
    const plan = Catalogo.plan(r.frecuencia);

    if (plan) {       // comprar un plan: este es el primer paseo del paquete
      estado.plan = { id: plan.id, nombre: plan.nombre, tipo: r.tipo, total: plan.paseos, restantes: plan.paseos - 1, dosPerros: r.dosPerros };
    } else if (r.frecuencia === 'usarPlan') {
      estado.plan.restantes -= 1;
    }
    estado.paseoActivo = {
      id: Date.now(), creado: Date.now(), fase: 'encamino', reloj: Reloj.nuevo(),
      tipo: r.tipo, frecuencia: r.frecuencia, dosPerros: r.dosPerros, perros: Reserva.nombresPerros(r.dosPerros),
      paseadorId: r.paseadorId, distrito: estado.usuario.distrito,
      lineas, total, metodoPago: r.metodoPago, codigo: r.codigo,
      pin: String(Math.floor(1000 + Math.random() * 9000)),   // código de 4 cifras para la entrega
      puerta: null, inicio: null, horaRecojo: null, llegoEn: null,
      avisoCerca: false, eventosAvisados: 0, fotos: [],
    };
    estado.chats.paseador = [];
    estado.sinLeer = 0;
    Chat.recibir(Formato.rellenar(CONFIG.chat.paseador.saludo, Chat.datos()), estado.paseoActivo.creado);
    estado.reserva = Almacen.reservaNueva();
    Almacen.guardar();
  }

  static preguntarCancelar() {
    Ventana.preguntar('¿Cancelar la reserva?', 'Puedes cancelar sin costo antes del recojo.', 'Sí, cancelar', () => Paseo.cancelar());
  }

  static cancelar() {
    const p = estado.paseoActivo;
    if (!p || p.fase === 'envivo') return Ventana.cerrar();
    if (p.frecuencia === 'usarPlan' && estado.plan) estado.plan.restantes += 1;   // devuelve el paseo al plan
    else if (Catalogo.plan(p.frecuencia)) estado.plan = null;                     // anula la compra del plan
    estado.paseoActivo = null;
    estado.sinLeer = 0;
    Almacen.guardar();
    Navegacion.irA('inicio', 'atras');
    Avisos.notificar('Reserva cancelada', 'No se realizó ningún cobro (demo).', 'ℹ️');
  }

  // Abre la pantalla que corresponde al paseo en curso
  static abrir() {
    if (estado.paseoActivo) Navegacion.irA(estado.paseoActivo.fase === 'envivo' ? 'envivo' : 'recojo');
  }

  static verEnVivo() {
    if (estado.paseoActivo?.fase === 'envivo') Navegacion.irA('envivo');
  }

  // Segundos del paseo que faltan para que el paseador llegue a tu casa
  static faltaLlegada(p) {
    return Math.max(0, CONFIG.simulacion.minutosLlegada * 60 - Reloj.leer(p.reloj));
  }

  // Segundos del paseo que faltan para volver a casa
  static faltaPaseo(p) {
    return Math.max(0, Recorrido.duracion() - Reloj.leer(p.reloj));
  }

  static horaLlegada(p) {
    return p.creado + CONFIG.simulacion.minutosLlegada * 60000;
  }

  // La hora que marca "el reloj del paseo" en este momento
  static horaActual(p) {
    if (p.fase === 'puerta') return p.puerta.hora + (Date.now() - p.puerta.desde);
    if (p.fase === 'encamino') return Paseo.horaLlegada(p) - Paseo.faltaLlegada(p) * 1000;
    return p.inicio + (Recorrido.duracion() - Paseo.faltaPaseo(p)) * 1000;
  }

  // Datos para reemplazar {perro}, {paseador}, {parque} y {hora} en los textos
  static datos(p) {
    return {
      perro: p.perros, paseador: Catalogo.paseador(p.paseadorId).nombre,
      parque: Catalogo.parque(p.distrito), hora: p.horaRecojo ? Formato.hora(p.horaRecojo) : '',
    };
  }

  // Frase corta para la tarjeta "paseo en curso"
  static resumen(p) {
    if (p.fase === 'encamino') return `Llega en ${Math.ceil(Paseo.faltaLlegada(p) / 60)} min`;
    if (p.fase === 'puerta') return 'Verifica su código y entrega a tu perro';
    const situacion = Recorrido.situacion(Reloj.leer(p.reloj));
    return `${situacion.icono} ${situacion.texto} · vuelven en ${Math.ceil(Paseo.faltaPaseo(p) / 60)} min`;
  }

  // Se ejecuta 4 veces por segundo y hace avanzar el paseo aunque estés en otra pantalla
  static motor() {
    const p = estado.paseoActivo;
    if (!p) return;

    if (p.fase === 'encamino') {
      const falta = Paseo.faltaLlegada(p);
      if (!p.avisoCerca && falta > 0 && falta <= CONFIG.simulacion.minutosAvisoCerca * 60) Paseo.avisarCerca(p);
      if (falta === 0) Paseo.llegarAPuerta(p);
    } else if (p.fase === 'envivo') {
      const t = Reloj.leer(p.reloj);
      const sucesos = Recorrido.sucesos();
      const antes = p.eventosAvisados;
      while (p.eventosAvisados < sucesos.length && sucesos[p.eventosAvisados].segundo <= t) {
        Paseo.registrar(p, sucesos[p.eventosAvisados++]);
      }
      if (p.eventosAvisados !== antes) Almacen.guardar();
      // Al volver a casa espera un momento, para que se vea la llegada en el mapa
      if (t >= Recorrido.duracion()) {
        if (!p.llegoEn) p.llegoEn = Date.now();
        else if (Date.now() - p.llegoEn >= 3000) Paseo.finalizar();
      }
    }
    const tarjeta = $('#eta-tarjeta');
    if (tarjeta && estado.paseoActivo) tarjeta.textContent = Paseo.resumen(estado.paseoActivo);
  }

  static avisarCerca(p) {
    p.avisoCerca = true;
    const datos = Paseo.datos(p);
    Chat.recibir(CONFIG.chat.paseador.momentos.cerca, Paseo.horaActual(p));
    Avisos.notificar(`${datos.paseador} está cerca`, `Llega en unos ${Math.ceil(Paseo.faltaLlegada(p) / 60)} min`, '🚶', 'abrirDesdeAviso');
  }

  static llegarAPuerta(p) {
    p.fase = 'puerta';
    p.puerta = { hora: Paseo.horaLlegada(p), desde: Date.now() };
    const datos = Paseo.datos(p);
    Chat.recibir(CONFIG.chat.paseador.momentos.puerta, p.puerta.hora);
    Avisos.notificar(Formato.rellenar(CONFIG.textos.puerta, datos), `Verifica su código y entrega a ${p.perros}`, '🔔', 'abrirDesdeAviso');
    Avisos.vibrar();
    Paseo.refrescar();
  }

  // El tutor confirma el código y entrega a su perro: empieza el paseo
  static entregar() {
    const p = estado.paseoActivo;
    if (!p || p.fase !== 'puerta') return;
    p.inicio = Paseo.horaActual(p);
    p.horaRecojo = p.inicio;
    p.fase = 'envivo';
    p.reloj = Reloj.nuevo();
    const datos = Paseo.datos(p);
    Avisos.notificar(Formato.rellenar(p.dosPerros ? CONFIG.textos.recojoDosPerros : CONFIG.textos.recojoUnPerro, datos),
      Formato.rellenar(CONFIG.textos.detalleRecojo, datos) + ' · GPS activado', '🐾', 'abrirDesdeAviso');
    Almacen.guardar();
    Paseo.motor();       // registra la salida
    Paseo.refrescar();
  }

  static noCoincide() {
    const p = estado.paseoActivo;
    Ventana.abrir(`<h2>⚠️ No entregues a ${Formato.limpiar(p ? p.perros : 'tu perro')}</h2>
      <p>Si el código o la persona no coinciden, escríbenos de inmediato.</p>
      <button class="boton" data-accion="chat" data-valor="soporte">🛟 Hablar con soporte</button>
      <button class="boton secundario" data-accion="cerrarCapa">Volver</button>`, 'modal');
  }

  // Un suceso del recorrido: mensaje del paseador, foto y notificación
  static registrar(p, suceso) {
    const datos = Paseo.datos(p);
    const hora = p.inicio + suceso.segundo * 1000;
    const mensaje = suceso.mensaje || CONFIG.chat.paseador.momentos[suceso.momento];
    if (mensaje) {
      const foto = suceso.foto ? Fotos.nueva(p, hora, suceso.foto) : null;
      if (foto) p.fotos.push(foto);
      Chat.recibir(Formato.rellenar(mensaje, datos), hora, foto);
    }
    if (suceso.avisar) {
      Avisos.notificar(Formato.rellenar(suceso.texto, datos), `${p.perros} · ${datos.paseador}`, suceso.icono, 'abrirDesdeAviso');
    }
  }

  // Vuelve a dibujar la pantalla si muestra algo del paseo
  static refrescar() {
    if (['recojo', 'inicio', 'paseos'].includes(Navegacion.actual)) {
      Navegacion.mostrar(Navegacion.actual === 'recojo' ? 'fundido' : '');
    }
  }

  // Pasa el paseo al historial, con su reporte
  static finalizar() {
    const p = estado.paseoActivo;
    const datos = Paseo.datos(p);
    const registro = {
      ...p, fase: 'terminado',
      minutos: CONFIG.simulacion.minutosPaseo,
      km: Formato.redondear(Recorrido.kmTotal()),
      bitacora: Recorrido.sucesos().map((s) => ({
        hora: p.inicio + s.segundo * 1000, icono: s.icono, texto: Formato.rellenar(s.texto, datos),
        lugar: s.lugar, resumen: s.resumen,
      })),
      nota: Formato.rellenar(CONFIG.textos.notaPaseador, datos),
      calificacion: 0, etiquetas: [], comentario: '',
    };
    // Datos que solo servían mientras el paseo estaba en curso
    for (const dato of ['reloj', 'pin', 'puerta', 'llegoEn', 'avisoCerca', 'eventosAvisados']) delete registro[dato];
    estado.historial.unshift(registro);     // al inicio de la lista
    estado.paseoActivo = null;
    Almacen.guardar();
    if (Navegacion.actual === 'envivo' || Navegacion.actual === 'recojo') {
      PantallasHistorial.visto = registro.id;
      Navegacion.actual = 'fin';
      Navegacion.mostrar('adelante');
    } else if (Navegacion.actual === 'inicio' || Navegacion.actual === 'paseos') {
      Navegacion.mostrar();
    }
    Avisos.notificar('Paseo finalizado', `${p.perros}: de vuelta en casa. ¡Mira el reporte y califica!`, '✅', 'abrirDesdeAviso');
    Avisos.vibrar();
  }
}
