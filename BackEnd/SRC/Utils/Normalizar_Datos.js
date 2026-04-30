const pick = (source, names, fallback = null) => {
    for (const name of names) {
        if (Object.prototype.hasOwnProperty.call(source || {}, name) && source[name] !== undefined) {
            return source[name];
        }
    }

    return fallback;
};

const nullIfEmpty = (value) => {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    return value;
};

const toIntOrNull = (value) => {
    const normalized = nullIfEmpty(value);

    if (normalized === null) {
        return null;
    }

    const parsed = Number.parseInt(normalized, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const formatDate = (value) => {
    if (!value) {
        return null;
    }

    if (value instanceof Date) {
        return value.toISOString().slice(0, 10);
    }

    return String(value).slice(0, 10);
};

const ensureTimeWithSeconds = (value) => {
    if (!value) {
        return null;
    }

    const text = String(value);
    return text.length === 5 ? `${text}:00` : text;
};

const mapArea = (row) => ({
    id_Area: row.id_area,
    nombre_Area: row.nombre_area
});

const mapTipoEspacio = (row) => ({
    id_Tipo_Espacio: row.id_tipo_espacio,
    titulo_Tipo_Espacio: row.titulo_tipo_espacio
});

const mapEspacio = (row) => ({
    id_Espacio: row.id_espacio,
    id_Tipo_Espacio: row.id_tipo_espacio,
    titulo_Tipo_Espacio: row.titulo_tipo_espacio,
    nombre_Espacio: row.nombre_espacio,
    capacidad: row.capacidad,
    descripcion: row.descripcion,
    estado: row.estado
});

const mapUsuario = (row) => ({
    id_usuario: row.id_usuario,
    nombre: row.nombre,
    rol: row.rol,
    estado: row.estado,
    id_area: row.id_area,
    nombre_area: row.nombre_area
});

const mapReserva = (row) => {
    const fechaReserva = formatDate(row.fecha_reserva);

    return {
        id_reserva: row.id_reserva,
        folio: row.folio,
        token: row.folio,
        nombre_solicito: row.nombre_solicito,
        id_area: row.id_area,
        nombre_area: row.nombre_area,
        id_espacio: row.id_espacio,
        nombre_espacio: row.nombre_espacio,
        id_tipo_espacio: row.id_tipo_espacio,
        titulo_tipo_espacio: row.titulo_tipo_espacio,
        fecha_reserva: fechaReserva,
        hora_inicio: row.hora_inicio,
        hora_final: row.hora_final,
        estado: row.estado,
        descripcion: row.descripcion,
        fecha_creacion: row.fecha_creacion
    };
};

module.exports = {
    pick,
    nullIfEmpty,
    toIntOrNull,
    formatDate,
    ensureTimeWithSeconds,
    mapArea,
    mapTipoEspacio,
    mapEspacio,
    mapUsuario,
    mapReserva
};
