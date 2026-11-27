'use strict';
/* =====================================================================
   CLASE PantallaBienvenida
   Qué hace: las dos primeras pantallas: bienvenida y registro.
   La usan: Navegacion (para dibujar) y app.js (formulario "registro").
   Cada método de pantalla devuelve { contenido, pie } en HTML.
   ===================================================================== */
class PantallaBienvenida {
  static bienvenida() {
    const T = CONFIG.textos;
    return {
      contenido: `<div class="bienvenida">
          <div class="caja-logo grande">${Componentes.logoPatitas()}</div>
          <h1 class="marca-grande">${CONFIG.marca.parte1}<b>${CONFIG.marca.parte2}</b></h1>
          <p class="eslogan">${T.eslogan}</p>
          <p class="subtitulo">${T.subtitulo}</p>
          <ul class="beneficios">${T.beneficios.map((b) => `<li>${b}</li>`).join('')}</ul>
          ${Componentes.redes()}
        </div>`,
      pie: `<button class="boton" data-accion="empezar">${T.botonEmpezar}</button>
        ${Instalacion.esApp() ? '' : '<button class="enlace" data-accion="instalar">Cómo instalarla en tu celular</button>'}
        <p class="nota">${T.notaDemo}</p>`,
    };
  }

  static registro() {
    return {
      contenido: `<h2>Cuéntanos de ustedes 🐾</h2>
        <form id="form-registro" data-form="registro" novalidate>
          <label class="campo">Tu nombre
            <input class="entrada" name="tutor" maxlength="24" autocomplete="given-name" placeholder="Ej.: Camila"></label>
          <label class="campo">Nombre de tu perro
            <input class="entrada" name="perro" maxlength="18" autocomplete="off" placeholder="Ej.: Luna"></label>
          <fieldset class="campo"><legend>Tu distrito (Lima Top)</legend>
            <div class="fichas">${CONFIG.distritos.map((d) =>
              `<label class="ficha"><input type="radio" name="distrito" value="${d.nombre}"><span>${d.nombre}</span></label>`).join('')}</div>
          </fieldset>
          <p class="error" id="error-form" role="alert"></p>
        </form>
        <p class="nota">Tus datos se guardan solo en este celular.</p>`,
      pie: '<button class="boton" type="submit" form="form-registro">Crear mi perfil</button>',
    };
  }

  // Se ejecuta al enviar el formulario de registro. datos: lo que escribiste
  static crearPerfil(datos) {
    const tutor = datos.get('tutor').trim();
    const perro = datos.get('perro').trim();
    const distrito = datos.get('distrito');
    if (!tutor || !perro || !distrito) {
      $('#error-form').textContent = 'Completa tu nombre, el de tu perro y elige un distrito.';
      return;
    }
    estado.usuario = { tutor, perro, distrito, perro2: '', raza: '', edad: '' };
    Almacen.guardar();
    Navegacion.irA('inicio');
    Avisos.notificar(`¡Listo, ${tutor}!`, `Ya puedes reservar el primer paseo de ${perro}.`, '🎉');
  }
}
