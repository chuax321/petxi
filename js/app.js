'use strict';
/* =====================================================================
   app.js: el "interruptor" de la app (no es una clase)
   1) Dice qué hace cada botón y cada formulario.
   2) Escucha los toques del usuario.
   3) Enciende la app.

   ¿Quieres saber qué hace un botón? Mira su data-accion en la pantalla,
   búscalo aquí abajo y verás qué clase y método se ejecutan.
   ===================================================================== */

// ---------- 1) Botones: data-accion="nombre" ----------
const ACCIONES = {
  // Moverse
  atras:               ()           => Navegacion.volver(),
  pestana:             (nombre)     => Navegacion.irA(nombre, 'fundido'),
  empezar:             ()           => Navegacion.irA(estado.usuario ? 'inicio' : 'registro'),
  // Reservar
  reservar:            (tipoId)     => Reserva.empezar(tipoId),
  repetir:             (paseadorId) => Reserva.empezar(null, paseadorId),
  dosPerros:           ()           => Reserva.cambiarDosPerros(),
  elegirTipo:          (id)         => Reserva.elegirTipo(id),
  elegirFrecuencia:    (id)         => Reserva.elegirFrecuencia(id),
  bozal:               ()           => Reserva.cambiarBozal(),
  continuarTipo:       ()           => Reserva.continuarTipo(),
  elegirPaseador:      (id)         => Reserva.elegirPaseador(id),
  continuarPaseador:   ()           => Navegacion.irA('precio'),
  // Precio tipo inDrive
  ajustar:             (direccion)  => Negociacion.ajustar(direccion),
  enviarPropuesta:     ()           => Negociacion.enviarPropuesta(),
  aceptarContraoferta: ()           => Negociacion.aceptarContraoferta(),
  otraPropuesta:       ()           => Negociacion.otraPropuesta(),
  continuarPrecio:     ()           => Navegacion.irA('pago'),
  // Pago
  metodoPago:          (id)         => Reserva.elegirMetodoPago(id),
  quitarCodigo:        ()           => Referidos.quitar(),
  confirmar:           ()           => Reserva.confirmar(),
  verPaseador:         (id)         => VentanaPaseador.abrir(id),
  elegirDesdePerfil:   (id)         => { Ventana.cerrar(); Reserva.elegirPaseador(id); },
  // Paseo en curso
  abrirPaseo:          ()           => Paseo.abrir(),
  entregar:            ()           => Paseo.entregar(),
  noCoincide:          ()           => Paseo.noCoincide(),
  verEnVivo:           ()           => Paseo.verEnVivo(),
  cancelarPaseo:       ()           => Paseo.preguntarCancelar(),
  // Simulación: velocidad y cámara del mapa
  velocidad:           (factor)     => Reloj.cambiarVelocidad(factor),
  camara:              ()           => Mapa.alternarCamara(),
  // Historial y calificación
  verDetalle:          (id)         => PantallasHistorial.verDetalle(id),
  estrella:            (n)          => Calificacion.marcarEstrellas(n),
  etiqueta:            (texto)      => Calificacion.marcarEtiqueta(texto),
  enviarCalificacion:  (id)         => Calificacion.enviar(id),
  // Avisos, ventanas y chat
  verAvisos:           ()           => Avisos.verLista(),
  cerrarAviso:         ()           => Avisos.cerrar(),
  // Tocar una notificación del paseo abre el paseo (o su reporte, si ya terminó)
  abrirDesdeAviso:     ()           => {
    Avisos.cerrar();
    if (estado.paseoActivo) Paseo.abrir();
    else if (estado.historial[0]) PantallasHistorial.verDetalle(estado.historial[0].id);
  },
  cerrarCapa:          ()           => Ventana.cerrar(),
  confirmarSi:         ()           => Ventana.confirmarSi(),
  chat:                (canal)      => Chat.abrir(canal),
  respuestaRapida:     (texto)      => Chat.enviar(texto),
  // Perfil e instalación
  instalar:            ()           => Instalacion.verInstrucciones(),
  ocultarInstalar:     ()           => Instalacion.ocultarTarjeta(),
  copiarCodigo:        ()           => Referidos.copiar(),
  compartir:           ()           => PantallaPerfil.compartir(),
  reiniciar:           ()           => PantallaPerfil.preguntarReinicio(),
};

// ---------- 1b) Formularios: data-form="nombre" ----------
const FORMULARIOS = {
  registro: (datos) => PantallaBienvenida.crearPerfil(datos),
  referido: (datos) => Referidos.aplicar(datos),
  perfil:   (datos) => PantallaPerfil.guardar(datos),
  mensaje:  (datos, formulario) => { Chat.enviar(datos.get('texto')); formulario.reset(); },
};

// ---------- 2) Un solo "oyente" para todos los botones, formularios y campos ----------
document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (boton && !boton.disabled) ACCIONES[boton.dataset.accion]?.(boton.dataset.valor);
});
document.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const formulario = evento.target;
  FORMULARIOS[formulario.dataset.form]?.(new FormData(formulario), formulario);
});
// Campos que se guardan mientras escribes: data-campo="nombre"
document.addEventListener('input', (evento) => {
  const { campo } = evento.target.dataset;
  const { value } = evento.target;
  if (campo === 'comentario') Calificacion.escribirComentario(value);
  if (campo === 'perro2') Reserva.escribirSegundoPerro(value);
  if (campo === 'oferta') Negociacion.fijarOferta(Number(value));
});

// Botón "atrás" de Android: retrocede dentro de la app en vez de cerrarla
document.addEventListener('click', () => history.pushState(null, ''), { once: true });
window.addEventListener('popstate', () => {
  if (!$('#capa').hidden) { if (!$('#capa').dataset.bloqueada) Ventana.cerrar(); }
  else if (Navegacion.PANTALLAS[Navegacion.actual].atras) Navegacion.volver();
  else return;
  history.pushState(null, '');
});

// Dos ajustes para iPhone: que los botones "se hundan" al tocarlos
// y que la pantalla regrese a su sitio al cerrar el teclado
document.addEventListener('touchstart', () => {}, { passive: true });
document.addEventListener('focusout', () => window.scrollTo(0, 0));

// ---------- 3) Encender la app ----------
$('#menu').innerHTML = [['inicio', 'Inicio'], ['paseos', 'Mis paseos'], ['perfil', 'Perfil']]
  .map(([id, nombre]) => `<button data-accion="pestana" data-valor="${id}">${Componentes.icono(id)}<span>${nombre}</span></button>`).join('');
Instalacion.preparar();
Navegacion.irA(estado.usuario ? 'inicio' : 'bienvenida', 'fundido');
setInterval(() => Paseo.motor(), 250);
// Al volver a la app: pone al día el paseo y vuelve a dejar la pantalla encendida
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  Paseo.motor();
  if (Seguimiento.activo()) Seguimiento.mantenerPantalla();
});
