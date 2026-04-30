export const generarBloquesHorarios = () => {
  const bloques = [];
  for (let hora = 9; hora < 17; hora += 1) {
    bloques.push(`${String(hora).padStart(2, '0')}:00`);
    bloques.push(`${String(hora).padStart(2, '0')}:30`);
  }
  return bloques;
};

export const normalizarHora = (hora) => String(hora || '').slice(0, 5);

export const sumarMinutos = (hora, minutos = 30) => {
  if (!hora) return '';
  const [horas, mins] = hora.split(':').map(Number);
  const fecha = new Date();
  fecha.setHours(horas, mins + minutos, 0, 0);
  return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
};

export const crearBloquesRango = (horaInicio, horaFinal) => {
  const bloques = [];
  let cursor = normalizarHora(horaInicio);
  const final = normalizarHora(horaFinal);

  while (cursor && final && cursor < final) {
    const siguiente = sumarMinutos(cursor);
    bloques.push({ inicio: cursor, fin: siguiente });
    cursor = siguiente;
  }

  return bloques;
};

export const normalizarBloquesDisponibles = (datos = []) => (
  (typeof datos === 'string' ? JSON.parse(datos) : datos)
    .map((registro) => ({
      inicio: normalizarHora(registro.hora_inicio_bloque || registro.hora_Inicio_Bloque || registro.inicio),
      fin: normalizarHora(registro.hora_fin_bloque || registro.hora_Fin_Bloque || registro.fin),
    }))
    .filter((bloque) => bloque.inicio && bloque.fin)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
);

export const unirBloquesDisponibles = (bloques, adicionales = []) => {
  const mapa = new Map();
  [...bloques, ...adicionales].forEach((bloque) => {
    if (bloque.inicio && bloque.fin) {
      mapa.set(`${bloque.inicio}-${bloque.fin}`, bloque);
    }
  });

  return [...mapa.values()].sort((a, b) => a.inicio.localeCompare(b.inicio));
};

export const obtenerHorasInicioDisponibles = (bloques = []) => (
  [...new Set(bloques.map((bloque) => bloque.inicio))].sort()
);

export const obtenerHorasFinalesDisponibles = (bloques = [], horaInicio) => {
  const finales = [];
  let cursor = normalizarHora(horaInicio);

  while (cursor) {
    const bloque = bloques.find((registro) => registro.inicio === cursor);
    if (!bloque) break;
    finales.push(bloque.fin);
    cursor = bloque.fin;
  }

  return finales;
};

export const puedeUsarRango = (bloques = [], horaInicio, horaFinal) => {
  const finales = obtenerHorasFinalesDisponibles(bloques, horaInicio);
  return finales.includes(normalizarHora(horaFinal));
};

export const obtenerRangoFechas = () => {
  const hoy = new Date();
  const max = new Date(hoy);
  max.setDate(hoy.getDate() + 30);

  return {
    min: aFechaInput(hoy),
    max: aFechaInput(max),
  };
};

export const aFechaInput = (fecha) => {
  const local = new Date(fecha);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 10);
};

export const esFinSemana = (fecha) => {
  if (!fecha) return false;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const fechaLocal = new Date(anio, mes - 1, dia);
  return fechaLocal.getDay() === 0 || fechaLocal.getDay() === 6;
};

export const formatearFecha = (fecha) => {
  if (!fecha) return 'Sin fecha';
  const [anio, mes, dia] = String(fecha).slice(0, 10).split('-').map(Number);
  const fechaLocal = new Date(anio, mes - 1, dia);
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(fechaLocal);
};

export const formatearHora = (hora) => {
  if (!hora) return '--:--';
  return String(hora).slice(0, 5);
};

export const obtenerMensajeError = (error, mensajeRespaldo = 'No se pudo completar la operacion') => (
  error?.response?.data?.error
  || error?.response?.data?.msg
  || error?.message
  || mensajeRespaldo
);

export const estadoReservaClase = (estado) => {
  const normalizado = String(estado || '').toUpperCase();
  if (normalizado === 'ACEPTADA') return 'insignia insignia-exito';
  if (normalizado === 'RECHAZADA') return 'insignia insignia-peligro';
  if (normalizado === 'VENCIDA') return 'insignia insignia-neutra';
  return 'insignia insignia-advertencia';
};

export const normalizarLista = (datos) => {
  if (Array.isArray(datos)) return datos;
  if (Array.isArray(datos?.data)) return datos.data;
  if (Array.isArray(datos?.items)) return datos.items;
  return [];
};

export const filtrarTexto = (registros, texto, campos) => {
  const consulta = String(texto || '').trim().toLowerCase();
  if (!consulta) return registros;

  return registros.filter((registro) => (
    campos.some((campo) => String(registro[campo] || '').toLowerCase().includes(consulta))
  ));
};

export const ordenarReservas = (reservas) => (
  [...reservas].sort((a, b) => {
    const fechaA = `${a.fecha_reserva || ''} ${a.hora_inicio || ''}`;
    const fechaB = `${b.fecha_reserva || ''} ${b.hora_inicio || ''}`;
    return fechaA.localeCompare(fechaB);
  })
);
