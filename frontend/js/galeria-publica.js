/* Cultural Males - Galería pública (seccion.html?tipo=galeria)
 *
 * Si en el panel se subieron fotografías, reemplaza el contenido provisional por esas fotos
 * y permite ampliarlas al hacer clic. Lee el mismo almacenamiento del panel (js/almacen.js),
 * que hoy vive solo en este navegador. Sin fotos subidas, la página queda como está.
 */
(function () {
    'use strict';

    var almacen = window.CulturalAlmacen;
    if (!almacen || new URLSearchParams(window.location.search).get('tipo') !== 'galeria') return;

    var fotos = almacen.leer('galeria', []);
    if (!fotos.length) return;

    function crear(etiqueta, clase, texto) {
        var nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (texto) nodo.textContent = texto;
        return nodo;
    }

    function boton(clase, texto, etiquetaAccesible, alHacerClic) {
        var b = crear('button', clase, texto);
        b.type = 'button';
        b.setAttribute('aria-label', etiquetaAccesible);
        b.addEventListener('click', alHacerClic);
        return b;
    }

    /* Visor para ver una fotografía en grande */
    function crearVisor(items) {
        var visor = crear('dialog', 'gal-visor');
        visor.setAttribute('aria-label', 'Fotografía ampliada');
        var figura = crear('figure', 'gal-visor__fig');
        var imagen = document.createElement('img');
        var pie = crear('figcaption', 'gal-visor__pie');
        figura.appendChild(imagen);
        figura.appendChild(pie);
        var actual = 0;

        function mostrar(indice) {
            actual = (indice + items.length) % items.length;
            imagen.src = items[actual].url;
            imagen.alt = items[actual].texto || 'Fotografía de la galería';
            pie.textContent = items[actual].texto;
            pie.hidden = !items[actual].texto;
        }
        function cerrar() {
            if (typeof visor.close === 'function') visor.close();
            else visor.removeAttribute('open');
        }

        visor.appendChild(figura);
        visor.appendChild(boton('gal-visor__cerrar', '×', 'Cerrar', cerrar));
        if (items.length > 1) {
            visor.appendChild(boton('gal-visor__nav gal-visor__nav--ant', '‹', 'Fotografía anterior', function () { mostrar(actual - 1); }));
            visor.appendChild(boton('gal-visor__nav gal-visor__nav--sig', '›', 'Fotografía siguiente', function () { mostrar(actual + 1); }));
        }

        // Clic en el fondo oscuro cierra; las flechas del teclado cambian de foto (Esc cierra por defecto)
        visor.addEventListener('click', function (evento) { if (evento.target === visor) cerrar(); });
        visor.addEventListener('keydown', function (evento) {
            if (items.length < 2) return;
            if (evento.key === 'ArrowLeft') mostrar(actual - 1);
            if (evento.key === 'ArrowRight') mostrar(actual + 1);
        });
        document.body.appendChild(visor);

        return {
            abrir: function (indice) {
                mostrar(indice);
                if (typeof visor.showModal === 'function') visor.showModal();
                else visor.setAttribute('open', '');
            }
        };
    }

    function iniciar() {
        var lista = document.getElementById('seccion-elementos');
        if (!lista) return;

        Promise.all(fotos.map(function (foto) {
            return almacen.urlImagen('galeria-' + foto.id).then(function (url) {
                return url ? { url: url, texto: foto.descripcion || '' } : null;
            });
        })).then(function (resultado) {
            var items = resultado.filter(Boolean);
            if (!items.length) return;

            // Hay fotos reales: se quita el contenido de ejemplo
            document.getElementById('seccion-aviso').hidden = true;
            document.getElementById('seccion-mensaje').hidden = true;
            document.getElementById('seccion-descripcion').textContent = 'Haz clic en una fotografía para verla más grande.';
            lista.className = 'gal-grid';
            lista.textContent = '';

            var visor = crearVisor(items);
            items.forEach(function (item, indice) {
                var celda = crear('li', 'gal-item');
                var abrir = crear('button', 'gal-item__btn');
                abrir.type = 'button';
                abrir.setAttribute('aria-label', 'Ampliar fotografía' + (item.texto ? ': ' + item.texto : ''));
                var img = document.createElement('img');
                img.alt = item.texto || 'Fotografía de la galería';
                img.loading = 'lazy';
                img.src = item.url;
                abrir.appendChild(img);
                abrir.addEventListener('click', function () { visor.abrir(indice); });
                celda.appendChild(abrir);
                if (item.texto) celda.appendChild(crear('p', 'gal-item__desc', item.texto));
                lista.appendChild(celda);
            });
        });
    }

    // Se espera a que seccion.js termine de dibujar la página
    if (document.readyState === 'complete') iniciar();
    else window.addEventListener('load', iniciar);
})();