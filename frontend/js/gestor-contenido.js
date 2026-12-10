/* Cultural Males - Gestor compartido de contenidos */
(function () {
    'use strict';

    var CLAVE = 'cultural-males-contenidos-v1';

    var SECCIONES_ADMINISTRABLES = [
        'cultura',
        'comidas',
        'lugares',
        'tradiciones',
        'historia'
    ];

    function copiar(datos) {
        return JSON.parse(JSON.stringify(datos));
    }

    function obtenerBase() {
        return copiar(window.CONTENIDO_PROVISIONAL || {});
    }

    function esSeccionAdministrable(tipo) {
        return SECCIONES_ADMINISTRABLES.indexOf(tipo) !== -1;
    }

    function leerGuardado() {
        try {
            var contenido = localStorage.getItem(CLAVE);
            return contenido ? JSON.parse(contenido) : {};
        } catch (error) {
            console.error('No se pudieron leer los contenidos guardados:', error);
            return {};
        }
    }

    function obtenerTodos() {
        var datos = obtenerBase();
        var guardados = leerGuardado();

        SECCIONES_ADMINISTRABLES.forEach(function (tipo) {
            if (guardados[tipo] && datos[tipo]) {
                datos[tipo] = copiar(guardados[tipo]);
            }
        });

        return datos;
    }

    function obtenerSeccion(tipo) {
        if (!esSeccionAdministrable(tipo)) {
            return null;
        }

        var datos = obtenerTodos();
        return datos[tipo] || null;
    }

    function validarSeccion(seccion) {
        if (!seccion || typeof seccion !== 'object') {
            return false;
        }

        if (
            typeof seccion.titulo !== 'string' ||
            typeof seccion.descripcion !== 'string' ||
            !Array.isArray(seccion.elementos)
        ) {
            return false;
        }

        return seccion.elementos.every(function (elemento) {
            return elemento &&
                typeof elemento.titulo === 'string' &&
                typeof elemento.texto === 'string' &&
                typeof elemento.imagen === 'string' &&
                Number.isFinite(Number(elemento.orden)) &&
                typeof elemento.publicado === 'boolean';
        });
    }

    function guardarSeccion(tipo, seccion) {
        if (!esSeccionAdministrable(tipo)) {
            return {
                ok: false,
                mensaje: 'Esta sección no se puede administrar desde este módulo.'
            };
        }

        if (!validarSeccion(seccion)) {
            return {
                ok: false,
                mensaje: 'Los datos de la sección no tienen una estructura válida.'
            };
        }

        try {
            var guardados = leerGuardado();
            guardados[tipo] = copiar(seccion);

            localStorage.setItem(CLAVE, JSON.stringify(guardados));

            return {
                ok: true,
                mensaje: 'Contenido guardado en este navegador.'
            };
        } catch (error) {
            console.error('Error al guardar el contenido:', error);

            return {
                ok: false,
                mensaje: 'No fue posible guardar. Comprueba el almacenamiento del navegador.'
            };
        }
    }

    window.GestorContenido = {
        obtenerTodos: obtenerTodos,
        obtenerSeccion: obtenerSeccion,
        guardarSeccion: guardarSeccion,
        seccionesAdministrables: SECCIONES_ADMINISTRABLES.slice()
    };

})();
