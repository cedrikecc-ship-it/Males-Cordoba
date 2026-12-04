/* Cultural Males - Aplica en la página pública lo guardado desde el panel
 *
 * Lee el mismo almacenamiento que usa el panel (js/almacen.js). Si no hay nada guardado,
 * la página queda exactamente como está en el HTML. Hoy los datos viven solo en este
 * navegador; con el backend se leerán de la API sin cambiar el resto de la página.
 */
(function () {
    'use strict';

    var almacen = window.CulturalAlmacen;
    if (!almacen) return;

    var config = almacen.leer('identidad', null);
    if (!config) return;

    function poner(selector, texto) {
        var nodo = document.querySelector(selector);
        if (nodo && texto) nodo.textContent = texto;
    }

    /* ---------- Textos de la portada (solo existen en index.html) ---------- */
    poner('.hero__title', config.titulo);
    poner('.hero__text', config.texto);
    poner('.hero .btn--primary', config.boton);

    /* ---------- Logo (encabezado de todas las páginas) ---------- */
    if (config.logo) {
        almacen.urlImagen('logo').then(function (url) {
            if (!url) return;
            document.querySelectorAll('.brand__logo img').forEach(function (img) {
                img.addEventListener('load', function () { img.classList.remove('is-missing'); });
                img.src = url;
            });
        });
    }

    /* ---------- Fotografía de portada ---------- */
    var portada = document.querySelector('.hero');
    if (config.portada && portada && typeof window.aplicarConfiguracionPortada === 'function') {
        almacen.urlImagen('portada').then(function (url) {
            if (!url) return;
            // Se conservan la posición y la capa definidas en el HTML; solo cambia la imagen
            window.aplicarConfiguracionPortada({
                imagen: url,
                posicion: portada.dataset.heroPosition,
                posicionMovil: portada.dataset.heroPositionMobile,
                velo: portada.dataset.heroOverlay
            });
        });
    }
})();