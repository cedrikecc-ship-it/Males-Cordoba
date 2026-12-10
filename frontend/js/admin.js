
/* Cultural Males - Interacciones del panel administrativo
 *
 * AVISO IMPORTANTE:
 * El ingreso es una SIMULACIÓN TEMPORAL para mostrar la interfaz.
 * NO es una medida de seguridad:
 * - No comprueba usuario ni contraseña contra un servidor.
 * - No guarda contraseñas ni sesiones.
 * - Cualquiera puede abrir admin.html y acceder al panel.
 *
 * La autenticación real requiere un backend.
 */
(function () {
    'use strict';

    var DESCRIPCIONES = {
        identidad: 'Aquí podrás cambiar el logo, el nombre del sitio y la imagen de portada.',
        paginas: 'Aquí podrás editar los textos y el contenido de las secciones públicas.',
        galeria: 'Aquí podrás subir y ordenar fotografías y videos autorizados.',
        eventos: 'Aquí podrás crear, editar y publicar eventos.',
        redes: 'Aquí podrás gestionar los enlaces a las redes sociales del sitio.',
        pie: 'Aquí podrás editar el texto y los enlaces del pie de página.',
        configuracion: 'Aquí se ajustarán la cuenta de administrador y las opciones generales.'
    };

    function $(id) {
        return document.getElementById(id);
    }

    var login = $('adm-login');
    var app = $('adm-app');
    var form = $('adm-login-form');
    var userInput = $('adm-user');
    var passInput = $('adm-pass');
    var userError = $('adm-user-error');
    var passError = $('adm-pass-error');
    var toggleBtn = $('adm-pass-toggle');
    var sidebar = $('adm-sidebar');
    var overlay = $('adm-overlay');
    var menuBtn = $('adm-menu-btn');
    var title = $('adm-title');
    var construccionTexto = $('adm-construction-text');
    var logoutBtn = $('adm-logout');

    if (
        !login || !app || !form ||
        !userInput || !passInput ||
        !userError || !passError ||
        !toggleBtn || !sidebar ||
        !overlay || !menuBtn ||
        !title || !construccionTexto ||
        !logoutBtn
    ) {
        console.error('No se encontraron todos los elementos necesarios del panel administrativo.');
        return;
    }

    /* ---------- Acceso simulado ---------- */

    function ponerError(input, nodo, mensaje) {
        nodo.textContent = mensaje;
        nodo.hidden = !mensaje;

        input.setAttribute(
            'aria-invalid',
            mensaje ? 'true' : 'false'
        );
    }

    function validar() {
        var usuario = userInput.value.trim();
        var errorUsuario = '';

        if (!usuario) {
            errorUsuario = 'Escribe tu usuario o correo.';
        } else if (
            usuario.indexOf('@') !== -1 &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario)
        ) {
            errorUsuario = 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
        }

        var errorClave = passInput.value
            ? ''
            : 'Escribe tu contraseña.';

        ponerError(userInput, userError, errorUsuario);
        ponerError(passInput, passError, errorClave);

        if (errorUsuario) {
            userInput.focus();
        } else if (errorClave) {
            passInput.focus();
        }

        return !errorUsuario && !errorClave;
    }

    userInput.addEventListener('input', function () {
        ponerError(userInput, userError, '');
    });

    passInput.addEventListener('input', function () {
        ponerError(passInput, passError, '');
    });

    function mostrarClave(visible) {
        passInput.type = visible ? 'text' : 'password';

        toggleBtn.setAttribute(
            'aria-pressed',
            String(visible)
        );

        toggleBtn.setAttribute(
            'aria-label',
            visible ? 'Ocultar contraseña' : 'Mostrar contraseña'
        );

        var icono = toggleBtn.querySelector('use');

        if (icono) {
            icono.setAttribute(
                'href',
                visible ? '#i-eye-off' : '#i-eye'
            );
        }
    }

    toggleBtn.addEventListener('click', function () {
        mostrarClave(passInput.type === 'password');
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        if (!validar()) {
            return;
        }

        /*
         * SIMULACIÓN TEMPORAL:
         * Si los campos no están vacíos, se muestra el panel.
         * No existe autenticación real.
         */
        passInput.value = '';
        mostrarClave(false);
        mostrarPanel();
    });

    function mostrarPanel() {
        login.hidden = true;
        app.hidden = false;

        mostrarVista('inicio');
    }

    function mostrarLogin() {
        abrirMenu(false);

        app.hidden = true;
        login.hidden = false;

        form.reset();
        mostrarClave(false);

        ponerError(userInput, userError, '');
        ponerError(passInput, passError, '');

        window.scrollTo(0, 0);
        userInput.focus();
    }

    logoutBtn.addEventListener('click', mostrarLogin);

    /* ---------- Menú lateral para móviles ---------- */

    function abrirMenu(abierto) {
        sidebar.classList.toggle('is-open', abierto);
        overlay.hidden = !abierto;

        menuBtn.setAttribute(
            'aria-expanded',
            String(abierto)
        );

        document.body.classList.toggle(
            'adm-no-scroll',
            abierto
        );
    }

    menuBtn.addEventListener('click', function () {
        abrirMenu(!sidebar.classList.contains('is-open'));
    });

    overlay.addEventListener('click', function () {
        abrirMenu(false);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            abrirMenu(false);
        }
    });

    /* ---------- Restablecer menú al cambiar el tamaño ---------- */

    var consultaEscritorio = window.matchMedia('(min-width: 900px)');

    function restablecerMenu() {
        abrirMenu(false);
    }

    if (consultaEscritorio.addEventListener) {
        consultaEscritorio.addEventListener(
            'change',
            restablecerMenu
        );
    } else if (consultaEscritorio.addListener) {
        consultaEscritorio.addListener(restablecerMenu);
    }

    /* ---------- Navegación entre vistas ---------- */

    var botonesMenu = document.querySelectorAll(
        '.adm-nav__item[data-view]'
    );

    var paneles = document.querySelectorAll('[data-panel]');

    function mostrarVista(vista) {

        if (vista !== 'inicio' && !DESCRIPCIONES[vista]) {
            vista = 'inicio';
        }

        /*
         * Si existe un panel propio, se muestra.
         * De lo contrario, se utiliza el panel compartido
         * de módulos en construcción.
         *
         * El módulo Páginas se reconoce automáticamente
         * porque admin.html contiene data-panel="paginas".
         */
        var tienePanel =
            vista === 'inicio' ||
            !!document.querySelector(
                '[data-panel="' + vista + '"]'
            );

        var panelActivo = tienePanel
            ? vista
            : 'construccion';

        paneles.forEach(function (panel) {
            panel.hidden =
                panel.getAttribute('data-panel') !== panelActivo;
        });

        if (panelActivo === 'construccion') {
            construccionTexto.textContent =
                DESCRIPCIONES[vista] || '';
        }

        botonesMenu.forEach(function (boton) {

            var activo =
                boton.getAttribute('data-view') === vista;

            boton.classList.toggle('is-active', activo);

            if (activo) {
                boton.setAttribute('aria-current', 'page');

                var etiqueta = boton.querySelector(
                    '.adm-nav__label'
                );

                if (etiqueta) {
                    title.textContent = etiqueta.textContent.trim();
                }

            } else {
                boton.removeAttribute('aria-current');
            }
        });

        abrirMenu(false);

        window.scrollTo(0, 0);
        title.focus();
    }

    /* ---------- Eventos de navegación ---------- */

    document.addEventListener('click', function (event) {

        var destino = event.target.closest('[data-view]');

        if (!destino || !app.contains(destino)) {
            return;
        }

        var vista = destino.getAttribute('data-view');

        if (vista) {
            mostrarVista(vista);
        }
    });

})();
