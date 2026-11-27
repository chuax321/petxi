'use strict';
/* =====================================================================
   CLASE PantallasReserva
   Qué hace: dibuja los 4 pasos de la reserva:
   tipo de paseo → paseador → precio → resumen y pago
   La usa: Navegacion. Lo que hacen sus botones está en la clase Reserva.
   ===================================================================== */
class PantallasReserva {
  // Paso 1: tipo de paseo y frecuencia
  static tipo() {
    if (!estado.usuario) return Navegacion.irA('bienvenida', 'fundido');
    const r = estado.reserva;
    const tipo = Catalogo.tipo(r.tipo);
    const reglas = CONFIG.precios;

    // Opciones de frecuencia disponibles para el tipo elegido
    const frecuencias = [];
    if (Precios.tienePlan() && estado.plan.tipo === tipo.id) {
      frecuencias.push(['usarPlan', `Usar mi ${estado.plan.nombre}`, `Te quedan ${estado.plan.restantes} paseos`, 0]);
    }
    frecuencias.push(['ocasional', 'Un solo paseo', `Uso ocasional · + ${Formato.soles(reglas.cargoServicio)} de servicio`, tipo.precio]);
    if (tipo.permitePlanes && !Precios.tienePlan()) {
      CONFIG.planes.forEach((p) => frecuencias.push([p.id, p.nombre,
        `${p.paseos} paseos · ${Formato.soles(p.precio / p.paseos)} c/u · sin cargo por servicio`, p.precio]));
    }
    const conPlanes = CONFIG.tiposPaseo.filter((t) => t.permitePlanes).map((t) => t.nombre).join(', ');

    return {
      contenido: `
        ${Componentes.interruptor('dosPerros', r.dosPerros, 'Tengo 2 perros', `${Formato.porciento(reglas.descuentoSegundoPerro)} de descuento en el segundo perro`)}
        ${r.dosPerros ? `<label class="campo">Nombre del segundo perro
            <input class="entrada" data-campo="perro2" maxlength="18" autocomplete="off" placeholder="Ej.: Max" value="${Formato.limpiar(estado.usuario.perro2)}"></label>` : ''}
        <h3>Tipo de paseo</h3>
        ${CONFIG.tiposPaseo.map((t) => Componentes.opcion('elegirTipo', t.id, t.id === r.tipo, `
            <span class="fila"><span class="emoji">${t.icono}</span><span class="crece"><strong>${t.nombre}</strong>
              <small>${t.descripcion}</small><small><b>${t.limite}</b></small></span>
            <span class="derecha"><span class="precio">${Formato.soles(t.precio)}</span><small>por hora</small></span></span>`)).join('')}
        ${tipo.requiereBozal ? Componentes.interruptor('bozal', r.bozal, 'Mi perro usará bozal', 'Obligatorio para razas potencialmente peligrosas') : ''}
        <h3>Frecuencia</h3>
        ${frecuencias.map(([id, nombre, detalle, precio]) => Componentes.opcion('elegirFrecuencia', id, id === r.frecuencia, `
            <span class="fila"><span class="crece"><strong>${nombre}</strong><small>${detalle}</small></span><span class="precio">${Formato.soles(precio)}</span></span>`)).join('')}
        ${tipo.permitePlanes ? '' : `<p class="nota">Los planes semanal y mensual aplican a: ${conPlanes}.</p>`}`,
      pie: `<button class="boton" data-accion="continuarTipo">Continuar · aprox. ${Formato.soles(Precios.calcular(r).total)}</button>`,
    };
  }

  // Paso 2: elegir paseador
  static paseador() {
    const r = estado.reserva;
    const distrito = estado.usuario.distrito;
    // Primero los paseadores de tu distrito
    const lista = [...CONFIG.paseadores].sort((a, b) => (b.distrito === distrito) - (a.distrito === distrito));
    return {
      contenido: `<p class="suave">Todos pasaron revisión de identidad y antecedentes.</p>
        ${lista.map((p) => Componentes.opcion('elegirPaseador', p.id, p.id === r.paseadorId,
          Componentes.fichaPaseador(p, p.distrito === distrito ? '<span class="etiqueta">En tu distrito</span>' : '')
          + (p.id === r.paseadorId ? `<small style="margin-top:8px">${p.sobre}</small>` : ''))
          + Componentes.enlacePerfil(p.id)).join('')}`,
      pie: `<button class="boton" data-accion="continuarPaseador" ${r.paseadorId ? '' : 'disabled'}>
        ${r.paseadorId ? 'Continuar con ' + Catalogo.paseador(r.paseadorId).nombre : 'Elige un paseador'}</button>`,
    };
  }

