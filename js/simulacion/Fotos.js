'use strict';
/* =====================================================================
   CLASE Fotos
   Qué hace: las "fotos" que envía el paseador. En la demo son dibujos.
   La usan: Paseo, Chat y ReportePaseo.
   ===================================================================== */
class Fotos {
  // Datos de una foto nueva. escena: 'juego', 'agua' o 'paseo'
  static nueva(paseo, hora, escena = 'paseo') {
    return { escena, hora, distrito: paseo.distrito, dos: paseo.dosPerros };
  }

  static html({ escena, hora, distrito, dos }) {
    const zona = Catalogo.distrito(distrito);
    const accesorio = { juego: '🎾', agua: '💧', paseo: '🌼' }[escena] || '🌼';
    const fondo = zona.mar
      ? '<rect y="84" width="320" height="40" fill="#6FB7DD"/><path d="M14 96h42M96 108h56M196 94h60M262 110h40" stroke="#fff" stroke-width="2" opacity=".7"/>'
      : '<path d="M0 124Q60 66 140 108T320 92V130H0Z" fill="#A6D58F"/>';
    const arbol = (x, y, r) => `<rect x="${x - 4}" y="${y}" width="8" height="${r + 18}" fill="#8A6242"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5E9E4F"/>`;
    return `<svg class="foto" viewBox="0 0 320 200" role="img" aria-label="Foto del paseo en ${zona.parque}">
      <rect width="320" height="200" fill="#BFE4FA"/>
      <circle cx="268" cy="36" r="19" fill="#FFD66B"/>
      <g fill="#fff"><ellipse cx="72" cy="40" rx="30" ry="11"/><ellipse cx="94" cy="33" rx="20" ry="12"/></g>
      ${fondo}
      <rect y="122" width="320" height="78" fill="#83C167"/>
      ${arbol(36, 92, 24)}${arbol(292, 104, 20)}
      <ellipse cx="${dos ? 164 : 156}" cy="166" rx="${dos ? 86 : 52}" ry="8" fill="#000" opacity=".14"/>
      <text x="${dos ? 128 : 156}" y="165" font-size="70" text-anchor="middle">🐕</text>
      ${dos ? '<text x="205" y="166" font-size="56" text-anchor="middle">🐩</text>' : ''}
      <text x="${dos ? 238 : 202}" y="170" font-size="30">${accesorio}</text>
      <rect y="176" width="320" height="24" fill="#0B2540" opacity=".7"/>
      <text x="10" y="192.5" font-size="12.5" font-weight="700" fill="#fff">📍 ${zona.parque} · ${Formato.hora(hora)}</text>
    </svg>`;
  }
}
