/* Cultural Males - Almacenamiento local compartido (panel y página pública)
 *
 * TEMPORAL: guarda los datos en ESTE navegador (localStorage + IndexedDB).
 * No es un servidor: otros visitantes y otros dispositivos NO ven estos cambios.
 * Cuando exista el backend, solo hay que reemplazar el cuerpo de estas funciones por
 * peticiones a la API; quienes las usan (panel y página pública) no cambian.
 */
(function () {
    'use strict';

    var PREFIJO = 'cm:';
    var NOMBRE_BD = 'cultural-males';
    var TIENDA = 'imagenes';

    /* ---------- Datos sencillos (localStorage) ---------- */
    function leer(clave, porDefecto) {
        try {
            var texto = window.localStorage.getItem(PREFIJO + clave);
            return texto === null ? porDefecto : JSON.parse(texto);
        } catch (e) {
            return porDefecto;
        }
    }

    // Devuelve true si se pudo guardar (puede fallar en modo privado o sin espacio)
    function escribir(clave, valor) {
        try {
            window.localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
            return true;
        } catch (e) {
            return false;
        }
    }

    function borrar(clave) {
        try { window.localStorage.removeItem(PREFIJO + clave); } catch (e) { /* sin acceso */ }
    }

    /* ---------- Imágenes (IndexedDB) ---------- */
    function abrirBD() {
        return new Promise(function (resolve, reject) {
            if (!window.indexedDB) { reject(new Error('IndexedDB no disponible')); return; }
            var peticion = window.indexedDB.open(NOMBRE_BD, 1);
            peticion.onupgradeneeded = function () { peticion.result.createObjectStore(TIENDA); };
            peticion.onsuccess = function () { resolve(peticion.result); };
            peticion.onerror = function () { reject(peticion.error); };
        });
    }

    // Ejecuta una operación sobre la tienda y espera a que la transacción termine
    function operar(modo, accion) {
        return abrirBD().then(function (bd) {
            return new Promise(function (resolve, reject) {
                var tx = bd.transaction(TIENDA, modo);
                var peticion = accion(tx.objectStore(TIENDA));
                tx.oncomplete = function () { bd.close(); resolve(peticion.result); };
                tx.onerror = tx.onabort = function () { bd.close(); reject(tx.error); };
            });
        });
    }

    function guardarImagen(id, archivo) {
        return operar('readwrite', function (tienda) { return tienda.put(archivo, id); });
    }

    function obtenerImagen(id) {
        return operar('readonly', function (tienda) { return tienda.get(id); })
            .then(function (archivo) { return archivo || null; });
    }

    function eliminarImagen(id) {
        return operar('readwrite', function (tienda) { return tienda.delete(id); });
    }

    // Dirección temporal (blob:) para mostrar una imagen guardada, o null si no existe.
    // Se crea de nuevo en cada carga, así que no depende de direcciones que caducan.
    function urlImagen(id) {
        return obtenerImagen(id)
            .then(function (archivo) { return archivo ? URL.createObjectURL(archivo) : null; })
            .catch(function () { return null; });
    }

    window.CulturalAlmacen = {
        leer: leer,
        escribir: escribir,
        borrar: borrar,
        guardarImagen: guardarImagen,
        obtenerImagen: obtenerImagen,
        eliminarImagen: eliminarImagen,
        urlImagen: urlImagen
    };
})();