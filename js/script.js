"use strict";

// ==========================================
// MENÚ RESPONSIVE Y SUBMENÚS
// ==========================================

const menu = document.querySelector(".menu-hamburguesa");
const nav = document.querySelector(".nav");

const enlacesSubmenu = document.querySelectorAll(".enlace-submenu");


// ABRIR MENÚ HAMBURGUESA

menu.addEventListener("click", () => {

    nav.classList.toggle("abierto");

});


// CERRAR TODOS LOS SUBMENÚS

function cerrarSubmenus() {

    enlacesSubmenu.forEach(enlace => {

        enlace.parentElement.classList.remove("abierto");

    });

}


// ABRIR CUALQUIER SUBMENÚ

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


// CERRAR AL SELECCIONAR UNA OPCIÓN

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


// CERRAR CON LA TECLA ESCAPE

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {

        nav.classList.remove("abierto");

        cerrarSubmenus();

    }

});

// ==========================================
// CARRUSEL PRINCIPAL
// ==========================================

const carrusel = document.querySelector(".carrusel-principal");

const slides = document.querySelectorAll(".slide-principal");

const indicadores = document.querySelectorAll(".indicador");

const anterior = carrusel.querySelector(".anterior");

const siguiente = carrusel.querySelector(".siguiente");

const botonPausa = document.querySelector(".pausa-hero");

let slideActual = 0;
let temporizador;

let pausado = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


function mostrarSlide(indice) {

    slideActual = (indice + slides.length) % slides.length;

    slides.forEach((slide, posicion) => {

        slide.classList.toggle(
            "activo",
            posicion === slideActual
        );

        slide.inert = posicion !== slideActual;

        slide.setAttribute(
            "aria-hidden",
            posicion !== slideActual
        );

    });

    indicadores.forEach((indicador, posicion) => {

        indicador.classList.toggle(
            "activo",
            posicion === slideActual
        );

    });

}


function detenerCarrusel() {

    clearInterval(temporizador);

}


function iniciarCarrusel() {

    detenerCarrusel();

    if (!pausado && !document.hidden) {

        temporizador = setInterval(() => {

            mostrarSlide(slideActual + 1);

        }, 6000);

    }

}


anterior.addEventListener("click", () => {

    mostrarSlide(slideActual - 1);
    iniciarCarrusel();

});


siguiente.addEventListener("click", () => {

    mostrarSlide(slideActual + 1);
    iniciarCarrusel();

});


indicadores.forEach((indicador, indice) => {

    indicador.addEventListener("click", () => {

        mostrarSlide(indice);
        iniciarCarrusel();

    });

});


botonPausa.addEventListener("click", () => {

    pausado = !pausado;

    botonPausa.textContent = pausado ? "▶" : "Ⅱ";

    iniciarCarrusel();

});


carrusel.addEventListener("mouseenter", detenerCarrusel);

carrusel.addEventListener("mouseleave", iniciarCarrusel);

document.addEventListener("visibilitychange", iniciarCarrusel);

mostrarSlide(0);

botonPausa.textContent = pausado ? "▶" : "Ⅱ";

iniciarCarrusel();


// ==========================================
// CARRUSEL DE CARRERAS
// ==========================================

const viewport = document.querySelector(".carreras-viewport");

const tarjetas = document.querySelectorAll(".tarjeta-carrera");

const indicadoresCarreras = document.querySelectorAll(
    ".indicador-carrera"
);

const izquierda = document.querySelector(".izquierda");

const derecha = document.querySelector(".derecha");


function obtenerPosicion(indice) {

    return tarjetas[indice].offsetLeft - tarjetas[0].offsetLeft;

}


function obtenerCarreraActual() {

    let actual = 0;

    tarjetas.forEach((tarjeta, indice) => {

        const distancia = Math.abs(
            obtenerPosicion(indice) - viewport.scrollLeft
        );

        const distanciaActual = Math.abs(
            obtenerPosicion(actual) - viewport.scrollLeft
        );

        if (distancia < distanciaActual) {

            actual = indice;

        }

    });

    return actual;

}


