'use strict';
/* =====================================================================
   CLASE Paseo
   Qué hace: controla la vida de un paseo:
   encamino → recogido → envivo → terminado
   La usan: app.js (reloj y botones), Reserva, Mapa y las pantallas.
   Los tiempos de la demo están en js/config.js → demo.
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
      id: Date.now(), creado: Date.now(), fase: 'encamino',
      tipo: r.tipo, frecuencia: r.frecuencia, dosPerros: r.dosPerros, perros: Reserva.nombresPerros(r.dosPerros),
      paseadorId: r.paseadorId, distrito: estado.usuario.distrito,
      lineas, total, metodoPago: r.metodoPago, codigo: r.codigo,
      horaRecojo: null, inicio: null, eventosAvisados: 0,
    };
    estado.chats.paseador = [];
    estado.reserva = Almacen.reservaNueva();
    Almacen.guardar();
  }

  static preguntarCancelar() {
    Ventana.preguntar('¿Cancelar la reserva?', 'Puedes cancelar sin costo antes del recojo.', 'Sí, cancelar', () => Paseo.cancelar());
  }

  static cancelar() {
    const p = estado.paseoActivo;
    if (!p || p.fase !== 'encamino') return Ventana.cerrar();
    if (p.frecuencia === 'usarPlan' && estado.plan) estado.plan.restantes += 1;   // devuelve el paseo al plan
    else if (Catalogo.plan(p.frecuencia)) estado.plan = null;                     // anula la compra del plan
    estado.paseoActivo = null;
    Almacen.guardar();
    Navegacion.irA('inicio', 'atras');
    Avisos.notificar('Reserva cancelada', 'No se realizó ningún cobro (demo).', 'ℹ️');
  }

  // Abre la pantalla que corresponde al paseo en curso
  static abrir() {
    if (estado.paseoActivo) Navegacion.irA(estado.paseoActivo.fase === 'envivo' ? 'envivo' : 'recojo');
  }

  // El recorrido empieza la primera vez que lo miras
  static verEnVivo() {
    const p = estado.paseoActivo;
    if (!p || p.fase === 'encamino') return;
    if (p.fase === 'recogido') { p.fase = 'envivo'; p.inicio = Date.now(); Almacen.guardar(); }
    Navegacion.irA('envivo');
  }

  // El avance va de 0 a 1 y se calcula con la HORA de inicio: si cierras la app, sigue bien
  static avance(p) {
    return Math.min(1, (Date.now() - p.inicio) / (CONFIG.demo.duracionPaseoSegundos * 1000));
  }

  // Sucesos que ya ocurrieron según el avance
  static eventosHasta(avance) {
    return CONFIG.eventosPaseo.filter((e) => avance >= e.en);
  }

  // Datos para reemplazar {perro}, {paseador}, {parque} y {hora} en los textos
  static datos(p) {
    return {
      perro: p.perros, paseador: Catalogo.paseador(p.paseadorId).nombre,
      parque: Catalogo.parque(p.distrito), hora: p.horaRecojo ? Formato.hora(p.horaRecojo) : '',
    };
  }

  // Se ejecuta 4 veces por segundo y hace avanzar el paseo aunque estés en otra pantalla
  static motor() {
    const p = estado.paseoActivo;
    if (!p) return;

    if (p.fase === 'encamino' && Date.now() - p.creado >= CONFIG.demo.segundosEnCamino * 1000) {
      p.fase = 'recogido';
      p.horaRecojo = Date.now();
      Almacen.guardar();
      const datos = Paseo.datos(p);
      Avisos.notificar(Formato.rellenar(p.dosPerros ? CONFIG.textos.recojoDosPerros : CONFIG.textos.recojoUnPerro, datos),
        Formato.rellenar(CONFIG.textos.detalleRecojo, datos) + ' · GPS activado', '🔔');
      if (['recojo', 'inicio', 'paseos'].includes(Navegacion.actual)) Navegacion.mostrar(Navegacion.actual === 'recojo' ? 'fundido' : '');
    }

    if (p.fase === 'envivo') {
      const eventos = Paseo.eventosHasta(Paseo.avance(p));
      while (p.eventosAvisados < eventos.length) {
        const e = eventos[p.eventosAvisados++];
        if (e.avisar) Avisos.notificar(Formato.rellenar(e.texto, Paseo.datos(p)), `${p.perros} · ${Catalogo.paseador(p.paseadorId).nombre}`);
        else Almacen.guardar();
      }
      // Espera un momento al llegar, para que se vea "En casa"
      if (Date.now() - p.inicio >= (CONFIG.demo.duracionPaseoSegundos + 1.2) * 1000) Paseo.finalizar();
    }
  }

  // Pasa el paseo al historial
  static finalizar() {
    const p = estado.paseoActivo;
    const registro = {
      ...p, fase: 'terminado', minutos: CONFIG.demo.minutosSimulados, km: CONFIG.demo.kmSimulados,
      calificacion: 0, etiquetas: [], comentario: '',
    };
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
    Avisos.notificar('Paseo finalizado', `${p.perros}: de vuelta en casa. ¡Califica el servicio!`, '✅');
  }
}
