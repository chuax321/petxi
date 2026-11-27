'use strict';
/* =====================================================================
   CLASE Ciudad
   Qué hace: dibuja el barrio del mapa (calles, manzanas, parque, mar y
   nombres) y sabe en qué calle está un punto. Es un mapa REFERENCIAL:
   un dibujo SVG, no un mapa real.
   La usan: Mapa, Recorrido, Seguimiento y Chat.
   Los nombres de las calles se cambian en js/config.js → distritos.
   ===================================================================== */
class Ciudad {
  static ANCHO = 600;
  static ALTO = 540;

  // Cada calle: su posición (x si es vertical, y si es horizontal) y dónde va su nombre
  static CALLES = [
    { id: 'v90',  x: 90,  rotulo: 400 },
    { id: 'v190', x: 190, rotulo: 300 },
    { id: 'v300', x: 300, rotulo: 420 },
    { id: 'v410', x: 410, rotulo: 200 },
    { id: 'v520', x: 520, rotulo: 110 },
    { id: 'h50',  y: 50 },
    { id: 'h150', y: 150 },
    { id: 'h250', y: 250, rotulo: 465, avenida: true },
    { id: 'h350', y: 350, rotulo: 245 },
    { id: 'h450', y: 450, rotulo: 560 },
  ];

  static enParque({ x, y }) {
    const p = CONFIG.mapa.parque;
    return x >= p.x && x <= p.x + p.ancho && y >= p.y && y <= p.y + p.alto;
  }

  // Nombre del lugar donde está un punto de la ruta: el parque o la calle
  static lugar(ruta, avance, distrito) {
    const zona = Catalogo.distrito(distrito);
    const punto = Ruta.punto(ruta, avance);
    if (Ciudad.enParque(punto)) return { nombre: zona.parque, enParque: true };
    const [x1, y1] = ruta[punto.tramo - 1];
    const [x2] = ruta[punto.tramo];
    const vertical = x1 === x2;     // ¿este tramo va de arriba a abajo?
    const calle = Ciudad.CALLES.find((c) => zona.calles[c.id]
      && (vertical ? c.x === x1 : c.y === y1));
    // Los únicos tramos sin calle con nombre son las entradas del parque
    return calle ? { nombre: zona.calles[calle.id], enParque: false } : { nombre: zona.parque, enParque: true };
  }

  // Todo el dibujo del barrio, en orden de abajo hacia arriba
  static dibujar(distrito) {
    const zona = Catalogo.distrito(distrito);
    return `<rect width="${Ciudad.ANCHO}" height="${Ciudad.ALTO}" fill="#EEEDE8"/>
      ${zona.mar ? Ciudad.mar() : ''}
      ${Ciudad.manzanas(zona.mar)}
      ${Ciudad.parque(zona)}
      ${Ciudad.calles(zona.mar)}
      ${Ciudad.nombres(zona)}
      ${Ciudad.lugares()}`;
  }

  // Océano y acantilado, para los distritos con costa
  static mar() {
    return `<rect width="56" height="540" fill="#A6D6EF"/>
      <path d="M8 60q8-6 16 0t16 0M14 150q8-6 16 0t16 0M6 330q8-6 16 0t16 0M16 440q8-6 16 0t16 0M10 515q8-6 16 0"
            fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
      <rect x="56" width="24" height="540" fill="#C9E3B5"/>
      <path d="M68 0V540" stroke="#D9A066" stroke-width="3" stroke-dasharray="8 5"/>
      <text class="rotulo mar" transform="translate(32 260) rotate(-90)">Océano Pacífico</text>`;
  }

  // Manzanas con edificios. Usa números "al azar" que siempre salen iguales.
  static manzanas(conMar) {
    const columnas = [0, 90, 190, 300, 410, 520, 600];
    const filas = [0, 50, 150, 250, 350, 450, 540];
    let semilla = 7;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    const piezas = [];
    for (let i = 0; i < columnas.length - 1; i++) {
      for (let j = 0; j < filas.length - 1; j++) {
        if (conMar && i === 0) continue;                       // ahí está el mar
        if ((i === 1 || i === 2) && (j === 1 || j === 2)) continue;   // ahí está el parque
        const x1 = columnas[i] + 13, x2 = columnas[i + 1] - 13;
        const y1 = filas[j] + 13, y2 = filas[j + 1] - 13;
        const anchoN = Math.max(1, Math.round((x2 - x1) / 36));
        const altoN = Math.max(1, Math.round((y2 - y1) / 38));
        const w = (x2 - x1) / anchoN, h = (y2 - y1) / altoN;
        for (let a = 0; a < anchoN; a++) {
          for (let b = 0; b < altoN; b++) {
            const suerte = azar();
            const color = suerte < 0.08 ? '#D3E7C8' : ['#E0DDD5', '#D9D5CC', '#E5E2DB'][Math.floor(azar() * 3)];
            piezas.push(`<rect x="${(x1 + a * w + 1.5).toFixed(1)}" y="${(y1 + b * h + 1.5).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${(h - 3).toFixed(1)}" rx="3" fill="${color}"/>`);
          }
        }
      }
    }
    return piezas.join('');
  }

