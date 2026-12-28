
"use strict";

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       PESTAÑAS DE ADMISIÓN
    ===================================== */

    const tabs = Array.from(
        document.querySelectorAll(".adm-tab")
    );

    const paneles = document.querySelectorAll(".adm-panel");


    function activarModalidad(tab) {

        const destino = tab.dataset.panel;

        const panelDestino = document.getElementById(destino);

        if (!panelDestino) {
            return;
        }


        // Desactivar todas las pestañas.

        tabs.forEach(function (item) {

            item.classList.remove("activo");

            item.setAttribute("aria-selected", "false");

            item.setAttribute("tabindex", "-1");

        });


        // Ocultar todos los paneles.

        paneles.forEach(function (panel) {

            panel.classList.remove("activo");

            panel.hidden = true;

        });


        // Activar la pestaña seleccionada.

        tab.classList.add("activo");

        tab.setAttribute("aria-selected", "true");

        tab.setAttribute("tabindex", "0");


        // Mostrar el panel correspondiente.

        panelDestino.hidden = false;

        panelDestino.classList.add("activo");

    }


    /* EVENTOS DE LAS PESTAÑAS */

    tabs.forEach(function (tab, indice) {

        tab.addEventListener("click", function () {

            activarModalidad(tab);

        });


        /* NAVEGACIÓN CON TECLADO */

        tab.addEventListener("keydown", function (evento) {

            let siguiente = indice;

            switch (evento.key) {

                case "ArrowRight":

                    siguiente = (indice + 1) % tabs.length;

                    break;

                case "ArrowLeft":

                    siguiente =
                        (indice - 1 + tabs.length) % tabs.length;

                    break;

                case "Home":

                    siguiente = 0;

                    break;

                case "End":

                    siguiente = tabs.length - 1;

                    break;

                default:

                    return;

            }

            evento.preventDefault();

            tabs[siguiente].focus();

            activarModalidad(tabs[siguiente]);

        });

    });


    /* =====================================
       COPIAR NÚMERO DE CUENTA
    ===================================== */

    const btnCopiar = document.getElementById("adm-copiar");

    const cuenta = document.getElementById("adm-cuenta");

    const estado = document.getElementById("adm-copia-estado");

    let temporizador;


    if (btnCopiar && cuenta && estado) {

        btnCopiar.addEventListener("click", async function () {

            const numeroCuenta = cuenta.textContent.trim();

            const icono = btnCopiar.querySelector("i");

            clearTimeout(temporizador);

            try {

                await navigator.clipboard.writeText(numeroCuenta);

                estado.textContent = "¡Número de cuenta copiado!";

                if (icono) {

                    icono.className = "fa-solid fa-check";

                }

            } catch (error) {

                // Si el navegador bloquea el portapapeles,
                // seleccionar el número para copiarlo manualmente.

                const seleccion = window.getSelection();

                const rango = document.createRange();

                rango.selectNodeContents(cuenta);

                seleccion.removeAllRanges();

                seleccion.addRange(rango);

                estado.textContent =
                    "Número seleccionado. Presiona Ctrl + C para copiar.";

            }

            temporizador = setTimeout(function () {

                estado.textContent = "";

                if (icono) {

                    icono.className = "fa-regular fa-copy";

                }

            }, 3000);

        });

    }

});
