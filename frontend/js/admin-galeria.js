/* Cultural Males - Módulo "Galería" del panel administrativo
 *
 * Las fotografías se guardan en IndexedDB y sus datos (descripción opcional, fecha) en
 * localStorage, mediante js/almacen.js. Viven solo en ESTE navegador: no hay servidor.
 * Con el backend, solo habrá que cambiar las llamadas a CulturalAlmacen.
 */
(function () {
    'use strict';

    function $(id) { return document.getElementById(id); }

    var lista = $('adm-gal-list');
    if (!lista) return;

    var mensaje = $('adm-gal-message');
    function decir(tipo, texto) {
        mensaje.className = 'adm-alert' + (tipo ? ' adm-alert--' + tipo : '');
        mensaje.textContent = texto || '';
        mensaje.hidden = !texto;
    }

    var A = window.CulturalAlmacen;
    if (!A) {
        decir('error', 'Falta cargar js/almacen.js: sin él no se pueden guardar las fotografías.');
        return;
    }

    var TIPOS = ['image/png', 'image/jpeg', 'image/webp'];
    var MAX_BYTES = 5 * 1048576;
    var MAX_DESCRIPCION = 120;
    var MAX_POR_VEZ = 20;

    var fotos = A.leer('galeria', []);   // [{ id, descripcion, fecha }]
    var pendientes = [];                 // fotos elegidas que todavía no se agregan
    var urlsVivas = [];                  // direcciones temporales de la lista (se liberan al redibujar)

    var pendDiv = $('adm-gal-pending');
    var vacio = $('adm-gal-empty');
    var contador = $('adm-gal-count');
    var inputArchivos = $('adm-gal-file');
    var botonAgregar = $('adm-gal-add');

    function crear(etiqueta, clase, texto) {
        var nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (texto) nodo.textContent = texto;
        return nodo;
    }

    function boton(clase, texto, alHacerClic) {
        var b = crear('button', 'adm-btn ' + clase, texto);
        b.type = 'button';
        b.addEventListener('click', alHacerClic);
        return b;
    }

    function tamano(bytes) {
        return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
    }

    function nuevoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

    function campoDescripcion(valor) {
        var campo = crear('input', 'adm-input');
        campo.type = 'text';
        campo.maxLength = MAX_DESCRIPCION;
        campo.placeholder = 'Descripción corta (opcional)';
        campo.setAttribute('aria-label', 'Descripción corta (opcional)');
        campo.value = valor || '';
        return campo;
    }

    function miniatura(url, texto) {
        var marco = crear('div', 'adm-gal__thumb');
        if (url) {
            var img = document.createElement('img');
            img.alt = texto || '';
            img.src = url;
            marco.appendChild(img);
        }
        return marco;
    }

    /* ---------- Fotos elegidas (aún sin agregar) ---------- */
    function liberarPendientes() {
        pendientes.forEach(function (p) { URL.revokeObjectURL(p.url); });
        pendientes = [];
    }

    function dibujarPendientes() {
        pendDiv.textContent = '';
        pendientes.forEach(function (p) {
            var item = crear('div', 'adm-gal__item');
            item.appendChild(miniatura(p.url, ''));
            item.appendChild(crear('p', 'adm-gal__name', p.archivo.name + ' · ' + tamano(p.archivo.size)));
            item.appendChild(p.campo);
            item.appendChild(boton('adm-btn--ghost', 'Quitar', function () {
                URL.revokeObjectURL(p.url);
                pendientes.splice(pendientes.indexOf(p), 1);
                dibujarPendientes();
            }));
            pendDiv.appendChild(item);
        });
        botonAgregar.disabled = !pendientes.length;
    }

    inputArchivos.addEventListener('change', function () {
        var rechazos = [];
        Array.prototype.forEach.call(inputArchivos.files, function (archivo) {
            if (pendientes.length >= MAX_POR_VEZ) {
                rechazos.push(archivo.name + ': máximo ' + MAX_POR_VEZ + ' fotografías por vez.');
            } else if (TIPOS.indexOf(archivo.type) === -1) {
                rechazos.push(archivo.name + ': formato no permitido (usa PNG, JPG o WebP).');
            } else if (archivo.size > MAX_BYTES) {
                rechazos.push(archivo.name + ': pesa ' + tamano(archivo.size) + ' y el máximo es 5 MB.');
            } else {
                pendientes.push({ archivo: archivo, url: URL.createObjectURL(archivo), campo: campoDescripcion('') });
            }
        });
        inputArchivos.value = '';
        dibujarPendientes();
        decir(rechazos.length ? 'warn' : '', rechazos.join(' '));
    });

    $('adm-gal-clear').addEventListener('click', function () {
        liberarPendientes();
        dibujarPendientes();
        decir('', '');
    });

    botonAgregar.addEventListener('click', function () {
        if (!pendientes.length) { decir('error', 'Elige al menos una imagen.'); return; }

        var lote = pendientes.slice();
        var nuevas = lote.map(function (p) {
            return { id: nuevoId(), descripcion: p.campo.value.trim(), fecha: new Date().toISOString() };
        });
        botonAgregar.disabled = true;
        decir('info', 'Guardando…');

        Promise.all(lote.map(function (p, i) { return A.guardarImagen('galeria-' + nuevas[i].id, p.archivo); }))
            .then(function () {
                var todas = fotos.concat(nuevas);
                if (!A.escribir('galeria', todas)) throw new Error('almacenamiento');
                fotos = todas;
                liberarPendientes();
                dibujarPendientes();
                dibujarLista();
                decir('ok', nuevas.length + (nuevas.length === 1 ? ' fotografía agregada' : ' fotografías agregadas') +
                    ' a la galería. Ya se ven en la galería pública, pero solo en este navegador.');
            })
            .catch(function () {
                nuevas.forEach(function (n) { A.eliminarImagen('galeria-' + n.id).catch(function () { }); });
                botonAgregar.disabled = !pendientes.length;
                decir('error', 'No se pudieron guardar (puede estar en modo privado o sin espacio). Inténtalo de nuevo.');
            });
    });

    /* ---------- Fotos ya agregadas ---------- */
    function dibujarLista() {
        urlsVivas.forEach(function (u) { URL.revokeObjectURL(u); });
        urlsVivas = [];
        lista.textContent = '';
        vacio.hidden = fotos.length > 0;
        contador.textContent = fotos.length ? '(' + fotos.length + ')' : '';

        fotos.forEach(function (foto) {
            var item = crear('div', 'adm-gal__item');
            var marco = miniatura('', '');
            item.appendChild(marco);
            A.urlImagen('galeria-' + foto.id).then(function (url) {
                if (!url) { marco.textContent = 'Imagen no disponible'; return; }
                urlsVivas.push(url);
                var img = document.createElement('img');
                img.alt = foto.descripcion || 'Fotografía de la galería';
                img.src = url;
                marco.appendChild(img);
            });

            var campo = campoDescripcion(foto.descripcion);
            item.appendChild(campo);

            var acciones = crear('div', 'adm-gal__actions');
            acciones.appendChild(boton('adm-btn--outline', 'Guardar descripción', function () {
                foto.descripcion = campo.value.trim();
                if (A.escribir('galeria', fotos)) decir('ok', 'Descripción guardada.');
                else decir('error', 'No se pudo guardar la descripción. Inténtalo de nuevo.');
            }));
            acciones.appendChild(boton('adm-btn--danger', 'Eliminar', function () {
                if (!window.confirm('¿Eliminar esta fotografía de la galería? Esta acción no se puede deshacer.')) return;
                A.eliminarImagen('galeria-' + foto.id)
                    .then(function () {
                        fotos = fotos.filter(function (f) { return f !== foto; });
                        if (!A.escribir('galeria', fotos)) throw new Error('almacenamiento');
                        dibujarLista();
                        decir('ok', 'Fotografía eliminada.');
                    })
                    .catch(function () { decir('error', 'No se pudo eliminar la fotografía. Inténtalo de nuevo.'); });
            }));
            item.appendChild(acciones);
            lista.appendChild(item);
        });
    }

    $('adm-logout').addEventListener('click', function () {
        liberarPendientes();
        dibujarPendientes();
        decir('', '');
    });

    dibujarPendientes();
    dibujarLista();
})();