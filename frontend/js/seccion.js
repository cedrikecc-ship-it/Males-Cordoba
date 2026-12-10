

/* Resguardo Indígena de Males - Página de sección (seccion.html) */
(function () {
    'use strict';

    var NOMBRE_SITIO = 'Resguardo Indígena de Males';

    var titulo = document.getElementById('seccion-titulo');
    var descripcion = document.getElementById('seccion-descripcion');
    var aviso = document.getElementById('seccion-aviso');
    var lista = document.getElementById('seccion-elementos');
    var mensaje = document.getElementById('seccion-mensaje');

    if (!titulo || !descripcion || !aviso || !lista || !mensaje) return;

    /* ==========================================================
       OBTENER CONTENIDO DE LA SECCIÓN
       ========================================================== */

    function obtenerSeccion(tipo) {
        var gestor = window.GestorContenido;

        // Consultar primero el gestor de contenidos
        if (gestor && typeof gestor.obtenerSeccion === 'function') {
            return Promise.resolve(gestor.obtenerSeccion(tipo));
        }

        // Respaldo: utilizar los datos provisionales originales
        var datos = window.CONTENIDO_PROVISIONAL || {};
        var existe = Object.prototype.hasOwnProperty.call(datos, tipo);

        return Promise.resolve(existe ? datos[tipo] : null);
    }

    /* ==========================================================
       CREAR ELEMENTOS HTML
       ========================================================== */

    function crear(etiqueta, clase, texto) {
        var nodo = document.createElement(etiqueta);

        if (clase) nodo.className = clase;
        if (texto) nodo.textContent = texto;

        return nodo;
    }

    /* ==========================================================
       VISOR DE IMÁGENES - HU-02
       ========================================================== */

    var visor = null;
    var imagenActiva = null;

    function crearVisor() {
        if (visor) return;

        visor = crear('div', 'lightbox');
        visor.id = 'galeria-lightbox';
        visor.setAttribute('aria-hidden', 'true');

        var contenido = crear('div', 'lightbox__contenido');

        var botonCerrar = crear('button', 'lightbox__cerrar', '×');
        botonCerrar.type = 'button';
        botonCerrar.setAttribute('aria-label', 'Cerrar imagen');

        var imagen = document.createElement('img');
        imagen.className = 'lightbox__imagen';
        imagen.alt = '';

        contenido.appendChild(botonCerrar);
        contenido.appendChild(imagen);
        visor.appendChild(contenido);

        document.body.appendChild(visor);

        botonCerrar.addEventListener('click', cerrarVisor);

        // Cerrar al hacer clic fuera de la fotografía
        visor.addEventListener('click', function (evento) {
            if (evento.target === visor) {
                cerrarVisor();
            }
        });

        // Cerrar con la tecla Escape
        document.addEventListener('keydown', function (evento) {
            if (
                evento.key === 'Escape' &&
                visor.classList.contains('lightbox--activo')
            ) {
                cerrarVisor();
            }
        });
    }

    function abrirVisor(imagenOriginal) {
        crearVisor();

        var imagenAmpliada = visor.querySelector('.lightbox__imagen');

        imagenActiva = imagenOriginal;

        imagenAmpliada.src = imagenOriginal.currentSrc || imagenOriginal.src;
        imagenAmpliada.alt = imagenOriginal.alt || 'Fotografía de la galería';

        visor.classList.add('lightbox--activo');
        visor.setAttribute('aria-hidden', 'false');

        document.body.classList.add('lightbox-abierto');

        visor.querySelector('.lightbox__cerrar').focus();
    }

    function cerrarVisor() {
        if (!visor) return;

        visor.classList.remove('lightbox--activo');
        visor.setAttribute('aria-hidden', 'true');

        document.body.classList.remove('lightbox-abierto');

        var imagenAmpliada = visor.querySelector('.lightbox__imagen');
        imagenAmpliada.removeAttribute('src');

        if (imagenActiva) {
            imagenActiva.focus();
            imagenActiva = null;
        }
    }

    /* Activa la ampliación únicamente en las imágenes de la galería */
    function activarImagenGaleria(img) {
        img.classList.add('galeria-imagen-seleccionable');
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        img.setAttribute(
            'aria-label',
            'Ampliar imagen: ' + (img.alt || 'Fotografía')
        );

        img.addEventListener('click', function () {
            abrirVisor(img);
        });

        // También permite abrir la imagen con Enter o espacio
        img.addEventListener('keydown', function (evento) {
            if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault();
                abrirVisor(img);
            }
        });
    }

    /* ==========================================================
       CREAR TARJETAS DE CONTENIDO
       ========================================================== */

    function crearTarjeta(elemento, tipo) {
        var tarjeta = crear('li', 'card card--item');

        var media = crear('div', 'card__media');

        media.appendChild(
            crear('span', 'card__media-label', 'Imagen provisional')
        );

        if (elemento.imagen) {
            var img = document.createElement('img');

            img.alt = elemento.titulo || '';
            img.loading = 'lazy';

            // Si la imagen no existe, se muestra el espacio provisional
            img.addEventListener('error', function () {
                img.classList.add('is-missing');
                img.removeAttribute('tabindex');
                img.removeAttribute('role');
                img.classList.remove('galeria-imagen-seleccionable');
            });

            img.src = elemento.imagen;

            // HU-02: activar ampliación en la sección Galería
            if (tipo === 'galeria') {
                activarImagenGaleria(img);
            }

            media.appendChild(img);
        }

        tarjeta.appendChild(media);

        var cuerpo = crear('div', 'card__body');

        var fecha = elemento.fecha ||
            (tipo === 'eventos' ? 'Fecha por definir' : '');

        if (fecha) {
            cuerpo.appendChild(crear('p', 'card__meta', fecha));
        }

        cuerpo.appendChild(
            crear('h2', 'card__title', elemento.titulo || 'Sin título')
        );

        if (elemento.texto) {
            cuerpo.appendChild(crear('p', 'card__text', elemento.texto));
        }

        tarjeta.appendChild(cuerpo);

        return tarjeta;
    }

    /* ==========================================================
       NAVEGACIÓN
       ========================================================== */

    function marcarEnlaceActivo(tipo) {
        var destino = 'seccion.html?tipo=' + tipo;

        document.querySelectorAll('.main-nav__link').forEach(function (enlace) {
            if (enlace.getAttribute('href') === destino) {
                enlace.setAttribute('aria-current', 'page');
            }
        });
    }

    /* ==========================================================
       MOSTRAR SECCIÓN
       ========================================================== */

    function mostrarSeccion(tipo, seccion) {
        document.title = seccion.titulo + ' | ' + NOMBRE_SITIO;

        titulo.textContent = seccion.titulo;
        descripcion.textContent = seccion.descripcion || '';

        aviso.hidden = !seccion.provisional;

        marcarEnlaceActivo(tipo);

        // Solo elementos publicados, ordenados por el campo "orden"
        var elementos = (seccion.elementos || [])
            .filter(function (e) {
                return e.publicado !== false;
            })
            .sort(function (a, b) {
                return (a.orden || 0) - (b.orden || 0);
            });

        if (elementos.length === 0) {
            mensaje.textContent =
                'Esta sección aún no tiene contenido publicado.';

            mensaje.hidden = false;
            return;
        }

        elementos.forEach(function (elemento) {
            lista.appendChild(crearTarjeta(elemento, tipo));
        });
    }

    /* ==========================================================
       MENSAJES DE ERROR
       ========================================================== */

    function mostrarNoEncontrada() {
        document.title = 'Sección no encontrada | ' + NOMBRE_SITIO;

        titulo.textContent = 'Sección no encontrada';

        descripcion.textContent =
            'La sección que buscas no existe o todavía no está disponible.';

        mensaje.textContent =
            'Vuelve al inicio y elige una de las secciones disponibles.';

        mensaje.hidden = false;
    }

    function mostrarError() {
        document.title = 'No se pudo cargar | ' + NOMBRE_SITIO;

        titulo.textContent = 'No se pudo cargar la sección';

        descripcion.textContent =
            'Ocurrió un problema al cargar el contenido. Intenta de nuevo más tarde.';
    }

    /* ==========================================================
       INICIO
       ========================================================== */

    var tipo = new URLSearchParams(window.location.search).get('tipo');

    // Evita conservar tarjetas si se vuelve a ejecutar el código
    lista.innerHTML = '';

    mensaje.hidden = true;

    obtenerSeccion(tipo)
        .then(function (seccion) {
            if (seccion) {
                mostrarSeccion(tipo, seccion);
            } else {
                mostrarNoEncontrada();
            }
        })
        .catch(mostrarError);

})();
