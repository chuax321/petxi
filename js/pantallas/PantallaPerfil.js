'use strict';
/* =====================================================================
   CLASE PantallaPerfil
   Qué hace: "Mi perfil": editar datos, ver tu código y tu plan,
   compartir la app y reiniciar la demo.
   La usan: Navegacion y app.js.
   ===================================================================== */
class PantallaPerfil {
  static perfil() {
    const u = estado.usuario;
    if (!u) return Navegacion.irA('bienvenida', 'fundido');
    const campo = (etiqueta, nombre, extra = '') =>
      `<label class="campo">${etiqueta}<input class="entrada" name="${nombre}" value="${Formato.limpiar(u[nombre])}" autocomplete="off" ${extra}></label>`;
    return {
      contenido: `<h2>Mi perfil</h2>
        <form data-form="perfil" novalidate>
          <h3>Tutor</h3>
          ${campo('Tu nombre', 'tutor', 'maxlength="24"')}
          <label class="campo">Distrito<select class="entrada" name="distrito">${CONFIG.distritos.map((d) =>
            `<option ${d.nombre === u.distrito ? 'selected' : ''}>${d.nombre}</option>`).join('')}</select></label>
          <h3>Tu perro</h3>
          ${campo('Nombre', 'perro', 'maxlength="18"')}
          <div class="dos">${campo('Raza (opcional)', 'raza', 'maxlength="24"')}${campo('Edad en años', 'edad', 'inputmode="numeric" maxlength="2"')}</div>
          ${campo('Segundo perro (opcional)', 'perro2', 'maxlength="18"')}
          <button class="boton">Guardar cambios</button>
        </form>
        <div class="tarjeta"><strong>🎁 Tu código de referido: ${Referidos.miCodigo()}</strong>
          <small>Invita a un amigo: en la app real ambos reciben un descuento en su siguiente paseo.</small>
          <button class="boton secundario" data-accion="copiarCodigo">Copiar código</button></div>
        <div class="tarjeta"><strong>📅 Mi plan</strong>
          <small>${Precios.tienePlan() ? `${estado.plan.nombre}: quedan ${estado.plan.restantes} de ${estado.plan.total} paseos.` : 'No tienes un plan activo.'}</small></div>
        <button class="boton secundario" data-accion="chat" data-valor="soporte">🛟 Ayuda y soporte</button>
        <button class="boton secundario" data-accion="instalar">📲 Instalar la app</button>
        <button class="boton secundario" data-accion="compartir">🔗 Compartir Petxi</button>
        ${Componentes.redes()}
        <button class="boton peligro" data-accion="reiniciar">Reiniciar demo</button>
        <p class="nota">${CONFIG.textos.notaDemo}.<br>Tus datos se guardan solo en este celular.</p>`,
    };
  }

  // Se ejecuta al enviar el formulario del perfil
  static guardar(datos) {
    const nuevo = Object.fromEntries([...datos].map(([clave, valor]) => [clave, valor.trim()]));
    if (!nuevo.tutor || !nuevo.perro) return Avisos.mostrar('Tu nombre y el de tu perro son obligatorios', '', '⚠️');
    Object.assign(estado.usuario, nuevo);
    Almacen.guardar();
    Navegacion.mostrar();
    Avisos.mostrar('Cambios guardados', '', '✅');
  }

  static async compartir() {
    const url = location.href.split(/[?#]/)[0];
    try {
      if (navigator.share) await navigator.share({ title: 'Petxi', text: CONFIG.textos.eslogan, url });
      else { await navigator.clipboard.writeText(url); Avisos.mostrar('Link copiado', url, '🔗'); }
    } catch { /* el usuario cerró el menú de compartir */ }
  }

  static preguntarReinicio() {
    Ventana.preguntar('¿Reiniciar la demo?', 'Se borrarán el perfil, el historial y las calificaciones de este celular.',
      'Sí, reiniciar', () => PantallaPerfil.reiniciar());
  }

  static reiniciar() {
    Almacen.borrar();
    PantallasHistorial.visto = null;
    Calificacion.limpiarBorrador();
    Avisos.cerrar();
    Navegacion.irA('bienvenida', 'fundido');
  }
}
