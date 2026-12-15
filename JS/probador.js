/* =========================================================
   VESTA — Módulo de probador virtual (Integrante 4)
   - Usa únicamente los productos de JS/productos.js.
   - Construye su interfaz dentro de #fittingRoom.
   - Para enviar una prenda desde el catálogo:
       window.probadorVesta.seleccionarProducto(producto)   // o producto.id
   ========================================================= */
(() => {
    "use strict";

    const LIMITE_FOTO_MB = 10;
    const AJUSTES_INICIALES = Object.freeze({ tamano: 70, x: 50, y: 50 });

    function iniciar() {
        const contenedor = document.getElementById("fittingRoom");
        if (!contenedor) {
            console.error("VESTA Probador: no se encontró #fittingRoom.");
            return;
        }
        if (window.probadorVesta) return; // evita inicializar dos veces

        let fotoURL = null;
        let cargaFoto = 0; // descarta cargas antiguas si se elige otra foto rápido
        let productoSeleccionado = null;
        let prendaLista = false;
        const ajustes = { ...AJUSTES_INICIALES };

        // Se lee siempre desde productos.js; no se guarda ninguna copia.
        const catalogo = () =>
            (typeof productos !== "undefined" && Array.isArray(productos)) ? productos : [];

        if (!document.getElementById("vesta-probador-styles")) {
            const style = document.createElement("style");
            style.id = "vesta-probador-styles";
            style.textContent = `
              #fittingRoom .pv-shell{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(260px,.8fr);gap:22px;align-items:start;text-align:left}
              #fittingRoom .pv-panel{background:#fff;border:1px solid #e8eceb;border-radius:18px;padding:20px;box-shadow:0 8px 24px rgba(23,38,59,.045);min-width:0;box-sizing:border-box}
              #fittingRoom .pv-heading{font-size:1.05rem;font-weight:700;color:#17263b;margin:0 0 6px}
              #fittingRoom .pv-muted{color:#5f6b7a;font-size:.88rem;line-height:1.5;margin:0}
              #fittingRoom .pv-hidden{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}
              #fittingRoom .pv-upload{display:block;text-align:center;border:1.5px dashed #b9d9d1;border-radius:14px;background:#f5fbf9;padding:15px;margin:16px 0 0;cursor:pointer;color:#24483f;font-weight:600}
              #fittingRoom .pv-hidden:focus-visible + .pv-upload{outline:3px solid #55b99f;outline-offset:2px}
              #fittingRoom .pv-stage{position:relative;width:100%;max-width:480px;aspect-ratio:4/5;margin:16px auto 0;background:#e9eeec;border-radius:16px;overflow:hidden}
              #fittingRoom .pv-placeholder{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:24px;color:#5f6b7a;gap:8px}
              #fittingRoom .pv-person{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
              #fittingRoom .pv-garment{position:absolute;z-index:2;object-fit:contain;transform:translate(-50%,-50%);pointer-events:none;max-width:none;max-height:none}
              #fittingRoom .pv-stage [hidden]{display:none}
              #fittingRoom .pv-status{font-size:.85rem;margin:10px 0 0;color:#5f6b7a;min-height:20px}
              #fittingRoom .pv-status.error{color:#b42318}
              #fittingRoom .pv-status.success{color:#16805d}
              #fittingRoom .pv-select{width:100%;margin-top:12px;padding:10px;border:1px solid #d5dedb;border-radius:10px;font:inherit;background:#fff;color:#17263b}
              #fittingRoom .pv-control{margin-top:18px}
              #fittingRoom .pv-control label{display:flex;justify-content:space-between;font-size:.84rem;color:#344054;font-weight:600;margin-bottom:7px}
              #fittingRoom .pv-control input{width:100%;accent-color:#55b99f}
              #fittingRoom .pv-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}
              #fittingRoom .pv-button{border:0;border-radius:10px;padding:10px 14px;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;background:#eef2f1;color:#344054}
              #fittingRoom .pv-button:disabled,#fittingRoom .pv-control input:disabled{opacity:.45;cursor:not-allowed}
              #fittingRoom .pv-note{font-size:.78rem;line-height:1.5;color:#75571f;background:#fff9eb;border:1px solid #f4e6c3;border-radius:10px;padding:10px;margin:16px 0 0}
              @media(max-width:760px){#fittingRoom .pv-shell{grid-template-columns:minmax(0,1fr)}#fittingRoom .pv-panel{padding:15px}}
            `;
            document.head.appendChild(style);
        }

        contenedor.innerHTML = `
          <div class="pv-shell">
            <section class="pv-panel">
              <h3 class="pv-heading">Tu probador</h3>
              <p class="pv-muted">Sube una fotografía de frente y con buena iluminación.</p>
              <input class="pv-hidden" id="pvPhotoInput" type="file" accept="image/*">
              <label class="pv-upload" for="pvPhotoInput">＋ Subir mi fotografía</label>
              <div class="pv-stage">
                <div class="pv-placeholder" id="pvPlaceholder">
                  <strong>Todavía no hay fotografía</strong>
                  <span>Súbela para ver la prenda sobre ella.</span>
                </div>
                <img class="pv-person" id="pvPerson" alt="Tu fotografía" hidden>
                <img class="pv-garment" id="pvGarment" alt="" hidden>
              </div>
              <p class="pv-status" id="pvStatus" role="status" aria-live="polite"></p>
              <div class="pv-actions">
                <button class="pv-button" type="button" id="pvRemovePhoto" disabled>Quitar fotografía</button>
                <button class="pv-button" type="button" id="pvReset">Restablecer ajustes</button>
              </div>
            </section>
            <aside class="pv-panel">
              <h3 class="pv-heading">Prenda</h3>
              <p class="pv-muted">Elígela en el catálogo o cámbiala aquí.</p>
              <select class="pv-select" id="pvSelect" aria-label="Cambiar prenda"></select>
              <div class="pv-control">
                <label for="pvSize">Tamaño <output id="pvSizeValue"></output></label>
                <input id="pvSize" type="range" min="20" max="120">
              </div>
              <div class="pv-control">
                <label for="pvX">Posición horizontal <output id="pvXValue"></output></label>
                <input id="pvX" type="range" min="0" max="100">
              </div>
              <div class="pv-control">
                <label for="pvY">Posición vertical <output id="pvYValue"></output></label>
                <input id="pvY" type="range" min="0" max="100">
              </div>
              <p class="pv-note">Simulación visual básica: la prenda se coloca manualmente sobre la foto. No detecta el cuerpo ni calcula tallas.</p>
            </aside>
          </div>
        `;

        const el = (id) => contenedor.querySelector(`#${id}`);
        const photoInput = el("pvPhotoInput");
        const personImg = el("pvPerson");
        const garmentImg = el("pvGarment");
        const placeholder = el("pvPlaceholder");
        const status = el("pvStatus");
        const select = el("pvSelect");
        const removeButton = el("pvRemovePhoto");
        const sliders = { tamano: el("pvSize"), x: el("pvX"), y: el("pvY") };
        const salidas = { tamano: el("pvSizeValue"), x: el("pvXValue"), y: el("pvYValue") };

        function setStatus(mensaje, tipo = "") {
            status.textContent = mensaje;
            status.className = `pv-status ${tipo}`.trim();
        }

        function informarEstado() {
            const nombre = productoSeleccionado && productoSeleccionado.nombre;
            if (productoSeleccionado && !prendaLista) return;
            if (fotoURL && prendaLista) setStatus(`Estás probando: ${nombre}.`, "success");
            else if (fotoURL) setStatus("Fotografía cargada. Ahora selecciona una prenda.", "success");
            else if (prendaLista) setStatus(`Prenda seleccionada: ${nombre}. Ahora carga tu fotografía.`);
            else setStatus("Carga una fotografía y selecciona una prenda.");
        }

        function actualizarVista() {
            personImg.hidden = !fotoURL;
            placeholder.hidden = Boolean(fotoURL);
            garmentImg.hidden = !(fotoURL && prendaLista);
            removeButton.disabled = !fotoURL;
        }

        function aplicarAjustes() {
            garmentImg.style.width = `${ajustes.tamano}%`;
            garmentImg.style.height = `${ajustes.tamano}%`;
            garmentImg.style.left = `${ajustes.x}%`;
            garmentImg.style.top = `${ajustes.y}%`;
            for (const clave of Object.keys(sliders)) {
                sliders[clave].value = ajustes[clave];
                salidas[clave].textContent = `${ajustes[clave]}%`;
            }
        }

        function llenarSelector() {
            const opcion = (valor, texto) => new Option(texto, valor);
            const lista = catalogo();
            select.replaceChildren(
                opcion("", lista.length ? "Selecciona una prenda" : "No hay prendas disponibles"),
                ...lista.map((p) => opcion(String(p.id), p.nombre))
            );
            select.disabled = !lista.length;
            if (productoSeleccionado) select.value = String(productoSeleccionado.id);
        }

        // productos.js usa "img"; el contrato de la guía dice "imagen". Se aceptan ambos.
        const rutaDe = (p) => p.img || p.imagen;

        function seleccionarProducto(productoOId) {
            const id = (productoOId && typeof productoOId === "object") ? productoOId.id : productoOId;
            const producto = catalogo().find((p) => String(p.id) === String(id));

            if (!producto) {
                setStatus("No se encontró esa prenda en el catálogo.", "error");
                return false;
            }

            productoSeleccionado = producto;
            prendaLista = false;
            llenarSelector();
            actualizarVista(); // oculta la prenda anterior

            if (!rutaDe(producto)) {
                garmentImg.removeAttribute("src");
                setStatus(`"${producto.nombre}" no tiene imagen disponible.`, "error");
                return false;
            }

            garmentImg.alt = producto.nombre;
            garmentImg.onload = () => {
                prendaLista = true;
                actualizarVista();
                informarEstado();
            };
            garmentImg.onerror = () => {
                prendaLista = false;
                actualizarVista();
                setStatus(`No se pudo cargar la imagen de "${producto.nombre}".`, "error");
            };
            garmentImg.removeAttribute("src"); // fuerza onload aunque se repita la prenda
            garmentImg.src = rutaDe(producto);
            return true;
        }

        photoInput.addEventListener("change", () => {
            const archivo = photoInput.files && photoInput.files[0];
            photoInput.value = ""; // permite volver a elegir el mismo archivo
            if (!archivo) return;

            if (!archivo.type.startsWith("image/")) {
                setStatus("Ese archivo no es una imagen. Usa JPG, PNG o WEBP.", "error");
                return;
            }
            if (archivo.size > LIMITE_FOTO_MB * 1024 * 1024) {
                setStatus(`La fotografía supera el límite de ${LIMITE_FOTO_MB} MB.`, "error");
                return;
            }

            const turno = ++cargaFoto;
            const nuevaURL = URL.createObjectURL(archivo);
            const prueba = new Image();
            prueba.onload = () => {
                if (turno !== cargaFoto) return URL.revokeObjectURL(nuevaURL);
                if (fotoURL) URL.revokeObjectURL(fotoURL);
                fotoURL = nuevaURL;
                personImg.src = fotoURL;
                actualizarVista();
                informarEstado();
            };
            prueba.onerror = () => {
                URL.revokeObjectURL(nuevaURL);
                if (turno === cargaFoto) {
                    setStatus("No se pudo abrir esa imagen. Prueba con JPG o PNG.", "error");
                }
            };
            prueba.src = nuevaURL;
        });

        select.addEventListener("change", () => {
            if (select.value) return seleccionarProducto(select.value);
            productoSeleccionado = null;
            prendaLista = false;
            garmentImg.onload = garmentImg.onerror = null;
            garmentImg.removeAttribute("src");
            actualizarVista();
            informarEstado();
        });

        for (const clave of Object.keys(sliders)) {
            sliders[clave].addEventListener("input", () => {
                ajustes[clave] = Number(sliders[clave].value);
                aplicarAjustes();
            });
        }

        removeButton.addEventListener("click", () => {
            cargaFoto++;
            if (fotoURL) URL.revokeObjectURL(fotoURL);
            fotoURL = null;
            personImg.removeAttribute("src");
            actualizarVista();
            informarEstado();
        });

        el("pvReset").addEventListener("click", () => {
            Object.assign(ajustes, AJUSTES_INICIALES);
            aplicarAjustes();
        });

        // Al abrir el probador, toma el color que se haya elegido en el catálogo.
        document.addEventListener("click", (event) => {
            if (!event.target.closest('[data-target="probador"]')) return;
            llenarSelector();
            if (productoSeleccionado) seleccionarProducto(productoSeleccionado.id);
        });

        window.probadorVesta = {
            seleccionarProducto,
            obtenerProductoSeleccionado: () => productoSeleccionado
        };

        llenarSelector();
        aplicarAjustes();
        actualizarVista();
        informarEstado();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();