  // Parque con sendero, árboles, zona canina y laguna
  static parque(zona) {
    const { x, y, ancho, alto } = CONFIG.mapa.parque;
    const ruta = CONFIG.mapa.rutaPaseo;
    const dentro = ruta.map(([px, py]) => Ciudad.enParque({ x: px, y: py }));
    const sendero = ruta.slice(dentro.indexOf(true) - 1, dentro.lastIndexOf(true) + 2);
    const arboles = [[112, 74], [134, 68], [258, 70], [279, 90], [281, 118], [282, 180], [279, 212], [262, 228],
      [106, 224], [124, 232], [146, 234], [232, 136], [242, 175], [141, 122], [205, 135], [104, 98], [248, 214]];
    return `<rect x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="14" fill="#C8E6B8" stroke="#A9D198" stroke-width="2"/>
      <polyline points="${Ruta.texto(sendero)}" fill="none" stroke="#F0E7D3" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>
      ${zona.mar ? '' : '<ellipse cx="165" cy="190" rx="23" ry="13" fill="#A9D8F2" stroke="#86C2E4" stroke-width="2"/>'}
      <circle cx="180" cy="117" r="17" fill="#EADBBE" stroke="#B88A55" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="180" y="122" class="emoji-mapa">🐕</text>
      <text x="180" y="143" class="rotulo chico">Zona canina</text>
      ${arboles.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="#8DC27A"/><circle cx="${a}" cy="${b}" r="3" fill="#6FA860"/>`).join('')}
      <text x="${x + ancho / 2}" y="${y + 16}" class="rotulo parque">${zona.parque}</text>`;
  }

  // Calles: primero el borde gris y encima el asfalto blanco (la avenida es amarilla)
  static calles(conMar) {
    const { x, y, ancho, alto } = CONFIG.mapa.parque;
    const lineas = (calle) => {
      if (calle.x !== undefined) {                              // vertical
        const cruzaParque = calle.x > x && calle.x < x + ancho;
        return cruzaParque ? [`M${calle.x} 0V${y - 10}`, `M${calle.x} ${y + alto + 10}V540`] : [`M${calle.x} 0V540`];
      }
      const inicio = conMar ? 90 : 0;                           // horizontal
      const cruzaParque = calle.y > y && calle.y < y + alto;
      return cruzaParque ? [`M${inicio} ${calle.y}H${x - 10}`, `M${x + ancho + 10} ${calle.y}H600`] : [`M${inicio} ${calle.y}H600`];
    };
    const normales = Ciudad.CALLES.filter((c) => !c.avenida).flatMap(lineas).join('');
    const avenidas = Ciudad.CALLES.filter((c) => c.avenida).flatMap(lineas).join('');
    const trazo = (d, color, grosor, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" ${extra}/>`;
    return trazo(normales, '#D6D2C8', 19) + trazo(avenidas, '#E5C86E', 27)
      + trazo(normales, '#fff', 15) + trazo(avenidas, '#FCEBAF', 23)
      + trazo(avenidas, '#fff', 1.5, 'stroke-dasharray="9 8"');
  }

  static nombres(zona) {
    return Ciudad.CALLES.filter((c) => c.rotulo && zona.calles[c.id]).map((c) => (c.x !== undefined
      ? `<text class="rotulo" transform="translate(${c.x + 3.5} ${c.rotulo}) rotate(-90)">${zona.calles[c.id]}</text>`
      : `<text class="rotulo" x="${c.rotulo}" y="${c.y + 3.5}">${zona.calles[c.id]}</text>`)).join('');
  }

  // Lugares de referencia
  static lugares() {
    return [['🏥', 'Veterinaria', 355, 300], ['☕', 'Café', 245, 400], ['🏫', 'Colegio', 465, 100], ['🛒', 'Bodega', 355, 100]]
      .map(([icono, nombre, x, y]) => `<circle cx="${x}" cy="${y - 5}" r="10" fill="#fff"/><text x="${x}" y="${y}" class="emoji-mapa">${icono}</text>
        <text x="${x}" y="${y + 17}" class="rotulo chico">${nombre}</text>`).join('');
  }
}