  // Paso 3: precio fijo, o negociado tipo inDrive
  static precio() {
    const r = estado.reserva;
    if (!r.paseadorId) return Navegacion.irA('paseador', 'atras');
    const p = Catalogo.paseador(r.paseadorId);
    const tipo = Catalogo.tipo(r.tipo);
    const tarjeta = `<div class="tarjeta">${Componentes.fichaPaseador(p)}</div>`;
    const continuar = '<button class="boton" data-accion="continuarPrecio">Continuar al pago</button>';

    // Caso A: precio fijo (planes y paseos especiales)
    if (!Precios.seNegocia(r)) {
      const plan = Catalogo.plan(r.frecuencia);
      const [titulo, monto, motivo] = r.frecuencia === 'usarPlan'
        ? ['Incluido en tu plan', 0, 'Este paseo ya está pagado con tu plan.']
        : plan ? ['Precio del plan', plan.precio, 'Los planes tienen precio fijo y no pagan cargo por servicio.']
        : ['Tarifa fija por hora', tipo.precio, 'Este servicio requiere atención y experiencia especial, por eso no se negocia.'];
      return {
        contenido: `${tarjeta}<div class="tarjeta centrado"><small>${titulo}</small><div class="monto">${Formato.soles(monto)}</div><small>${motivo}</small></div>`,
        pie: continuar,
      };
    }

    // Caso B: precio tipo inDrive
    const { minimo, maximo, paso } = CONFIG.negociacion;
    r.oferta = Math.min(maximo, Math.max(minimo, r.oferta));
    const fase = r.negociacion?.estado;
    const nota = r.dosPerros
      ? `<p class="nota">Propones el precio del primer perro. El segundo tiene ${Formato.porciento(CONFIG.precios.descuentoSegundoPerro)} de descuento.</p>` : '';

    if (!fase) {
      return {
        contenido: `${tarjeta}
          <div class="tarjeta centrado"><strong>¿Cuánto propones por 1 hora?</strong>
            <div class="fila ajuste">
              <button class="redondo" data-accion="ajustar" data-valor="-1" aria-label="Bajar precio">−</button>
              <div class="monto" id="monto">${Formato.soles(r.oferta)}</div>
              <button class="redondo" data-accion="ajustar" data-valor="1" aria-label="Subir precio">+</button>
            </div>
            <input type="range" id="rango" data-campo="oferta" min="${minimo}" max="${maximo}" step="${paso}" value="${r.oferta}" aria-label="Precio propuesto">
            <div class="fila separada"><small>Mín. ${Formato.soles(minimo)}</small><small>Máx. ${Formato.soles(maximo)}</small></div>
            <small>Tarifa de referencia: ${Formato.soles(tipo.precio)}</small>
          </div>${nota}`,
        pie: '<button class="boton" data-accion="enviarPropuesta">Enviar propuesta</button>',
      };
    }

    // Qué se ve según la respuesta del paseador
    const respuestas = {
      esperando: `<div class="tarjeta respuesta"><strong>${p.nombre} está revisando tu propuesta de ${Formato.soles(r.oferta)}</strong>
          <div class="puntos"><i></i><i></i><i></i></div></div>`,
      contraoferta: `<div class="tarjeta destacada respuesta centrado"><strong>🔁 ${p.nombre} te hace una contraoferta</strong>
          <div class="monto">${Formato.soles(r.negociacion.monto || 0)}</div><small>Tú propusiste ${Formato.soles(r.oferta)}</small></div>`,
      aceptada: `<div class="tarjeta destacada respuesta centrado"><strong>✅ ¡Trato hecho! ${p.nombre} aceptó</strong>
          <div class="monto">${Formato.soles(r.negociacion.monto || 0)}</div><small>por 1 hora de paseo</small></div>`,
    };
    const pies = {
      esperando: '<button class="boton" disabled>Esperando respuesta…</button>',
      contraoferta: `<button class="boton" data-accion="aceptarContraoferta">Aceptar ${Formato.soles(r.negociacion.monto || 0)}</button>
          <button class="boton secundario" data-accion="otraPropuesta">Proponer otro monto</button>`,
      aceptada: `${continuar}<button class="enlace" data-accion="otraPropuesta">Cambiar propuesta</button>`,
    };
    return { contenido: tarjeta + respuestas[fase] + nota, pie: pies[fase] };
  }

  // Paso 4: resumen, código de referido y método de pago
  static pago() {
    const r = estado.reserva;
    if (!r.paseadorId) return Navegacion.irA('paseador', 'atras');
    if (Precios.seNegocia(r) && Precios.acordado(r) === null) return Navegacion.irA('precio', 'atras');
    const p = Catalogo.paseador(r.paseadorId);
    const { lineas, total } = Precios.calcular(r);

    return {
      contenido: `
        <div class="tarjeta">${Componentes.fichaPaseador(p)}
          <dl class="datos">
            <dt>Servicio</dt><dd>${Catalogo.tipo(r.tipo).nombre}</dd>
            <dt>Pasea</dt><dd>${Formato.limpiar(Reserva.nombresPerros(r.dosPerros))}</dd>
            <dt>Recojo</dt><dd>En tu domicilio · ${estado.usuario.distrito}</dd>
            <dt>Seguimiento</dt><dd>📡 GPS incluido</dd>
          </dl></div>
        <div class="tarjeta">${Componentes.recibo(lineas, total)}</div>
        ${r.frecuencia === 'usarPlan' ? '' : r.codigo
          ? `<div class="tarjeta fila"><span class="crece"><strong>🎁 Código ${Formato.limpiar(r.codigo)} aplicado</strong></span>
               <button class="chip" data-accion="quitarCodigo">Quitar</button></div>`
          : `<form data-form="referido" class="en-linea">
               <input class="entrada" name="codigo" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="Código de referido" aria-label="Código de referido">
               <button class="boton secundario">Aplicar</button></form>
             <p class="nota">Código para probar: ${CONFIG.precios.codigosReferido[0]}</p>`}
        ${total > 0 ? `<h3>Método de pago</h3>
          <div class="metodos">${CONFIG.metodosPago.map((m) => Componentes.opcion('metodoPago', m.id, m.id === r.metodoPago,
            `<span>${m.icono}</span>${m.nombre}`)).join('')}</div>
          <p class="nota">Pago simulado: no se cobra nada ni se piden datos bancarios.</p>` : ''}`,
      pie: `<button class="boton" data-accion="confirmar">Confirmar reserva${total > 0 ? ' · ' + Formato.soles(total) : ''}</button>`,
    };
  }
}
