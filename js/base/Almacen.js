'use strict';
/* =====================================================================
   CLASE Almacen
   Qué hace: guarda y carga los datos en la memoria del navegador
   (localStorage). No hay servidor: cada celular tiene sus propios datos.
   La usan: todas las clases que cambian algún dato.
   ===================================================================== */
class Almacen {
  static CLAVE = 'petxi-datos-v1';   // nombre del "cajón" donde se guarda todo

  // Una reserva vacía, lista para armarse
  static reservaNueva() {
    return {
      tipo: CONFIG.tiposPaseo[0].id, frecuencia: 'ocasional', dosPerros: false, bozal: false,
      paseadorId: null, oferta: CONFIG.negociacion.sugerido, negociacion: null,
      codigo: '', metodoPago: CONFIG.metodosPago[0].id,
    };
  }

  // Cómo están los datos la primera vez que se abre la app
  static estadoInicial() {
    return {
      usuario: null,                   // { tutor, perro, perro2, raza, edad, distrito }
      reserva: Almacen.reservaNueva(), // la reserva que se está armando
      paseoActivo: null,               // el paseo en curso
      historial: [],                   // paseos terminados (con calificación)
      plan: null,                      // plan comprado y paseos que quedan
      avisos: [],                      // notificaciones
      chats: { paseador: [], soporte: [] },
      sinLeer: 0,                      // mensajes del paseador sin leer
      velocidad: null,                 // velocidad de la simulación (null = la inicial)
      ocultarInstalar: false,
    };
  }

  // Un paseo guardado por la versión anterior (sin reloj) se pone al día para que no falle
  static adaptar(datos) {
    const p = datos.paseoActivo;
    if (!p || p.reloj) return datos;
    Object.assign(p, { reloj: { segundos: 0, desde: Date.now() }, pin: '4821', fotos: [],
      avisoCerca: false, eventosAvisados: 0, llegoEn: null, puerta: null });
    if (p.fase === 'encamino') p.creado = Date.now();
    else Object.assign(p, { fase: 'envivo', inicio: Date.now(), horaRecojo: Date.now() });
    return datos;
  }

  static cargar() {
    try {
      const guardado = JSON.parse(localStorage.getItem(Almacen.CLAVE));   // texto → objeto
      if (guardado) {
        const datos = { ...Almacen.estadoInicial(), ...guardado };
        if (datos.reserva.negociacion?.estado === 'esperando') datos.reserva.negociacion = null;
        return Almacen.adaptar(datos);
      }
    } catch (error) { console.warn('No se pudieron leer los datos guardados', error); }
    return Almacen.estadoInicial();
  }

  static guardar() {
    try { localStorage.setItem(Almacen.CLAVE, JSON.stringify(estado)); }  // objeto → texto
    catch (error) { console.warn('No se pudo guardar', error); }
  }

  // Borra todo y vuelve a empezar de cero
  static borrar() {
    try { localStorage.removeItem(Almacen.CLAVE); } catch { /* sin almacenamiento */ }
    estado = Almacen.estadoInicial();
  }
}

// TODA la información de la app vive en esta variable
let estado = Almacen.cargar();
