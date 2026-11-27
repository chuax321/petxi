'use strict';
/* =====================================================================
   CLASE Navegacion
   Qué hace: cambia de pantalla. La página tiene un solo "armazón" y aquí
   se borra el contenido anterior y se escribe el nuevo.
   La usan: app.js (botón atrás y menú) y casi todas las clases.
   ===================================================================== */
class Navegacion {
  // Una línea por pantalla.
  // dibujar: método que crea la pantalla · atras: a dónde vuelve ← · paso: indicador de progreso
  // despues: algo que se ejecuta cuando la pantalla ya se ve (por ejemplo, mover el mapa)
  static PANTALLAS = {
    bienvenida: { dibujar: () => PantallaBienvenida.bienvenida(), sinCabecera: true },
    registro:   { dibujar: () => PantallaBienvenida.registro(), titulo: 'Crea tu perfil', atras: 'bienvenida' },
    inicio:     { dibujar: () => PantallaInicio.inicio(), pestana: 'inicio' },
    tipo:       { dibujar: () => PantallasReserva.tipo(), titulo: 'Tipo de paseo', atras: 'inicio', paso: 1, subpaso: 1 },
    paseador:   { dibujar: () => PantallasReserva.paseador(), titulo: 'Elige paseador', atras: 'tipo', paso: 1, subpaso: 2 },
    precio:     { dibujar: () => PantallasReserva.precio(), titulo: 'Precio', atras: 'paseador', paso: 1, subpaso: 3 },
    pago:       { dibujar: () => PantallasReserva.pago(), titulo: 'Resumen y pago', atras: 'precio', paso: 1, subpaso: 4 },
    recojo:     { dibujar: () => PantallasPaseo.recojo(), titulo: 'Recojo', atras: 'inicio', paso: 2 },
    envivo:     { dibujar: () => PantallasPaseo.enVivo(), titulo: 'En vivo', atras: 'inicio', paso: 3, despues: () => Mapa.animar() },
    fin:        { dibujar: () => PantallasPaseo.fin(), titulo: 'Resumen', atras: 'inicio', paso: 4, despues: () => Mapa.moverPerro(1) },
    paseos:     { dibujar: () => PantallasHistorial.lista(), pestana: 'paseos' },
    detalle:    { dibujar: () => PantallasHistorial.detalle(), titulo: 'Detalle del paseo', atras: 'paseos', pestana: 'paseos', despues: () => Mapa.moverPerro(1) },
    perfil:     { dibujar: () => PantallaPerfil.perfil(), pestana: 'perfil' },
  };

  static actual = 'bienvenida';   // la pantalla que se está viendo

  // Cambia de pantalla. animacion: 'adelante', 'atras' o 'fundido'
  static irA(nombre, animacion = 'adelante') {
    Navegacion.actual = nombre;
    Ventana.cerrar();
    Navegacion.mostrar(animacion);
  }

  static volver() {
    const destino = Navegacion.PANTALLAS[Navegacion.actual].atras;
    if (destino) Navegacion.irA(destino, 'atras');
  }

  // Muestra la pantalla actual. Sin animación sirve para "refrescar" tras un cambio.
  static mostrar(animacion = '') {
    const info = Navegacion.PANTALLAS[Navegacion.actual];
    const vista = info.dibujar();                 // { contenido, pie }
    if (!vista) return;                           // la pantalla redirigió a otra

    $('#app').dataset.pantalla = Navegacion.actual;
    $('#app').classList.toggle('con-menu', Boolean(info.pestana));
    $('#cabecera').innerHTML = Componentes.cabecera(info);

    const principal = $('#pantalla');
    const desplazamiento = principal.scrollTop;
    principal.innerHTML = `<section class="vista ${animacion}">${vista.contenido}</section>`;
    principal.scrollTop = animacion ? 0 : desplazamiento;

    $('#pie').innerHTML = vista.pie || '';
    $('#menu').hidden = !info.pestana;
    document.querySelectorAll('#menu button').forEach((b) => b.classList.toggle('activo', b.dataset.valor === info.pestana));
    if (info.despues) info.despues();
  }
}
