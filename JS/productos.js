const productos = [
    {
        id: 1,
        nombre: "Camiseta Negra",
        categoria: "T-shirts",
        precio: 100,
        talla: ["S", "M", "L"],
        img: "assets/productos/camiseta-negra.png",
        variantes: [
            { color: "black", nombre: "Camiseta Negra", img: "assets/productos/camiseta-negra.png" },
            { color: "red", nombre: "Camiseta Roja", img: "assets/productos/camiseta-roja.png" }
        ]
    },
    {
        id: 2,
        nombre: "Falda Azul",
        categoria: "Faldas",
        precio: 250,
        talla: ["M", "L", "XL"],
        img: "assets/productos/falda-azul.png",
        variantes: [
            { color: "blue", nombre: "Falda Azul", img: "assets/productos/falda-azul.png" },
            { color: "beige", nombre: "Falda Beige", img: "assets/productos/falda-beige.png" }
        ]
    },
    {
        id: 3,
        nombre: "Jeans azules",
        categoria: "pantalones",
        precio: 375,
        talla: ["M", "L", "XL"],
        img: "assets/productos/jeans-azules.png",
        variantes: [
            { color: "blue", nombre: "Jeans azules", img: "assets/productos/jeans-azules.png" },
            { color: "black", nombre: "Jeans negros", img: "assets/productos/jeans-negros.png" }
        ]
    },
    {
        id: 4,
        nombre: "Hoddie rosa",
        categoria: "abrigos",
        precio: 555,
        talla: ["S", "M", "L"],
        img: "assets/productos/hoddie-rosa.png",
        variantes: [
            { color: "pink", nombre: "Hoddie rosa", img: "assets/productos/hoddie-rosa.png" },
            { color: "black", nombre: "Hoddie negro", img: "assets/productos/hoddie-negro.png" }
        ]
    },
    

    
];

const productGrid = document.getElementById("productGrid");

// Recorremos el arreglo para crear cada tarjeta automáticamente
productos.forEach((producto) => {
    // 1. Creamos el contenedor de la tarjeta
    const box = document.createElement("div");
    box.classList.add("product-box");

    // 2. Generamos los botones de colores dinámicamente
    const botonesColoresHTML = producto.variantes
        .map(
            (v, index) =>
                `<button type="button" class="color" data-index="${index}" style="background-color: ${v.color};"></button>`
        )
        .join("");

    // 3. Insertamos la estructura interna usando CLASES (no IDs repetidos)
    box.innerHTML = `
    <img class="product-img" src="${producto.img}" alt="${producto.nombre}">
    <p class="product-text">${producto.nombre}</p>
    <div class="product-styles">
      <p class="product-size">${producto.talla.join(" / ")}</p>
      <div class="colors">
        ${botonesColoresHTML}
      </div>
    </div>
    <p class="product-precio">${producto.precio}$RD</p>
    <button class="product-button">Añadir al carrito</button>
  `;

    // 4. Seleccionamos los elementos DENTRO de esta tarjeta específica (usando box.querySelector)
    const imgElement = box.querySelector(".product-img");
    const textElement = box.querySelector(".product-text");
    const colorButtons = box.querySelectorAll(".color");

    // 5. Agregamos el evento click a los botones de color de esta tarjeta
    colorButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const varianteIndex = btn.getAttribute("data-index");
            const varianteElegida = producto.variantes[varianteIndex];

            // Actualizamos el objeto y el DOM solo de esta tarjeta
            producto.nombre = varianteElegida.nombre;
            producto.img = varianteElegida.img;

            textElement.textContent = producto.nombre;
            imgElement.src = producto.img;
        });
    });

    let boton = box.querySelector(".product-button")

    boton.addEventListener("click", () => {
        console.log(producto);
    });

    // 6. Agregamos la tarjeta terminada al grid
    productGrid.appendChild(box);
});