
document.addEventListener("DOMContentLoaded", () => {

   // ==========================================
// MENÚ RESPONSIVE Y SUBMENÚS
// ==========================================

const menu = document.querySelector(".menu-hamburguesa");

const nav = document.querySelector(".nav");

const enlacesSubmenu = document.querySelectorAll(".enlace-submenu");


// MENÚ HAMBURGUESA

menu.addEventListener("click", () => {

    nav.classList.toggle("abierto");

});


// CERRAR SUBMENÚS

function cerrarSubmenus() {

    enlacesSubmenu.forEach(enlace => {

        enlace.parentElement.classList.remove("abierto");

    });

}


// ABRIR TODOS LOS SUBMENÚS

enlacesSubmenu.forEach(enlace => {

    enlace.addEventListener("click", evento => {

        evento.preventDefault();

        const submenu = enlace.parentElement;

        const estabaAbierto = submenu.classList.contains("abierto");

        cerrarSubmenus();

        if (!estabaAbierto) {

            submenu.classList.add("abierto");

        }

    });

});


// CERRAR AL SELECCIONAR UN ENLACE

document.querySelectorAll(".nav a:not(.enlace-submenu)")
    .forEach(enlace => {

        enlace.addEventListener("click", () => {

            nav.classList.remove("abierto");

            cerrarSubmenus();

        });

    });


// CERRAR AL HACER CLIC FUERA

document.addEventListener("click", evento => {

    if (!evento.target.closest(".header")) {

        nav.classList.remove("abierto");

    }

    if (!evento.target.closest(".nav-item-submenu")) {

        cerrarSubmenus();

    }

});


// CERRAR CON ESCAPE

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {

        nav.classList.remove("abierto");

        cerrarSubmenus();

    }

});


    /* =====================================
       02. ELEMENTOS DE MALLA CURRICULAR
    ===================================== */

    const selectorMalla =
        document.getElementById("selectorMalla");

    const selectorSemestre =
        document.getElementById("semestreSilabus");

    const buscarSilabo =
        document.getElementById("buscarSilabo");

    const nombreMalla =
        document.getElementById("nombreMalla");

    const nombreMallaSilabus =
        document.getElementById("nombreMallaSilabus");

    const totalCursos =
        document.getElementById("totalCursos");

    const cantidadSilabos =
        document.getElementById("cantidadSilabos");

    const listaSilabus =
        document.getElementById("listaSilabus");

    const plantillaSilabo =
        document.getElementById("plantillaSilabo");

    const mallas =
        document.querySelectorAll("[data-malla-plan]");


    /* =====================================
       03. ELEMENTOS DEL VISOR PDF
    ===================================== */

    const canvas =
        document.getElementById("pdfCanvas");

    const contenedorPDF =
        document.getElementById("contenedorPDF");

    const mensajePDF =
        document.getElementById("mensajePDF");

    const textoMensajePDF =
        document.getElementById("textoMensajePDF");

    const tituloPDF =
        document.getElementById("tituloPDF");

    const btnAnterior =
        document.getElementById("pdfAnterior");

    const btnSiguiente =
        document.getElementById("pdfSiguiente");

    const btnZoomMas =
        document.getElementById("zoomMas");

    const btnZoomMenos =
        document.getElementById("zoomMenos");

    const contadorPDF =
        document.getElementById("contadorPDF");

    const porcentajeZoom =
        document.getElementById("porcentajeZoom");


    /* =====================================
       04. VARIABLES DEL PDF
    ===================================== */

    let pdfjsLib = null;

    let pdfDocumento = null;

    let paginaActual = 1;

    let zoom = 1;

    let renderizando = false;

    let tareaCarga = null;

    let tareaRender = null;

    let solicitudActual = 0;


    /* =====================================
       05. OBTENER MALLA ACTIVA
    ===================================== */

    function obtenerMallaActiva() {

        return Array.from(mallas).find(malla => {

            return malla.dataset.mallaPlan === selectorMalla.value;

        });

    }


    /* =====================================
       06. CAMBIAR MALLA GENERAL

       Actualiza los cursos y los sílabos
       simultáneamente.
    ===================================== */

    function cambiarMalla() {

        const seleccion = selectorMalla.value;

        const nombre = seleccion === "moderna"
            ? "Malla curricular moderna"
            : "Malla curricular antigua";


        // Mostrar únicamente la malla seleccionada

        mallas.forEach(malla => {

            malla.hidden =
                malla.dataset.mallaPlan !== seleccion;

        });


        // Obtener los cursos de la malla activa

        const mallaActiva = obtenerMallaActiva();

        const cursos = mallaActiva
            ? mallaActiva.querySelectorAll(".ma-cursos li")
            : [];


        // Actualizar textos

        nombreMalla.textContent = nombre;

        nombreMallaSilabus.textContent = nombre;

        totalCursos.textContent =
            cursos.length + " cursos registrados";


        // Ocultar mensajes de cursos pendientes
        // cuando un semestre ya tiene cursos

        mallaActiva?.querySelectorAll(".ma-semestre")
            .forEach(semestre => {

                const pendiente =
                    semestre.querySelector(".ma-pendiente");

                const tieneCursos =
                    semestre.querySelectorAll(".ma-cursos li").length > 0;

                if (pendiente) {

                    pendiente.hidden = tieneCursos;

                }

            });


        // Reiniciar filtros

        selectorSemestre.value = "todos";

        buscarSilabo.value = "";


        // Actualizar la biblioteca

        limpiarVisor();

        cargarSilabos();


        // Animación de entrada

        if (mallaActiva) {

            mallaActiva.classList.remove("ma-entrada");

            void mallaActiva.offsetWidth;

            mallaActiva.classList.add("ma-entrada");

        }

    }


    /* =====================================
       07. NORMALIZAR TEXTO DEL BUSCADOR
    ===================================== */

    function normalizarTexto(texto) {

        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();

    }


    /* =====================================
       08. CARGAR BIBLIOTECA DE SÍLABOS

       Obtiene los nombres y rutas PDF
       directamente de los cursos del HTML.
    ===================================== */

    function cargarSilabos() {

        listaSilabus.replaceChildren();

        const mallaActiva = obtenerMallaActiva();

        const semestreSeleccionado =
            selectorSemestre.value;

        const busqueda =
            normalizarTexto(buscarSilabo.value);

        let cantidad = 0;


        // Recorrer los semestres de la malla activa

        mallaActiva?.querySelectorAll(".ma-semestre")
            .forEach(semestre => {

                const numeroSemestre =
                    semestre.dataset.semestre;


                // Filtrar por semestre

                if (
                    semestreSeleccionado !== "todos" &&
                    semestreSeleccionado !== numeroSemestre
                ) {

                    return;

                }


                // Recorrer los cursos del semestre

                semestre.querySelectorAll(".ma-cursos li")
                    .forEach(curso => {

                        const nombreCurso =
                            curso.textContent.trim();

                        const rutaPDF =
                            (curso.dataset.pdf || "").trim();


                        // Filtrar por nombre del curso

                        if (
                            !normalizarTexto(nombreCurso)
                                .includes(busqueda)
                        ) {

                            return;

                        }


                        // Clonar la plantilla HTML

                        const tarjeta =
                            plantillaSilabo.content
                                .firstElementChild
                                .cloneNode(true);

                        const titulo =
                            tarjeta.querySelector(".ma-nombre-curso");

                        const detalle =
                            tarjeta.querySelector(".ma-detalle-curso");

                        const boton =
                            tarjeta.querySelector(".ma-ver-pdf");


                        // Colocar información del curso

                        titulo.textContent = nombreCurso;

                        detalle.textContent =
                            "Semestre " + numeroSemestre +
                            (rutaPDF ? " · PDF" : " · Pendiente");


                        // Configurar botón de lectura

                        boton.disabled = !rutaPDF;

                        boton.title = rutaPDF
                            ? "Visualizar sílabo"
                            : "Documento pendiente de publicar";

                        boton.setAttribute(
                            "aria-label",
                            boton.title + ": " + nombreCurso
                        );


                        // Abrir el PDF al hacer clic

                        boton.addEventListener("click", () => {

                            abrirPDF(
                                rutaPDF,
                                nombreCurso,
                                tarjeta
                            );

                        });


                        // Agregar tarjeta a la biblioteca

                        listaSilabus.appendChild(tarjeta);

                        cantidad++;

                    });

            });


        // Actualizar contador

        cantidadSilabos.textContent = cantidad;


        // Mensaje cuando no existen resultados

        if (cantidad === 0) {

            const mensaje = document.createElement("p");

            mensaje.className = "ma-vacio";

            mensaje.textContent =
                "No hay cursos registrados para esta selección.";

            listaSilabus.appendChild(mensaje);

        }

    }


    /* =====================================
       09. EVENTOS DE LOS SELECTORES
    ===================================== */

    selectorMalla.addEventListener(
        "change",
        cambiarMalla
    );

    selectorSemestre.addEventListener("change", () => {

        limpiarVisor();

        cargarSilabos();

    });

    buscarSilabo.addEventListener("input", () => {

        limpiarVisor();

        cargarSilabos();

    });


    /* =====================================
       10. CARGAR LIBRERÍA PDF.JS
    ===================================== */

    async function cargarLibreriaPDF() {

        if (pdfjsLib) {

            return pdfjsLib;

        }

        pdfjsLib = await import(
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs"
        );

        pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

        return pdfjsLib;

    }


    /* =====================================
       11. MOSTRAR MENSAJE EN EL VISOR
    ===================================== */

    function mostrarMensaje(texto) {

        canvas.hidden = true;

        mensajePDF.hidden = false;

        textoMensajePDF.textContent = texto;

    }


    /* =====================================
       12. ACTUALIZAR CONTROLES DEL PDF
    ===================================== */

    function actualizarControles() {

        const disponible =
            Boolean(pdfDocumento) && !renderizando;

        btnAnterior.disabled =
            !disponible || paginaActual <= 1;

        btnSiguiente.disabled =
            !disponible ||
            paginaActual >= (pdfDocumento?.numPages || 0);

        btnZoomMenos.disabled =
            !disponible || zoom <= 0.5;

        btnZoomMas.disabled =
            !disponible || zoom >= 2.5;

        contadorPDF.textContent = pdfDocumento
            ? paginaActual + " / " + pdfDocumento.numPages
            : "0 / 0";

        porcentajeZoom.textContent =
            Math.round(zoom * 100) + "%";

    }


    /* =====================================
       13. LIMPIAR VISOR PDF
    ===================================== */

    function limpiarVisor() {

        solicitudActual++;

        if (tareaRender) {

            tareaRender.cancel();

            tareaRender = null;

        }

        if (tareaCarga) {

            tareaCarga.destroy().catch(() => {});

            tareaCarga = null;

        }

        pdfDocumento = null;

        paginaActual = 1;

        zoom = 1;

        renderizando = false;

        canvas.width = 0;

        canvas.height = 0;

        tituloPDF.textContent = "Visor de documentos";

        mostrarMensaje(
            "Selecciona un sílabo para visualizarlo."
        );

        document.querySelectorAll(".ma-silabo-item")
            .forEach(item => {

                item.classList.remove("seleccionado");

            });

        actualizarControles();

    }


    /* =====================================
       14. ABRIR DOCUMENTO PDF
    ===================================== */

    async function abrirPDF(ruta, titulo, tarjeta) {

        if (!ruta) return;

        limpiarVisor();

        const idSolicitud = solicitudActual;

        tituloPDF.textContent = titulo;

        tarjeta.classList.add("seleccionado");

        mostrarMensaje("Cargando documento...");

        try {

            const libreria =
                await cargarLibreriaPDF();

            if (idSolicitud !== solicitudActual) return;

            tareaCarga = libreria.getDocument({
             url: new URL(ruta, document.baseURI).href,
             isEvalSupported: false
});

            const documento =
                await tareaCarga.promise;

            if (idSolicitud !== solicitudActual) return;

            pdfDocumento = documento;

            paginaActual = 1;

            zoom = 1;

            await mostrarPagina();

        } catch (error) {

            if (idSolicitud !== solicitudActual) return;

            console.error("Error al abrir PDF:", error);

            mostrarMensaje(
                "No se pudo abrir el documento. " +
                "Verifica la ruta y el nombre del archivo PDF."
            );

            actualizarControles();

        }

    }


    /* =====================================
       15. MOSTRAR PÁGINA DEL PDF
    ===================================== */

    async function mostrarPagina() {

        if (!pdfDocumento || renderizando) return;

        const idSolicitud = solicitudActual;

        renderizando = true;

        actualizarControles();

        try {

            const pagina =
                await pdfDocumento.getPage(paginaActual);

            if (idSolicitud !== solicitudActual) return;


            // Tamaño original de la página

            const viewportOriginal =
                pagina.getViewport({ scale: 1 });


            // Calcular ancho disponible

            const estilos =
                getComputedStyle(contenedorPDF);

            const paddingHorizontal =
                parseFloat(estilos.paddingLeft) +
                parseFloat(estilos.paddingRight);

            const anchoDisponible = Math.max(

                100,

                contenedorPDF.clientWidth -
                paddingHorizontal - 4

            );


            // Ajustar PDF al ancho del visor

            const escalaBase =
                anchoDisponible / viewportOriginal.width;

            const viewport =
                pagina.getViewport({

                    scale: escalaBase * zoom

                });


            // Mejorar calidad de imagen

            const densidad = Math.min(

                window.devicePixelRatio || 1,

                2

            );


            // Configurar canvas

            canvas.width =
                Math.floor(viewport.width * densidad);

            canvas.height =
                Math.floor(viewport.height * densidad);

            canvas.style.width =
                viewport.width + "px";

            canvas.style.height =
                viewport.height + "px";


            // Renderizar la página

            tareaRender = pagina.render({

                canvasContext: canvas.getContext("2d"),

                viewport: viewport,

                transform: densidad !== 1
                    ? [densidad, 0, 0, densidad, 0, 0]
                    : null

            });

            await tareaRender.promise;

            if (idSolicitud !== solicitudActual) return;


            // Mostrar documento

            mensajePDF.hidden = true;

            canvas.hidden = false;

            contenedorPDF.scrollTop = 0;

        } catch (error) {

            if (idSolicitud !== solicitudActual) return;

            if (error.name !== "RenderingCancelledException") {

                console.error(error);

                mostrarMensaje(
                    "No se pudo visualizar esta página."
                );

            }

        } finally {

            if (idSolicitud === solicitudActual) {

                renderizando = false;

                tareaRender = null;

                actualizarControles();

            }

        }

    }


    /* =====================================
       16. NAVEGACIÓN ENTRE PÁGINAS
    ===================================== */

    btnAnterior.addEventListener("click", () => {

        if (!pdfDocumento || renderizando) return;

        if (paginaActual <= 1) return;

        paginaActual--;

        mostrarPagina();

    });

    btnSiguiente.addEventListener("click", () => {

        if (!pdfDocumento || renderizando) return;

        if (paginaActual >= pdfDocumento.numPages) return;

        paginaActual++;

        mostrarPagina();

    });


    /* =====================================
       17. ZOOM DEL PDF
    ===================================== */

    btnZoomMas.addEventListener("click", () => {

        if (!pdfDocumento || renderizando) return;

        zoom = Math.min(2.5, zoom + 0.25);

        mostrarPagina();

    });

    btnZoomMenos.addEventListener("click", () => {

        if (!pdfDocumento || renderizando) return;

        zoom = Math.max(0.5, zoom - 0.25);

        mostrarPagina();

    });


    /* =====================================
       18. LIMITAR MENÚ CONTEXTUAL DEL PDF
    ===================================== */

    document.querySelector(".ma-visor-pdf")
        ?.addEventListener("contextmenu", evento => {

            evento.preventDefault();

        });


    /* =====================================
       19. AJUSTAR PDF AL CAMBIAR PANTALLA
    ===================================== */

    let tiempoResize;

    window.addEventListener("resize", () => {

        clearTimeout(tiempoResize);

        tiempoResize = setTimeout(() => {

            if (pdfDocumento && !renderizando) {

                mostrarPagina();

            }

        }, 200);

    });


    /* =====================================
       20. GALERÍA DE IMÁGENES
    ===================================== */

    const modal =
        document.getElementById("maModal");

    const imagenModal =
        document.getElementById("maImagenModal");

    const cerrarModal =
        document.getElementById("maCerrarModal");

    document.querySelectorAll(".ma-foto")
        .forEach(foto => {

            foto.addEventListener("click", () => {

                const imagen = foto.querySelector("img");

                imagenModal.src = imagen.src;

                imagenModal.alt = imagen.alt;

                modal.showModal();

            });

        });

    cerrarModal.addEventListener("click", () => {

        modal.close();

    });

    modal.addEventListener("click", evento => {

        if (evento.target === modal) {

            modal.close();

        }

    });


    /* =====================================
       21. ANIMACIONES AL HACER SCROLL
    ===================================== */

    const elementos =
        document.querySelectorAll(".ma-reveal");

    const movimientoReducido =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    if (
        "IntersectionObserver" in window &&
        !movimientoReducido
    ) {

        const observador = new IntersectionObserver(
            entradas => {

                entradas.forEach(entrada => {

                    if (entrada.isIntersecting) {

                        entrada.target.classList.add("visible");

                        observador.unobserve(entrada.target);

                    }

                });

            },

            {
                threshold: 0.1
            }

        );

        elementos.forEach(elemento => {

            elemento.classList.add("preparado");

            observador.observe(elemento);

        });

    }


    /* =====================================
       22. NAVEGACIÓN INTERNA
    ===================================== */

    const enlacesInternos =
        document.querySelectorAll(".ma-nav-interna a");

    enlacesInternos.forEach(enlace => {

        enlace.addEventListener("click", () => {

            enlacesInternos.forEach(item => {

                item.classList.remove("activo");

            });

            enlace.classList.add("activo");

        });

    });


    /* =====================================
       23. BOTÓN VOLVER ARRIBA
    ===================================== */

    const btnArriba =
        document.querySelector(".btn-volver-arriba");

    function actualizarBotonArriba() {

        btnArriba?.classList.toggle(

            "visible",

            window.scrollY > 350

        );

    }

    window.addEventListener(

        "scroll",

        actualizarBotonArriba,

        { passive: true }

    );

    btnArriba?.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: movimientoReducido ? "auto" : "smooth"

        });

    });


    /* =====================================
       24. INICIALIZAR PÁGINA
    ===================================== */

    cambiarMalla();

    actualizarControles();

    actualizarBotonArriba();

});

