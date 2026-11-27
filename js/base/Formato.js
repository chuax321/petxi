'use strict';
/* =====================================================================
   CLASE Formato
   Qué hace: convierte datos en texto bonito y seguro (soles, horas, fechas).
   La usan: casi todas las pantallas.
   ===================================================================== */

// Atajo para buscar un elemento de la página. Ejemplo: $('#pie')
const $ = (selector) => document.querySelector(selector);

class Formato {
  // Evita que un texto escrito por el usuario se interprete como código HTML
  static limpiar(texto) {
    return String(texto ?? '').replace(/[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Reemplaza {perro}, {paseador}, etc. dentro de un texto
  static rellenar(plantilla, datos) {
    return plantilla.replace(/\{(\w+)\}/g, (todo, clave) => datos[clave] ?? todo);
  }

  // Deja 2 decimales (evita resultados como 14.300000000000002)
  static redondear(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  // 7.5 → "S/ 7.50"      -5 → "− S/ 5.00"
  static soles(n) {
    return (n < 0 ? '− ' : '') + CONFIG.moneda + ' ' + Math.abs(n).toFixed(2);
  }

  // 0.35 → "35 %"
  static porciento(n) {
    return Math.round(n * 100) + ' %';
  }

  // Recibe milisegundos y devuelve algo como "10:40 p. m."
  static hora(ms) {
    return new Date(ms).toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' });
  }

  // Recibe milisegundos y devuelve algo como "jue, 26 nov."
  static fecha(ms) {
    return new Date(ms).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  // Recibe segundos y devuelve un cronómetro: 75 → "1:15"
  static cronometro(segundos) {
    const total = Math.max(0, Math.floor(segundos));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  // Pasa a minúsculas y quita las tildes (sirve para comparar textos del chat)
  static sinTildes(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
}
