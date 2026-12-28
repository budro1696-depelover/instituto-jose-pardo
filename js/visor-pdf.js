/* =========================================
   VISOR PDF INSTITUCIONAL
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const visores = document.querySelectorAll("[data-visor-pdf]");

    if (!visores.length) return;

    let promesaLibreria = null;

    /* CARGAR PDF.JS */

    function cargarLibreriaPDF() {

        if (!promesaLibreria) {

            promesaLibreria = import(
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs"
            ).then(libreria => {

                libreria.GlobalWorkerOptions.workerSrc =
                    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

                return libreria;

            }).catch(error => {

                promesaLibreria = null;

                throw error;

            });

        }

        return promesaLibreria;

    }

    /* INICIALIZAR CADA VISOR */

    visores.forEach(visor => {

        const ruta = visor.dataset.visorPdf;

        const titulo = visor.dataset.titulo || "Documento institucional";

        const urlPDF = new URL(ruta, document.baseURI).href;

        /* CREAR ESTRUCTURA DEL VISOR */

        visor.innerHTML = `

            <div class="vp-header">

                <i class="fa-solid fa-file-pdf"></i>

                <strong class="vp-titulo"></strong>

            </div>

            <div class="vp-controles">

                <button type="button"
                        data-accion="anterior"
                        aria-label="Página anterior"
                        title="Página anterior"
                        disabled>

                    <i class="fa-solid fa-chevron-left"></i>

                </button>

                <span class="vp-contador">0 / 0</span>

                <button type="button"
                        data-accion="siguiente"
                        aria-label="Página siguiente"
                        title="Página siguiente"
                        disabled>

                    <i class="fa-solid fa-chevron-right"></i>

                </button>

                <div class="vp-separador"></div>

                <button type="button"
                        data-accion="menos"
                        aria-label="Reducir zoom"
                        title="Reducir zoom"
                        disabled>

                    <i class="fa-solid fa-minus"></i>

                </button>

                <span class="vp-zoom">100%</span>

                <button type="button"
                        data-accion="mas"
                        aria-label="Aumentar zoom"
                        title="Aumentar zoom"
                        disabled>

                    <i class="fa-solid fa-plus"></i>

                </button>

                <div class="vp-separador"></div>

                <a class="vp-descargar"
                   title="Descargar PDF"
                   aria-label="Descargar PDF"
                   download>

                    <i class="fa-solid fa-download"></i>

                </a>

                <a class="vp-abrir"
                   title="Abrir PDF completo"
                   aria-label="Abrir PDF completo"
                   target="_blank"
                   rel="noopener noreferrer">

                    <i class="fa-solid fa-expand"></i>

                </a>

            </div>

            <div class="vp-contenido">

                <div class="vp-mensaje" aria-live="polite">

                    <i class="fa-solid fa-file-pdf"></i>

                    <p>Cargando documento...</p>

                </div>

                <canvas hidden></canvas>

            </div>

            <div class="vp-pie">

                <i class="fa-solid fa-eye"></i>

                Documento institucional · Consulta en línea

            </div>

        `;

        /* ELEMENTOS */

        visor.querySelector(".vp-titulo").textContent = titulo;

        visor.querySelector(".vp-descargar").href = urlPDF;

        visor.querySelector(".vp-abrir").href = urlPDF;

        const canvas = visor.querySelector("canvas");

        const contenido = visor.querySelector(".vp-contenido");

        const mensaje = visor.querySelector(".vp-mensaje");

        const contador = visor.querySelector(".vp-contador");

        const porcentaje = visor.querySelector(".vp-zoom");

        const anterior = visor.querySelector('[data-accion="anterior"]');

        const siguiente = visor.querySelector('[data-accion="siguiente"]');

        const menos = visor.querySelector('[data-accion="menos"]');

        const mas = visor.querySelector('[data-accion="mas"]');

        /* VARIABLES */

        let pdfDocumento = null;

        let paginaActual = 1;

        let zoom = 1;

        let renderizando = false;

        let resizePendiente = false;

        /* MOSTRAR MENSAJE */

        function mostrarMensaje(texto) {

            canvas.hidden = true;

            mensaje.hidden = false;

            mensaje.querySelector("p").textContent = texto;

        }

        /* ACTUALIZAR CONTROLES */

        function actualizarControles() {

            const disponible =
                Boolean(pdfDocumento) && !renderizando;

            anterior.disabled =
                !disponible || paginaActual <= 1;

            siguiente.disabled =
                !disponible ||
                paginaActual >= (pdfDocumento?.numPages || 0);

            menos.disabled =
                !disponible || zoom <= 0.5;

            mas.disabled =
                !disponible || zoom >= 2.5;

            contador.textContent = pdfDocumento
                ? paginaActual + " / " + pdfDocumento.numPages
                : "0 / 0";

            porcentaje.textContent =
                Math.round(zoom * 100) + "%";

        }

        /* RENDERIZAR PÁGINA */

        async function mostrarPagina() {

            if (!pdfDocumento || renderizando) return;

            renderizando = true;

            actualizarControles();

            try {

                const pagina =
                    await pdfDocumento.getPage(paginaActual);

                const original =
                    pagina.getViewport({ scale: 1 });

                const estilos = getComputedStyle(contenido);

                const padding =
                    parseFloat(estilos.paddingLeft) +
                    parseFloat(estilos.paddingRight);

                const anchoDisponible = Math.max(
                    100,
                    contenido.clientWidth - padding - 4
                );

                const escalaBase =
                    anchoDisponible / original.width;

                const viewport = pagina.getViewport({

                    scale: escalaBase * zoom

                });

                /* RESOLUCIÓN ADAPTADA AL DISPOSITIVO */

                const densidad = Math.min(
                    window.devicePixelRatio || 1,
                    2,
                    4096 / Math.max(viewport.width, viewport.height),
                    Math.sqrt(
                        8000000 / (viewport.width * viewport.height)
                    )
                );

                canvas.width =
                    Math.max(1, Math.floor(viewport.width * densidad));

                canvas.height =
                    Math.max(1, Math.floor(viewport.height * densidad));

                canvas.style.width = viewport.width + "px";

                canvas.style.height = viewport.height + "px";

                await pagina.render({

                    canvasContext: canvas.getContext("2d"),

                    viewport: viewport,

                    transform: [
                        densidad, 0,
                        0, densidad,
                        0, 0
                    ]

                }).promise;

                mensaje.hidden = true;

                canvas.hidden = false;

                contenido.scrollTop = 0;

            } catch (error) {

                console.error("Error al renderizar PDF:", error);

                mostrarMensaje(
                    "No se pudo visualizar la página. Puedes abrir o descargar el documento."
                );

            } finally {

                renderizando = false;

                actualizarControles();

                if (resizePendiente) {

                    resizePendiente = false;

                    mostrarPagina();

                }

            }

        }

        /* ABRIR DOCUMENTO */

        async function abrirPDF() {

            mostrarMensaje("Cargando documento...");

            try {

                const libreria = await cargarLibreriaPDF();

                pdfDocumento = await libreria.getDocument({

                    url: urlPDF,

                    isEvalSupported: false

                }).promise;

                paginaActual = 1;

                zoom = 1;

                await mostrarPagina();

            } catch (error) {

                console.error("Error al abrir PDF:", error);

                mostrarMensaje(
                    "No se pudo cargar el PDF. Utiliza el botón de descarga o abrir documento."
                );

                actualizarControles();

            }

        }

        /* PÁGINA ANTERIOR */

        anterior.addEventListener("click", () => {

            if (!pdfDocumento || renderizando) return;

            if (paginaActual > 1) {

                paginaActual--;

                mostrarPagina();

            }

        });

        /* PÁGINA SIGUIENTE */

        siguiente.addEventListener("click", () => {

            if (!pdfDocumento || renderizando) return;

            if (paginaActual < pdfDocumento.numPages) {

                paginaActual++;

                mostrarPagina();

            }

        });

        /* AUMENTAR ZOOM */

        mas.addEventListener("click", () => {

            if (!pdfDocumento || renderizando) return;

            zoom = Math.min(2.5, zoom + 0.25);

            mostrarPagina();

        });

        /* REDUCIR ZOOM */

        menos.addEventListener("click", () => {

            if (!pdfDocumento || renderizando) return;

            zoom = Math.max(0.5, zoom - 0.25);

            mostrarPagina();

        });

        /* ADAPTAR A LA PANTALLA */

        let tiempoResize;

        window.addEventListener("resize", () => {

            clearTimeout(tiempoResize);

            tiempoResize = setTimeout(() => {

                if (!pdfDocumento) return;

                if (renderizando) {

                    resizePendiente = true;

                } else {

                    mostrarPagina();

                }

            }, 250);

        });

        /* INICIALIZAR */

        actualizarControles();

        abrirPDF();

    });

});