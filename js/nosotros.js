
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 01. MENÚ RESPONSIVE Y SUBMENÚS
    // ==========================================

    const menu = document.querySelector(".menu-hamburguesa");

    const nav = document.querySelector(".nav");

    const enlacesSubmenu = document.querySelectorAll(
        ".enlace-submenu"
    );


    function cerrarSubmenus() {

        enlacesSubmenu.forEach(enlace => {

            enlace.parentElement.classList.remove("abierto");

            enlace.setAttribute("aria-expanded", "false");

        });

    }


    function cerrarMenu() {

        nav?.classList.remove("abierto");

        menu?.setAttribute("aria-expanded", "false");

        cerrarSubmenus();

    }


    // MENÚ HAMBURGUESA

    menu?.addEventListener("click", () => {

        const abierto = nav?.classList.toggle("abierto");

        menu.setAttribute("aria-expanded", String(abierto));

        if (!abierto) {

            cerrarSubmenus();

        }

    });


    // TODOS LOS SUBMENÚS

    enlacesSubmenu.forEach(enlace => {

        enlace.setAttribute("aria-expanded", "false");

        enlace.addEventListener("click", evento => {

            evento.preventDefault();

            const submenu = enlace.parentElement;

            const estabaAbierto =
                submenu.classList.contains("abierto");

            cerrarSubmenus();

            if (!estabaAbierto) {

                submenu.classList.add("abierto");

                enlace.setAttribute("aria-expanded", "true");

            }

        });

    });


    // CERRAR AL SELECCIONAR UNA OPCIÓN

    document.querySelectorAll(".nav a:not(.enlace-submenu)")
        .forEach(enlace => {

            enlace.addEventListener("click", cerrarMenu);

        });


    // CERRAR AL HACER CLIC FUERA

    document.addEventListener("click", evento => {

        if (!evento.target.closest(".header")) {

            cerrarMenu();

        }

        if (!evento.target.closest(".nav-item-submenu")) {

            cerrarSubmenus();

        }

    });


    // CERRAR CON ESCAPE

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape") {

            cerrarMenu();

        }

    });


    // ==========================================
    // 02. ANIMACIONES AL HACER SCROLL
    // ==========================================

    const elementos = document.querySelectorAll(".ns-reveal");

    const reducirMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    if (
        "IntersectionObserver" in window &&
        !reducirMovimiento
    ) {

        const observador = new IntersectionObserver(entradas => {

            entradas.forEach(entrada => {

                if (entrada.isIntersecting) {

                    entrada.target.classList.add("visible");

                    observador.unobserve(entrada.target);

                }

            });

        }, {

            threshold: 0.08

        });


        elementos.forEach(elemento => {

            elemento.classList.add("preparado");

            observador.observe(elemento);

        });

    }


    // ==========================================
    // 03. NAVEGACIÓN INTERNA
    // ==========================================

    const enlacesInternos = document.querySelectorAll(
        ".ns-nav-interna a"
    );


    enlacesInternos.forEach(enlace => {

        enlace.addEventListener("click", () => {

            enlacesInternos.forEach(item => {

                item.classList.remove("activo");

            });

            enlace.classList.add("activo");

        });

    });


    // ==========================================
    // 04. BOTÓN VOLVER ARRIBA
    // ==========================================

    const volverArriba = document.querySelector(
        ".btn-volver-arriba"
    );


    function actualizarBoton() {

        volverArriba?.classList.toggle(
            "visible",
            window.scrollY > 400
        );

    }


    window.addEventListener(
        "scroll",
        actualizarBoton,
        { passive: true }
    );


    volverArriba?.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: reducirMovimiento ? "auto" : "smooth"

        });

    });


    actualizarBoton();

});

