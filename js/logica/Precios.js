'use strict';
/* =====================================================================
   CLASE Precios
   Qué hace: calcula cuánto cuesta una reserva y por qué.
   La usan: PantallasReserva, PantallaInicio, PantallaPerfil, Reserva y Paseo.
   Los montos y descuentos se cambian en js/config.js → precios.
   ===================================================================== */
class Precios {
  static tienePlan() {
    return Boolean(estado.plan && estado.plan.restantes > 0);
  }

  static esPrimerPaseo() {
    return estado.historial.length === 0 && !estado.paseoActivo;
  }

  // El precio se negocia solo en los tipos "negociables" y en uso ocasional
  static seNegocia(r) {
    return Catalogo.tipo(r.tipo).negociable && r.frecuencia === 'ocasional';
  }

  // Precio pactado con el paseador (null si aún no hay trato)
  static acordado(r) {
    return r.negociacion?.estado === 'aceptada' ? r.negociacion.monto : null;
  }

  // Devuelve cada línea del detalle y el total. r es la reserva.
  static calcular(r) {
    if (r.frecuencia === 'usarPlan') {
      return { lineas: [{ texto: 'Paseo incluido en tu plan', monto: 0 }], total: 0 };
    }
    const reglas = CONFIG.precios;
    const tipo = Catalogo.tipo(r.tipo);
    const plan = Catalogo.plan(r.frecuencia);        // undefined si es un solo paseo
    const lineas = [];
    const agregar = (texto, monto, clase) => lineas.push({ texto, monto: Formato.redondear(monto), clase });

    // 1) Precio base: el del plan, el acordado con el paseador o el de lista
    const base = plan ? plan.precio : (Precios.acordado(r) ?? tipo.precio);
    agregar(plan ? `${plan.nombre} (${plan.paseos} paseos)` : `${tipo.nombre} · 1 hora`, base);

    // 2) Segundo perro con descuento
    let paseo = base;
    if (r.dosPerros) {
      const segundo = Formato.redondear(base * (1 - reglas.descuentoSegundoPerro));
      agregar(`Segundo perro (${Formato.porciento(reglas.descuentoSegundoPerro)} dto.)`, segundo);
      paseo = Formato.redondear(base + segundo);
    }

    // 3) Promoción del primer paseo (no aplica a planes)
    let rebaja = 0;
    if (!plan && Precios.esPrimerPaseo()) {
      rebaja = Formato.redondear(paseo * reglas.descuentoPrimerPaseo);
      agregar(CONFIG.textos.promoPrimerPaseo, -rebaja, 'descuento');
    }

    // 4) Código de referido (nunca descuenta más de lo que cuesta el paseo)
    if (r.codigo) agregar(`Código ${r.codigo}`, -Math.min(reglas.descuentoReferido, paseo - rebaja), 'descuento');

    // 5) Cargo por servicio: solo en uso ocasional
    if (plan) agregar('Cargo por servicio (incluido en el plan)', 0);
    else agregar('Cargo por servicio de la app', reglas.cargoServicio);

    const total = Formato.redondear(Math.max(0, lineas.reduce((suma, l) => suma + l.monto, 0)));
    return { lineas, total };
  }
}
