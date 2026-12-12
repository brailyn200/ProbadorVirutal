
// ==========================================
// VESTA - PROBADOR VIRTUAL INTELIGENTE
// Archivo principal de JavaScript
// ==========================================


// Obtener todas las secciones de la aplicación
const secciones = document.querySelectorAll(".page-section");

// Obtener todos los elementos que permiten navegar
const botonesNavegacion = document.querySelectorAll("[data-target]");


// Función para cambiar de sección
function mostrarSeccion(nombreSeccion) {

    // Recorrer todas las secciones
    secciones.forEach((seccion) => {

        // Comprobar si corresponde a la sección seleccionada
        const esActiva = seccion.id === nombreSeccion;

        // Mostrar u ocultar la sección
        seccion.hidden = !esActiva;

        // Actualizar su clase visual
        seccion.classList.toggle("active", esActiva);

    });


    // Actualizar el botón activo de la navegación
    document.querySelectorAll(".nav__link").forEach((boton) => {

        boton.classList.toggle(
            "active",
            boton.dataset.target === nombreSeccion
        );

    });

    // Volver al inicio de la página
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// Escuchar los clics de los elementos de navegación
botonesNavegacion.forEach((boton) => {

    boton.addEventListener("click", () => {

        // Obtener el nombre de la sección
        const destino = boton.dataset.target;

        // Mostrar la sección correspondiente
        mostrarSeccion(destino);

    });

});


// Inicializar la aplicación
mostrarSeccion("inicio");


// Activar los iconos de Lucide
if (window.lucide) {
    window.lucide.createIcons();
}
