'use strict';
/* =====================================================================
   CLASE Referidos
   Qué hace: los códigos de descuento por invitar a un amigo.
   La usan: app.js, PantallasReserva y PantallaPerfil.
   Los códigos válidos están en js/config.js → precios.codigosReferido.
   ===================================================================== */
class Referidos {
  // Tu propio código, por ejemplo "PETXI-MARIA"
  static miCodigo() {
    return 'PETXI-' + (Formato.sinTildes(estado.usuario.tutor).split(' ')[0].replace(/[^a-z0-9]/g, '') || 'amigo').toUpperCase();
  }

  // Recibe el formulario del código en la pantalla de pago
  static aplicar(datos) {
    const codigo = datos.get('codigo').trim().toUpperCase();
    const validos = CONFIG.precios.codigosReferido.map((c) => c.toUpperCase());
    let error = '';
    if (!codigo) error = 'Escribe un código';
    else if (codigo === Referidos.miCodigo()) error = 'No puedes usar tu propio código';
    else if (!validos.includes(codigo)) error = 'Ese código no existe';
    else if (estado.historial.some((h) => h.codigo === codigo)) error = 'Ya usaste ese código';
    if (error) return Avisos.mostrar(error, '', '⚠️');
    estado.reserva.codigo = codigo;
    Reserva.actualizar();
    Avisos.mostrar('¡Código aplicado!', `Descuento de ${Formato.soles(CONFIG.precios.descuentoReferido)}`, '🎁');
  }

  static quitar() {
    estado.reserva.codigo = '';
    Reserva.actualizar();
  }

  static async copiar() {
    try {
      await navigator.clipboard.writeText(Referidos.miCodigo());
      Avisos.mostrar('Código copiado', Referidos.miCodigo(), '📋');
    } catch {
      Avisos.mostrar('Tu código es', Referidos.miCodigo(), '📋');
    }
  }
}
