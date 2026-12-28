
document.addEventListener("DOMContentLoaded", function () {

    const fotos = Array.from(
        document.querySelectorAll(".local-foto")
    );

    const visor = document.getElementById("visorLocal");
    const imagen = document.getElementById("imagenAmpliada");
    const cerrar = document.getElementById("cerrarVisor");
    const anterior = document.getElementById("fotoAnterior");
    const siguiente = document.getElementById("fotoSiguiente");
    const contador = document.getElementById("contadorFotos");

    let indiceActual = 0;

    function mostrarFoto(indice) {

        indiceActual = (indice + fotos.length) % fotos.length;

        imagen.src = fotos[indiceActual].dataset.imagen;

        contador.textContent =
            `${indiceActual + 1} / ${fotos.length}`;

    }

    function abrirVisor(indice) {

        mostrarFoto(indice);

        visor.hidden = false;

        document.body.style.overflow = "hidden";

        cerrar.focus();

    }

    function cerrarVisor() {

        visor.hidden = true;

        imagen.src = "";

        document.body.style.overflow = "";

    }

    fotos.forEach((foto, indice) => {

        foto.addEventListener("click", function () {
            abrirVisor(indice);
        });

    });

    cerrar.addEventListener("click", cerrarVisor);

    anterior.addEventListener("click", function () {
        mostrarFoto(indiceActual - 1);
    });

    siguiente.addEventListener("click", function () {
        mostrarFoto(indiceActual + 1);
    });

    visor.addEventListener("click", function (e) {

        if (e.target === visor) {
            cerrarVisor();
        }

    });

    document.addEventListener("keydown", function (e) {

        if (visor.hidden) return;

        if (e.key === "Escape") cerrarVisor();

        if (e.key === "ArrowRight") {
            mostrarFoto(indiceActual + 1);
        }

        if (e.key === "ArrowLeft") {
            mostrarFoto(indiceActual - 1);
        }

    });

});