/* =========================================
   CARRUSEL AUTOMÁTICO DE LA PORTADA
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const carrusel =
        document.querySelector(".ma-hero-portada");

    if (!carrusel) return;

    const slides =
        carrusel.querySelectorAll(".ma-hero-slide");

    const anterior =
        carrusel.querySelector(".ma-hero-anterior");

    const siguiente =
        carrusel.querySelector(".ma-hero-siguiente");

    const contenedorIndicadores =
        carrusel.querySelector(".ma-hero-indicadores");

    const botonPausa =
        carrusel.querySelector(".ma-hero-pausa");

    if (slides.length === 0) return;

    let indiceActual = 0;

    let intervalo = null;

    let pausado = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let indicadores = [];


    /* CREAR INDICADORES AUTOMÁTICAMENTE */

    contenedorIndicadores.replaceChildren();

    slides.forEach((slide, indice) => {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "ma-hero-indicador";

        boton.setAttribute(
            "aria-label",
            "Mostrar imagen " + (indice + 1)
        );

        boton.addEventListener("click", () => {

            mostrarSlide(indice);

            iniciarCarrusel();

        });

        contenedorIndicadores.appendChild(boton);

        indicadores.push(boton);

    });


    /* MOSTRAR IMAGEN */

    function mostrarSlide(indice) {

        indiceActual =
            (indice + slides.length) % slides.length;

        slides.forEach((slide, posicion) => {

            slide.classList.toggle(
                "activo",
                posicion === indiceActual
            );

        });

        indicadores.forEach((indicador, posicion) => {

            indicador.classList.toggle(
                "activo",
                posicion === indiceActual
            );

            indicador.setAttribute(
                "aria-current",
                String(posicion === indiceActual)
            );

        });

    }


    /* SIGUIENTE IMAGEN */

    function siguienteSlide() {

        mostrarSlide(indiceActual + 1);

    }


    /* IMAGEN ANTERIOR */

    function anteriorSlide() {

        mostrarSlide(indiceActual - 1);

    }


    /* DETENER CARRUSEL */

    function detenerCarrusel() {

        clearInterval(intervalo);

        intervalo = null;

    }


    /* INICIAR CARRUSEL AUTOMÁTICO */

    function iniciarCarrusel() {

        detenerCarrusel();

        if (
            !pausado &&
            !document.hidden &&
            slides.length > 1
        ) {

            intervalo = setInterval(
                siguienteSlide,
                5000
            );

        }

    }


    /* EVENTOS DE LAS FLECHAS */

    anterior.addEventListener("click", () => {

        anteriorSlide();

        iniciarCarrusel();

    });

    siguiente.addEventListener("click", () => {

        siguienteSlide();

        iniciarCarrusel();

    });


    /* ACTUALIZAR BOTÓN PAUSA */

    function actualizarPausa() {

        botonPausa.innerHTML = pausado
            ? '<i class="fa-solid fa-play"></i>'
            : '<i class="fa-solid fa-pause"></i>';

        botonPausa.setAttribute(
            "aria-label",
            pausado
                ? "Reproducir carrusel"
                : "Pausar carrusel"
        );

    }


    /* PAUSAR O REPRODUCIR */

    botonPausa.addEventListener("click", () => {

        pausado = !pausado;

        actualizarPausa();

        iniciarCarrusel();

    });


    /* DETENER SI SE CAMBIA DE PESTAÑA */

    document.addEventListener(
        "visibilitychange",
        iniciarCarrusel
    );


    /* INICIALIZAR */

    mostrarSlide(0);

    actualizarPausa();

    iniciarCarrusel();

});

