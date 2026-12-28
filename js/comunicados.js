
document.addEventListener("DOMContentLoaded", () => {

    const tarjetas = document.querySelectorAll(".comunicado-card");

    const modal = document.getElementById("modalComunicado");
    const imagenAmpliada = document.getElementById("imagenAmpliada");
    const cerrar = document.querySelector(".cerrar-comunicado");

    if (!modal || !imagenAmpliada || !cerrar) return;

    // Ampliar comunicado al hacer clic
    tarjetas.forEach(tarjeta => {

        tarjeta.addEventListener("click", () => {

            const imagen = tarjeta.querySelector("img");

            if (!imagen) return;

            imagenAmpliada.src = imagen.src;
            imagenAmpliada.alt = imagen.alt;

            modal.classList.add("activo");

        });

    });

    // Cerrar con la X
    cerrar.addEventListener("click", () => {
        modal.classList.remove("activo");
    });

    // Cerrar al hacer clic fuera de la imagen
    modal.addEventListener("click", (evento) => {

        if (evento.target === modal) {
            modal.classList.remove("activo");
        }

    });

    // Cerrar con ESC
    document.addEventListener("keydown", (evento) => {

        if (evento.key === "Escape") {
            modal.classList.remove("activo");
        }

    });

});