/* =========================================
   VISOR DEL ORGANIGRAMA INSTITUCIONAL
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const modal = document.getElementById("org-modal");

    // Evitar errores en las demás páginas de Nosotros.

    if (!modal) {
        return;
    }


    /* ELEMENTOS */

    const contenido = document.getElementById(
        "org-modal-contenido"
    );

    const imagen = document.getElementById(
        "org-imagen-ampliada"
    );

    const porcentaje = document.getElementById(
        "org-porcentaje"
    );

    const btnAbrir = document.getElementById(
        "org-abrir"
    );

    const btnAbrirImagen = document.getElementById(
        "org-abrir-imagen"
    );

    const btnCerrar = document.getElementById(
        "org-cerrar"
    );

    const btnAumentar = document.getElementById(
        "org-aumentar"
    );

    const btnReducir = document.getElementById(
        "org-reducir"
    );

    const btnRestablecer = document.getElementById(
        "org-restablecer"
    );


    /* VARIABLES */

    let zoom = 1;

    let anchoBase = 650;

    let ultimoFoco = null;

    let overflowAnterior = "";


    /* =====================================
       CALCULAR ANCHO DE LA IMAGEN
    ===================================== */

    function calcularAncho() {

        const estilos = getComputedStyle(contenido);

        const espacioDisponible =
            contenido.clientWidth -
            parseFloat(estilos.paddingLeft) -
            parseFloat(estilos.paddingRight);

        anchoBase = Math.min(
            650,
            Math.max(100, espacioDisponible)
        );

    }


    /* =====================================
       ACTUALIZAR ZOOM
    ===================================== */

    function actualizarZoom() {

        imagen.style.width =
            (anchoBase * zoom) + "px";

        porcentaje.textContent =
            Math.round(zoom * 100) + "%";

        btnReducir.disabled = zoom <= 0.5;

        btnAumentar.disabled = zoom >= 3;

    }


    /* =====================================
       ABRIR VISOR
    ===================================== */

    function abrirModal() {

        if (modal.open) {
            return;
        }

        ultimoFoco = document.activeElement;

        overflowAnterior =
            document.body.style.overflow;

        modal.showModal();

        document.body.style.overflow = "hidden";

        zoom = 1;

        calcularAncho();

        actualizarZoom();

        contenido.scrollTop = 0;

        contenido.scrollLeft = 0;

        btnCerrar.focus();

    }


    /* =====================================
       CERRAR VISOR
    ===================================== */

    function cerrarModal() {

        if (modal.open) {

            modal.close();

        }

    }


    /* RESTAURAR PÁGINA AL CERRAR */

    modal.addEventListener("close", function () {

        document.body.style.overflow =
            overflowAnterior;

        if (ultimoFoco) {

            ultimoFoco.focus();

        }

    });


    /* =====================================
       EVENTOS PARA ABRIR Y CERRAR
    ===================================== */

    btnAbrir.addEventListener(
        "click",
        abrirModal
    );

    btnAbrirImagen.addEventListener(
        "click",
        abrirModal
    );

    btnCerrar.addEventListener(
        "click",
        cerrarModal
    );


    /* =====================================
       AUMENTAR ZOOM
    ===================================== */

    btnAumentar.addEventListener("click", function () {

        zoom = Math.min(3, zoom + 0.25);

        actualizarZoom();

    });


    /* =====================================
       REDUCIR ZOOM
    ===================================== */

    btnReducir.addEventListener("click", function () {

        zoom = Math.max(0.5, zoom - 0.25);

        actualizarZoom();

    });


    /* =====================================
       RESTABLECER ZOOM
    ===================================== */

    btnRestablecer.addEventListener("click", function () {

        zoom = 1;

        actualizarZoom();

        contenido.scrollTop = 0;

        contenido.scrollLeft = 0;

    });


    /* =====================================
       CERRAR AL HACER CLIC EN EL FONDO
    ===================================== */

    contenido.addEventListener("click", function (evento) {

        if (evento.target === contenido) {

            cerrarModal();

        }

    });


    /* =====================================
       AJUSTAR AL CAMBIAR RESOLUCIÓN
    ===================================== */

    window.addEventListener("resize", function () {

        if (modal.open) {

            calcularAncho();

            actualizarZoom();

        }

    });

});
