
/* Cultural Males - Administración de páginas */
(function () {
    'use strict';

    var gestor = window.GestorContenido;

    // Elementos principales
    var selector = document.getElementById('adm-paginas-seccion');
    var formularioSeccion = document.getElementById('adm-paginas-form');
    var campoTitulo = document.getElementById('adm-paginas-titulo');
    var campoDescripcion = document.getElementById('adm-paginas-descripcion');

    var listaElementos = document.getElementById('adm-paginas-elementos');
    var mensajeVacio = document.getElementById('adm-paginas-vacio');

    // Editor de elementos
    var editor = document.getElementById('adm-paginas-editor');
    var tituloEditor = document.getElementById('adm-paginas-editor-titulo');
    var formularioElemento = document.getElementById('adm-paginas-elemento-form');

    var campoElementoTitulo = document.getElementById('adm-paginas-elemento-titulo');
    var campoElementoTexto = document.getElementById('adm-paginas-elemento-texto');
    var campoElementoImagen = document.getElementById('adm-paginas-elemento-imagen');
    var campoElementoOrden = document.getElementById('adm-paginas-elemento-orden');
    var campoElementoPublicado = document.getElementById('adm-paginas-elemento-publicado');

    // Carga de imágenes
    var archivoImagen = document.getElementById('adm-paginas-archivo-imagen');
    var contenedorPreview = document.getElementById('adm-paginas-imagen-preview');
    var imagenPreview = document.getElementById('adm-paginas-imagen-preview-img');
    var botonQuitarImagen = document.getElementById('adm-paginas-imagen-quitar');

    // Mensajes y botones
    var mensaje = document.getElementById('adm-paginas-mensaje');
    var botonCancelar = document.getElementById('adm-paginas-elemento-cancelar');
    var botonNuevo = document.getElementById('adm-paginas-nuevo');

    // Estado del módulo
    var tipoActual = 'cultura';
    var indiceEdicion = null;
    var seccionActual = null;
    var cambiosPendientes = false;
    var procesandoImagen = false;

    if (
        !gestor ||
        !selector ||
        !formularioSeccion ||
        !campoTitulo ||
        !campoDescripcion ||
        !listaElementos ||
        !editor ||
        !formularioElemento
    ) {
        console.warn(
            'No se pudo iniciar el módulo de administración de páginas. Revisa el HTML y sus identificadores.'
        );
        return;
    }

    /* =====================================================
       MENSAJES
    ===================================================== */

    function mostrarMensaje(texto, tipo) {
        if (!mensaje) return;

        mensaje.textContent = texto;
        mensaje.className = 'adm-paginas-mensaje';

        if (tipo) {
            mensaje.classList.add('adm-paginas-mensaje--' + tipo);
        }
    }

    function ocultarMensaje() {
        if (!mensaje) return;

        mensaje.textContent = '';
        mensaje.className = 'adm-paginas-mensaje';
    }

    /* =====================================================
       UTILIDADES
    ===================================================== */

    function copiarSeccion(seccion) {
        return JSON.parse(JSON.stringify(seccion));
    }

    function limpiarVistaPrevia() {
        if (archivoImagen) {
            archivoImagen.value = '';
        }

        if (campoElementoImagen) {
            campoElementoImagen.value = '';
        }

        if (imagenPreview) {
            imagenPreview.removeAttribute('src');
        }

        if (contenedorPreview) {
            contenedorPreview.hidden = true;
        }
    }

    function mostrarVistaPrevia(imagen) {
        if (!imagenPreview || !contenedorPreview) return;

        if (!imagen) {
            contenedorPreview.hidden = true;
            imagenPreview.removeAttribute('src');
            return;
        }

        imagenPreview.src = imagen;
        contenedorPreview.hidden = false;
    }

    /* =====================================================
       CARGAR SECCIONES
    ===================================================== */

    function cargarSeccion(tipo) {
        var datos = gestor.obtenerSeccion(tipo);

        if (!datos) {
            mostrarMensaje('No se pudo cargar esta sección.', 'error');
            return false;
        }

        tipoActual = tipo;
        seccionActual = copiarSeccion(datos);
        cambiosPendientes = false;

        campoTitulo.value = seccionActual.titulo || '';
        campoDescripcion.value = seccionActual.descripcion || '';

        cancelarEdicion();
        renderizarElementos();
        ocultarMensaje();

        return true;
    }

    /* =====================================================
       CREAR BOTONES
    ===================================================== */

    function crearBoton(texto, clase, accion) {
        var boton = document.createElement('button');

        boton.type = 'button';
        boton.textContent = texto;
        boton.className = clase;

        boton.addEventListener('click', accion);

        return boton;
    }

    /* =====================================================
       MOSTRAR ELEMENTOS
    ===================================================== */

    function renderizarElementos() {
        listaElementos.replaceChildren();

        if (!seccionActual || !Array.isArray(seccionActual.elementos)) {
            return;
        }

        var elementos = seccionActual.elementos
            .map(function (elemento, indice) {
                return {
                    elemento: elemento,
                    indice: indice
                };
            })
            .sort(function (a, b) {
                return Number(a.elemento.orden) - Number(b.elemento.orden);
            });

        if (mensajeVacio) {
            mensajeVacio.hidden = elementos.length > 0;
        }

        elementos.forEach(function (registro) {
            var elemento = registro.elemento;
            var indice = registro.indice;

            var tarjeta = document.createElement('article');
            tarjeta.className = 'adm-paginas-elemento';

            var encabezado = document.createElement('div');
            encabezado.className = 'adm-paginas-elemento__encabezado';

            var titulo = document.createElement('h4');
            titulo.className = 'adm-paginas-elemento__titulo';
            titulo.textContent = elemento.titulo || 'Sin título';

            var estado = document.createElement('span');
            estado.className = elemento.publicado
                ? 'adm-paginas-estado adm-paginas-estado--publicado'
                : 'adm-paginas-estado adm-paginas-estado--oculto';

            estado.textContent = elemento.publicado ? 'Publicado' : 'Oculto';

            encabezado.appendChild(titulo);
            encabezado.appendChild(estado);

            tarjeta.appendChild(encabezado);

            if (elemento.imagen) {
                var imagen = document.createElement('img');

                imagen.className = 'adm-paginas-elemento__imagen';
                imagen.src = elemento.imagen;
                imagen.alt = 'Imagen de ' + (elemento.titulo || 'elemento');
                imagen.loading = 'lazy';

                tarjeta.appendChild(imagen);
            }

            var descripcion = document.createElement('p');
            descripcion.className = 'adm-paginas-elemento__texto';
            descripcion.textContent = elemento.texto || '';

            var orden = document.createElement('small');
            orden.className = 'adm-paginas-elemento__orden';
            orden.textContent = 'Orden: ' + elemento.orden;

            var acciones = document.createElement('div');
            acciones.className = 'adm-paginas-elemento__acciones';

            var botonEditar = crearBoton(
                'Editar',
                'adm-btn adm-btn--secondary',
                function () {
                    editarElemento(indice);
                }
            );

            var botonEstado = crearBoton(
                elemento.publicado ? 'Ocultar' : 'Publicar',
                'adm-btn adm-btn--secondary',
                function () {
                    cambiarEstado(indice);
                }
            );

            var botonEliminar = crearBoton(
                'Eliminar',
                'adm-btn adm-btn--danger',
                function () {
                    eliminarElemento(indice);
                }
            );

            acciones.appendChild(botonEditar);
            acciones.appendChild(botonEstado);
            acciones.appendChild(botonEliminar);

            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(orden);
            tarjeta.appendChild(acciones);

            listaElementos.appendChild(tarjeta);
        });
    }

    /* =====================================================
       NUEVO ELEMENTO
    ===================================================== */

    function prepararNuevoElemento() {
        indiceEdicion = null;

        formularioElemento.reset();
        limpiarVistaPrevia();

        if (campoElementoOrden) {
            campoElementoOrden.value = String(
                (seccionActual.elementos.length || 0) + 1
            );
        }

        if (campoElementoPublicado) {
            campoElementoPublicado.checked = true;
        }

        if (tituloEditor) {
            tituloEditor.textContent = 'Agregar elemento';
        }

        editor.hidden = false;
        ocultarMensaje();

        campoElementoTitulo.focus();
    }

    /* =====================================================
       EDITAR ELEMENTO
    ===================================================== */

    function editarElemento(indice) {
        var elemento = seccionActual.elementos[indice];

        if (!elemento) return;

        indiceEdicion = indice;

        formularioElemento.reset();

        campoElementoTitulo.value = elemento.titulo || '';
        campoElementoTexto.value = elemento.texto || '';
        campoElementoImagen.value = elemento.imagen || '';
        campoElementoOrden.value = elemento.orden || 1;

        if (campoElementoPublicado) {
            campoElementoPublicado.checked = elemento.publicado === true;
        }

        if (archivoImagen) {
            archivoImagen.value = '';
        }

        mostrarVistaPrevia(elemento.imagen || '');

        if (tituloEditor) {
            tituloEditor.textContent = 'Editar elemento';
        }

        editor.hidden = false;
        ocultarMensaje();

        campoElementoTitulo.focus();
    }

    /* =====================================================
       CANCELAR EDICIÓN
    ===================================================== */

    function cancelarEdicion() {
        indiceEdicion = null;

        formularioElemento.reset();
        limpiarVistaPrevia();

        if (editor) {
            editor.hidden = true;
        }

        if (tituloEditor) {
            tituloEditor.textContent = 'Agregar elemento';
        }

        procesandoImagen = false;
    }

    /* =====================================================
       COMPRIMIR IMÁGENES
    ===================================================== */

    function comprimirImagen(archivo) {
        return new Promise(function (resolve, reject) {
            var tiposPermitidos = [
                'image/jpeg',
                'image/png',
                'image/webp'
            ];

            if (!archivo || tiposPermitidos.indexOf(archivo.type) === -1) {
                reject(
                    new Error('Selecciona una imagen JPG, PNG o WebP.')
                );
                return;
            }

            var limite = 8 * 1024 * 1024;

            if (archivo.size > limite) {
                reject(
                    new Error('La imagen no puede superar los 8 MB.')
                );
                return;
            }

            var lector = new FileReader();

            lector.onload = function (evento) {
                var imagen = new Image();

                imagen.onload = function () {
                    var ancho = imagen.width;
                    var alto = imagen.height;
                    var maximo = 1200;

                    if (ancho > maximo || alto > maximo) {
                        var proporcion = Math.min(
                            maximo / ancho,
                            maximo / alto
                        );

                        ancho = Math.round(ancho * proporcion);
                        alto = Math.round(alto * proporcion);
                    }

                    var canvas = document.createElement('canvas');
                    var contexto = canvas.getContext('2d');

                    if (!contexto) {
                        reject(
                            new Error('No fue posible procesar la imagen.')
                        );
                        return;
                    }

                    canvas.width = ancho;
                    canvas.height = alto;

                    // Fondo blanco para conservar una imagen compatible
                    // al convertir archivos PNG o WebP a JPEG.
                    contexto.fillStyle = '#ffffff';
                    contexto.fillRect(0, 0, ancho, alto);

                    contexto.drawImage(imagen, 0, 0, ancho, alto);

                    try {
                        var resultado = canvas.toDataURL(
                            'image/jpeg',
                            0.78
                        );

                        resolve(resultado);
                    } catch (error) {
                        reject(
                            new Error('No se pudo comprimir la imagen.')
                        );
                    }
                };

                imagen.onerror = function () {
                    reject(
                        new Error('El archivo seleccionado no es una imagen válida.')
                    );
                };

                imagen.src = evento.target.result;
            };

            lector.onerror = function () {
                reject(
                    new Error('No se pudo leer el archivo seleccionado.')
                );
            };

            lector.readAsDataURL(archivo);
        });
    }

    /* =====================================================
       SELECCIONAR IMAGEN
    ===================================================== */

    if (archivoImagen) {
        archivoImagen.addEventListener('change', async function () {
            var archivo = archivoImagen.files[0];

            if (!archivo) return;

            procesandoImagen = true;
            mostrarMensaje('Procesando imagen...', 'info');

            try {
                var imagenComprimida = await comprimirImagen(archivo);

                campoElementoImagen.value = imagenComprimida;
                mostrarVistaPrevia(imagenComprimida);

                mostrarMensaje(
                    'Imagen cargada correctamente. Guarda el elemento para conservarla.',
                    'exito'
                );
            } catch (error) {
                archivoImagen.value = '';

                mostrarMensaje(
                    error.message || 'No se pudo cargar la imagen.',
                    'error'
                );
            } finally {
                procesandoImagen = false;
            }
        });
    }

    /* =====================================================
       QUITAR IMAGEN
    ===================================================== */

    if (botonQuitarImagen) {
        botonQuitarImagen.addEventListener('click', function () {
            limpiarVistaPrevia();

            mostrarMensaje(
                'Imagen quitada. Guarda el elemento para conservar el cambio.',
                'exito'
            );
        });
    }

    /* =====================================================
       GUARDAR ELEMENTO
    ===================================================== */

    function guardarElemento(evento) {
        evento.preventDefault();

        if (procesandoImagen) {
            mostrarMensaje(
                'Espera a que termine el procesamiento de la imagen.',
                'error'
            );
            return;
        }

        var titulo = campoElementoTitulo.value.trim();
        var texto = campoElementoTexto.value.trim();
        var imagen = campoElementoImagen.value.trim();
        var orden = Number(campoElementoOrden.value);

        if (!titulo || !texto) {
            mostrarMensaje(
                'Completa el título y la descripción del elemento.',
                'error'
            );
            return;
        }

        if (!Number.isInteger(orden) || orden < 1) {
            mostrarMensaje(
                'El orden debe ser un número entero mayor que cero.',
                'error'
            );
            return;
        }

        var nuevoElemento = {
            titulo: titulo,
            texto: texto,
            imagen: imagen,
            orden: orden,
            publicado: campoElementoPublicado
                ? campoElementoPublicado.checked
                : true
        };

        if (indiceEdicion === null) {
            seccionActual.elementos.push(nuevoElemento);
        } else {
            seccionActual.elementos[indiceEdicion] = nuevoElemento;
        }

        cambiosPendientes = true;

        cancelarEdicion();
        renderizarElementos();

        mostrarMensaje(
            'Elemento actualizado. Guarda la sección para conservar los cambios.',
            'exito'
        );
    }

    /* =====================================================
       ELIMINAR ELEMENTO
    ===================================================== */

    function eliminarElemento(indice) {
        var elemento = seccionActual.elementos[indice];

        if (!elemento) return;

        var confirmar = window.confirm(
            '¿Deseas eliminar el elemento "' + elemento.titulo + '"?'
        );

        if (!confirmar) return;

        seccionActual.elementos.splice(indice, 1);
        cambiosPendientes = true;

        cancelarEdicion();
        renderizarElementos();

        mostrarMensaje(
            'Elemento eliminado. Guarda la sección para conservar los cambios.',
            'exito'
        );
    }

    /* =====================================================
       PUBLICAR U OCULTAR ELEMENTO
    ===================================================== */

    function cambiarEstado(indice) {
        var elemento = seccionActual.elementos[indice];

        if (!elemento) return;

        elemento.publicado = !elemento.publicado;
        cambiosPendientes = true;

        renderizarElementos();

        mostrarMensaje(
            'Estado actualizado. Guarda la sección para conservar los cambios.',
            'exito'
        );
    }

    /* =====================================================
       GUARDAR SECCIÓN
    ===================================================== */

    function guardarSeccion(evento) {
        evento.preventDefault();

        if (!seccionActual) {
            mostrarMensaje('No hay una sección cargada.', 'error');
            return;
        }

        var titulo = campoTitulo.value.trim();
        var descripcion = campoDescripcion.value.trim();

        if (!titulo || !descripcion) {
            mostrarMensaje(
                'El título y la descripción de la sección son obligatorios.',
                'error'
            );
            return;
        }

        seccionActual.titulo = titulo;
        seccionActual.descripcion = descripcion;

        var resultado = gestor.guardarSeccion(
            tipoActual,
            seccionActual
        );

        if (!resultado || !resultado.ok) {
            mostrarMensaje(
                resultado
                    ? resultado.mensaje
                    : 'No se pudo guardar la sección.',
                'error'
            );
            return;
        }

        cambiosPendientes = false;

        mostrarMensaje(
            'Sección guardada correctamente en este navegador.',
            'exito'
        );

        renderizarElementos();
    }

    /* =====================================================
       CAMBIAR DE SECCIÓN
    ===================================================== */

    function cambiarSeccion() {
        var nuevoTipo = selector.value;

        if (cambiosPendientes) {
            var confirmar = window.confirm(
                'Hay cambios sin guardar. ¿Deseas descartarlos y cambiar de sección?'
            );

            if (!confirmar) {
                selector.value = tipoActual;
                return;
            }
        }

        cargarSeccion(nuevoTipo);
    }

    /* =====================================================
       EVENTOS
    ===================================================== */

    selector.addEventListener('change', cambiarSeccion);

    formularioSeccion.addEventListener(
        'submit',
        guardarSeccion
    );

    formularioElemento.addEventListener(
        'submit',
        guardarElemento
    );

    if (botonNuevo) {
        botonNuevo.addEventListener(
            'click',
            prepararNuevoElemento
        );
    }

    if (botonCancelar) {
        botonCancelar.addEventListener('click', function () {
            cancelarEdicion();
            ocultarMensaje();
        });
    }

    // Compatibilidad si el botón de guardar está definido
    // como type="button" en el HTML.
    var botonGuardarElemento = document.getElementById(
        'adm-paginas-elemento-guardar'
    );

    if (
        botonGuardarElemento &&
        botonGuardarElemento.type === 'button'
    ) {
        botonGuardarElemento.addEventListener('click', function () {
            if (formularioElemento.requestSubmit) {
                formularioElemento.requestSubmit();
            } else {
                formularioElemento.dispatchEvent(
                    new Event('submit', {
                        bubbles: true,
                        cancelable: true
                    })
                );
            }
        });
    }

    /* =====================================================
       INICIALIZAR MÓDULO
    ===================================================== */

    cargarSeccion(selector.value || 'cultura');

})();
