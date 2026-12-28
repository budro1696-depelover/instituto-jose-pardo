
"use strict";

const panel = document.getElementById("chatPanel");

const abrirChat = document.getElementById("abrirChat");

const cerrarChat = document.getElementById("cerrarChat");

const chatForm = document.getElementById("chatForm");

const entrada = document.getElementById("chatEntrada");

const mensajes = document.getElementById("chatMensajes");

const opciones = document.querySelectorAll(".chat-opciones button");

let enviando = false;


// ==========================================
// ABRIR Y CERRAR CHATBOT
// ==========================================

abrirChat.addEventListener("click", () => {

    panel.hidden = !panel.hidden;

    if (!panel.hidden) {

        entrada.focus();

    }

});


cerrarChat.addEventListener("click", () => {

    panel.hidden = true;

    abrirChat.focus();

});


// ==========================================
// NORMALIZAR TEXTO
// ==========================================

function normalizar(texto) {

    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

}


// ==========================================
// LEER ARCHIVO TXT
// ==========================================

async function cargarInformacion() {

    const respuesta = await fetch(
        "chatbot/informacion.txt",
        { cache: "no-store" }
    );

    if (!respuesta.ok) {

        throw new Error("No se encontró el archivo TXT");

    }

    const texto = await respuesta.text();

    const bloques = texto.split("[PREGUNTA]");

    const informacion = [];

    bloques.forEach(bloque => {

        const partes = bloque.split("[RESPUESTA]");

        if (partes.length === 2) {

            const claves = partes[0]
                .split("|")
                .map(normalizar)
                .filter(Boolean);

            const respuesta = partes[1].trim();

            if (claves.length && respuesta) {

                informacion.push({

                    claves: claves,
                    respuesta: respuesta

                });

            }

        }

    });

    if (!informacion.length) {

        throw new Error("El archivo no contiene respuestas");

    }

    return informacion;

}


// ==========================================
// BUSCAR RESPUESTA
// ==========================================

function buscarRespuesta(pregunta, informacion) {

    const consulta = " " + normalizar(pregunta) + " ";

    let mejorPuntaje = 0;

    let respuestas = [];


    informacion.forEach(item => {

        let puntaje = 0;

        item.claves.forEach(clave => {

            if (consulta.includes(" " + clave + " ")) {

                const valor = clave.split(" ").length * 100
                    + clave.length;

                puntaje = Math.max(puntaje, valor);

            }

        });


        if (puntaje > mejorPuntaje) {

            mejorPuntaje = puntaje;

            respuestas = [item.respuesta];

        } else if (
            puntaje > 0 &&
            puntaje === mejorPuntaje
        ) {

            respuestas.push(item.respuesta);

        }

    });


    if (respuestas.length === 1) {

        return respuestas[0];

    }


    if (respuestas.length > 1) {

        return "Encontré varias coincidencias. ¿Puedes precisar tu consulta?";

    }


    return "No tengo información registrada sobre esa consulta. Intenta preguntarme sobre carreras, admisión, ubicación o contacto.";

}


// ==========================================
// MOSTRAR MENSAJES
// ==========================================

function mostrarMensaje(texto, tipo) {

    const plantilla = document.getElementById(
        "mensajePlantilla"
    );

    const mensaje = plantilla.content
        .firstElementChild
        .cloneNode(true);

    mensaje.classList.add(tipo);

    mensaje.textContent = texto;

    mensajes.appendChild(mensaje);

    mensajes.scrollTop = mensajes.scrollHeight;

}


// ==========================================
// ENVIAR CONSULTA
// ==========================================

async function enviarMensaje(texto) {

    texto = texto.trim();

    if (texto === "" || enviando) {

        return;

    }

    enviando = true;

    mostrarMensaje(texto, "usuario");

    entrada.value = "";

    try {

        const informacion = await cargarInformacion();

        const respuesta = buscarRespuesta(
            texto,
            informacion
        );

        mostrarMensaje(respuesta, "bot");

    } catch (error) {

        mostrarMensaje(
            "No se pudo cargar la información institucional.",
            "bot"
        );

        console.error(error);

    } finally {

        enviando = false;

    }

}


// ==========================================
// EVENTO DEL FORMULARIO
// ==========================================

chatForm.addEventListener("submit", evento => {

    evento.preventDefault();

    enviarMensaje(entrada.value);

});


// ==========================================
// PREGUNTAS RÁPIDAS
// ==========================================

opciones.forEach(boton => {

    boton.addEventListener("click", () => {

        enviarMensaje(boton.textContent);

    });

});