function moverCarrera(indice) {

    indice = Math.max(
        0,
        Math.min(indice, tarjetas.length - 1)
    );

    viewport.scrollTo({

        left: obtenerPosicion(indice),
        behavior: "smooth"

    });

}


function actualizarCarreras() {

    const actual = obtenerCarreraActual();

    const maximo = viewport.scrollWidth - viewport.clientWidth;

    indicadoresCarreras.forEach((indicador, indice) => {

        indicador.hidden = obtenerPosicion(indice) > maximo + 4;

        indicador.classList.toggle(
            "activo",
            indice === actual
        );

    });

    izquierda.disabled = viewport.scrollLeft < 3;

    derecha.disabled = viewport.scrollLeft >= maximo - 3;

}


izquierda.addEventListener("click", () => {

    moverCarrera(obtenerCarreraActual() - 1);

});


derecha.addEventListener("click", () => {

    moverCarrera(obtenerCarreraActual() + 1);

});


indicadoresCarreras.forEach((indicador, indice) => {

    indicador.addEventListener("click", () => {

        moverCarrera(indice);

    });

});


viewport.addEventListener("scroll", actualizarCarreras);

window.addEventListener("resize", actualizarCarreras);

actualizarCarreras();


// ==========================================
// ANIMACIONES AL HACER SCROLL
// ==========================================

const elementos = document.querySelectorAll(".reveal");

if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {

    const observador = new IntersectionObserver(entradas => {

        entradas.forEach(entrada => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("visible");

                observador.unobserve(entrada.target);

            }

        });

    }, {

        threshold: 0.1

    });


    elementos.forEach(elemento => {

        elemento.classList.add("preparado");

        observador.observe(elemento);

    });

}


// ==========================================
// BOTÓN VOLVER ARRIBA
// ==========================================

const volverArriba = document.querySelector(".btn-volver-arriba");

window.addEventListener("scroll", () => {

    volverArriba.classList.toggle(
        "visible",
        window.scrollY > 400
    );

});


volverArriba.addEventListener("click", () => {

    window.scrollTo({

        top: 0,
        behavior: "smooth"

    });

});


// ==========================================
// GALERÍA DE IMÁGENES
// ==========================================

const galeria = document.querySelectorAll(".item-galeria");

const modal = document.getElementById("modalGaleria");

const imagenModal = document.getElementById("imagenModal");

const cerrarModal = document.getElementById("cerrarModal");

let fotoActual = 0;


function mostrarFoto(indice) {

    fotoActual = (indice + galeria.length) % galeria.length;

    const imagen = galeria[fotoActual].querySelector("img");

    imagenModal.src = imagen.src;

    imagenModal.alt = imagen.alt;

}


galeria.forEach((imagen, indice) => {

    imagen.addEventListener("click", () => {

        mostrarFoto(indice);

        modal.showModal();

    });

});


cerrarModal.addEventListener("click", () => {

    modal.close();

});


document.getElementById("imagenAnterior")
    .addEventListener("click", () => {

        mostrarFoto(fotoActual - 1);

    });


document.getElementById("imagenSiguiente")
    .addEventListener("click", () => {

        mostrarFoto(fotoActual + 1);

    });


modal.addEventListener("click", evento => {

    if (evento.target === modal) {

        modal.close();

    }

});


modal.addEventListener("keydown", evento => {

    if (evento.key === "ArrowLeft") {

        mostrarFoto(fotoActual - 1);

    }

    if (evento.key === "ArrowRight") {

        mostrarFoto(fotoActual + 1);

    }

});
// CERRAR AVISO EMERGENTE DE INICIO
document.addEventListener("DOMContentLoaded", function () {
    const modal = document.getElementById("modalAvisoInicio");
    const botonCerrar = document.getElementById("cerrarAvisoInicio");

    if (!modal || !botonCerrar) return;

    function cerrarAviso() {
        modal.style.display = "none";
        document.body.style.overflow = "";
    }

    document.body.style.overflow = "hidden";

    botonCerrar.addEventListener("click", cerrarAviso);

    modal.addEventListener("click", function (evento) {
        if (evento.target === modal) {
            cerrarAviso();
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            cerrarAviso();
        }
    });
});
