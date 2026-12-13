export const WHATSAPP_NUMBER = "5491134158607";

// Deshabilita la opción Delivery en el checkout: solo se puede retirar en
// el local. Poner en true para reactivar delivery.
export const DELIVERY_ENABLED = true;

// Burgers con precios
export const burgers = [
  // BASICAS
  {
    id: "cheese",
    name: "Cheese",
    tier: "BASICA",
    prices: { simple: 11500, doble: 15500, triple: 19500, cuadruple: 23000 },
    // Cuádruple (4 carnes), botón directo en la fila. Para sacarla de venta:
    // isAvailable: 0 (queda apagada hasta volver a 1). Para que vuelva sola al
    // próximo turno, sumar además unavailableSince: "AAAA-MM-DD" (hoy, miércoles
    // a domingo) y unavailableShift: "noche".
    sizeStock: { cuadruple: { isAvailable: 1, unavailableReason: "sin stock" } },
    desc: "Pan de papa, carne smash, cheddar",
    removableIngredients: [{ id: "cheddar", label: "Cheddar" }],
    img: "/burgers/cheese.webp",
    isAvailable: 1,
  },

  // PREMIUM
  {
    id: "lautiboom",
    name: "Lautiboom",
    tier: "PREMIUM",
    prices: { simple: 12500, doble: 16500, triple: 20500 },
    desc: "Cebolla caramelizada · Salsa especial",
    notice: "Sin salsa Mil Islas",
    noticeSince: "2026-12-09",
    noticeShift: "noche",
    removableIngredients: [
      { id: "cheddar", label: "Cheddar" },
      { id: "mil_islas", label: "Salsa Mil Islas" },
      { id: "caramelized_onion", label: "Cebolla caramelizada" },
    ],
    img: "/burgers/lautiboom.webp",
    isAvailable: 1,
  },
  {
    id: "american",
    name: "American",
    tier: "PREMIUM",
    prices: { simple: 12500, doble: 16500, triple: 20500 },
    desc: "Lechuga · Tomate · Cebolla · Pepinos · Salsa especial",
    notice: "Sin salsa Mil Islas",
    noticeSince: "2026-12-09",
    noticeShift: "noche",
    removableIngredients: [
      { id: "cheddar", label: "Cheddar" },
      { id: "pickles", label: "Pepinos agridulces" },
      { id: "tomato", label: "Tomate" },
      { id: "lettuce", label: "Lechuga" },
      { id: "onion", label: "Cebolla" },
      { id: "mil_islas", label: "Salsa Mil Islas" },
    ],
    img: "/burgers/american.webp",
    isAvailable: 1,
  },
  {
    id: "bacon",
    name: "Bacon",
    tier: "PREMIUM",
    prices: { simple: 12500, doble: 16500, triple: 20500 },
    desc: "Doble cheddar · Bacon crocante",
    removableIngredients: [
      { id: "cheddar", label: "Cheddar" },
      { id: "bacon", label: "Bacon" },
    ],
    img: "/burgers/bacon.webp",
    isAvailable: 1,
  },

  // DELUXE
  {
    id: "bbqueen",
    name: "BBQueen",
    tier: "DELUXE",
    prices: { simple: 13000, doble: 17000, triple: 21000 },
    desc: "Bacon · Cebolla caramelizada · Tomate · Salsa barbacoa",
    removableIngredients: [
      { id: "cheddar", label: "Cheddar" },
      { id: "bacon", label: "Bacon" },
      { id: "bbq_sauce", label: "Salsa barbacoa" },
      { id: "tomato", label: "Tomate" },
      { id: "caramelized_onion", label: "Cebolla caramelizada" },
    ],
    img: "/burgers/bbqueen.webp",
    isAvailable: 1,
  },
  {
    id: "smoklahoma",
    name: "Smoklahoma",
    tier: "DELUXE",
    prices: { simple: 13000, doble: 17000, triple: 21000 },
    desc: "Carne con cebolla ultrafina · Bacon · Salsa especial",
    notice: "Sin salsa Mil Islas",
    noticeSince: "2026-12-09",
    noticeShift: "noche",
    removableIngredients: [
      { id: "cheddar", label: "Cheddar" },
      { id: "onion", label: "Cebolla" },
      { id: "mil_islas", label: "Salsa Mil Islas" },
      { id: "bacon", label: "Bacon" },
    ],
    img: "/burgers/smoklahoma.webp",
    isAvailable: 1,
  },
];

// Precios de promos (flyers)
export const promoPrices = {
  BASICA: {
    doble: { 2: 29000, 3: 43000, 4: 57000 },
    triple: { 2: 37000, 3: 54500, 4: 72000 },
  },
  PREMIUM: {
    doble: { 2: 31000, 3: 46000, 4: 61000 },
    triple: { 2: 39000, 3: 57500, 4: 76000 },
  },
  DELUXE: {
    doble: { 2: 32000, 3: 47000, 4: 62000 },
    triple: { 2: 40000, 3: 59000, 4: 78000 },
  },
};

// Reglas de qué puede elegir cada promo
export const promoRules = {
  BASICA: { allowedTiers: ["BASICA"] },
  PREMIUM: { allowedTiers: ["BASICA", "PREMIUM"] },
  DELUXE: { allowedTiers: ["BASICA", "PREMIUM", "DELUXE"] },
};

export const extras = [
  {
    id: "carne_cheddar",
    name: "Carne c/cheddar",
    price: 4000,
    isAvailable: 1,
  },
  {
    id: "bacon_crocante",
    name: "Bacon",
    price: 1500,
    isAvailable: 1,
  },
  { id: "cheddar", name: "Extra cheddar", price: 500, isAvailable: 1 },
  {
    id: "cebolla_caram",
    name: "Cebolla caramelizada",
    price: 500,
    isAvailable: 1,
  },
  {
    id: "pepinos",
    name: "Pepinos",
    price: 500,
    isAvailable: 0,
    unavailableReason: "Sin stock",
    unavailableSince: "2026-11-12",
    unavailableShift: "noche",
  },
  { id: "lechuga", name: "Lechuga", price: 500, isAvailable: 1 },
  { id: "tomate", name: "Tomate", price: 500, isAvailable: 1 },
  { id: "cebolla", name: "Cebolla", price: 500, isAvailable: 1 },
  {
    id: "salsa_mil_islas",
    name: "Mil Islas",
    price: 500,
    isAvailable: 0,
    unavailableReason: "Sin stock",
    unavailableSince: "2026-12-09",
    unavailableShift: "noche",
  },
  { id: "salsa_bbq", name: "Barbacoa", price: 500, isAvailable: 1 },
];

export const papas = [
  {
    id: "porcion_extra",
    name: "Porción de papas extras",
    price: 3000,
    isAvailable: 1,
  },
  {
    id: "porcion_grande_solas",
    name: "Porción grande sola",
    price: 9000,
    isAvailable: 1,
    img: "/papas/papas-grandes.webp",
  },
];

export const dips = [
  {
    id: "dip_mil_islas",
    name: "Dip de salsa secreta",
    ingredients: "Mayonesa, ketchup, mostaza y algo más.",
    price: 1000,
    img: "/dips/dip-salsa-secreta.webp",
    isAvailable: 0,
    unavailableReason: "Vuelve mañana",
    unavailableSince: "2026-11-05",
    unavailableShift: "noche",
  },
];

// Orden de este array = orden en que se sugieren (listado del menú Y el
// bloque "agregá una bebida." del carrito, que muestra las primeras
// CART_DRINKS_PREVIEW a la venta, ver CartDrinksBlock.jsx). Reordenado
// 10/12/2026 según margen real por unidad, con el costo de la factura PPP
// Mayorista (0007-00899 y 0007-00906, 03 y 04/12/2026, neto del 10% efectivo
// mayorista, sin IVA porque somos Responsable Inscripto y se recupera):
// Smart Water 591 $1.622 margen (65%) > Coca 600 $1.488 (59,5%, único costo
// confirmado entre las Coca; la Zero no tiene línea propia en la factura,
// se asume igual pero no está confirmado) > Sprite/Aquarius 600 $1.459
// (58,3%, empatadas entre sí — Sprite elegida primera de las tres sin motivo
// de margen, podés rotar el orden entre ellas sin perder plata).
export const bebidas = [
  {
    id: "smart_water_591",
    name: "Smart Water 591ml",
    orderName: "Smart Water 591",
    price: 2500,
    isAvailable: 1,
  },
  {
    id: "coca_600",
    name: "Coca Cola 600ml",
    price: 2500,
    isAvailable: 1,
    img: "/bebidas/coca-cola-600ml.webp",
  },
  {
    id: "sprite_600",
    name: "Sprite 600ml",
    orderName: "Sprite 600",
    price: 2500,
    isAvailable: 1,
  },
  {
    id: "coca_zero_600",
    name: "Coca Cola Zero 600ml",
    orderName: "Coca Zero 600",
    price: 2500,
    isAvailable: 1,
    img: "/bebidas/coca-cola-zero-600.webp",
  },
  {
    id: "coca_175",
    name: "Coca Cola 1.75L",
    orderName: "Coca 1.75",
    price: 4500,
    isAvailable: 0,
    unavailableReason: "Sin stock",
    unavailableSince: "2026-12-08",
    unavailableShift: "noche",
    img: "/bebidas/coca-cola-175l.webp",
  },
  {
    id: "coca_zero_175",
    name: "Coca Cola Zero 1.75L",
    orderName: "Coca Zero 1.75",
    price: 4500,
    isAvailable: 1,
    img: "/bebidas/coca-cola-zero-175l.webp",
  },
  {
    id: "aquarius_pera_600",
    name: "Aquarius Pera 600ml",
    orderName: "Aquarius Pera 600",
    price: 2500,
    isAvailable: 1,
  },
  // Próximamente (pedidas al proveedor). Se ven en el menú en gris, sin botón
  // de agregar, y no se pueden enviar. Para activar una: borrar su línea
  // "comingSoon: true".
  {
    id: "sprite_175",
    name: "Sprite 1.75L",
    orderName: "Sprite 1.75",
    price: 4500, // mismo precio que la Coca 1.75L
    comingSoon: true,
  },
  {
    id: "aquarius_pera_225",
    name: "Aquarius Pera 2.25L",
    orderName: "Aquarius Pera 2.25",
    price: 4500,
    comingSoon: true,
  },
  {
    id: "aquarius_manzana_600",
    name: "Aquarius Manzana 600ml",
    orderName: "Aquarius Manzana 600",
    price: 2500,
    isAvailable: 1,
  },
  {
    id: "aquarius_manzana_225",
    name: "Aquarius Manzana 2.25L",
    orderName: "Aquarius Manzana 2.25",
    price: 4500,
    isAvailable: 1,
  },
];

export const cervezas = [];

// COMBOS: burger doble (ya viene con papas chicas) + 1 bebida.
// Precio = precio de lista de la doble + drinkPrice. No hay precios de combo
// escritos a mano. El stock de cada bebida se toma de su entrada en "bebidas"
// (arriba). Las "del día" NO entran en combos (así rota): la recomendada del
// día y cualquier burger cuya doble tenga promo ese día (ej. Domingo Crazy).
export const combos = {
  size: "doble",
  drinkPrice: 2000,
  // Candidatas, en el orden del menú. Ese día salen las del día.
  burgerIds: ["cheese", "bacon", "lautiboom", "american", "bbqueen", "smoklahoma"],
  // Nombre corto en carrito/WhatsApp/comanda; sin entrada, sale el nombre.
  burgerCodes: { cheese: "CH" },
  drinks: [
    { id: "coca_600", label: "Coca 600", img: "/bebidas/coca-cola-600ml.webp" },
    { id: "coca_zero_600", label: "Coca Zero 600", img: "/bebidas/coca-cola-zero-600.webp" },
    { id: "sprite_600", label: "Sprite 600", img: "/bebidas/sprite-600ml.webp" },
    { id: "aquarius_pera_600", label: "Aquarius Pera 600", img: "/bebidas/aquarius-pera-600ml.webp" },
    { id: "aquarius_manzana_600", label: "Aquarius Manzana 600", img: "/bebidas/aquarius-manzana-600ml.webp" },
    { id: "smart_water_591", label: "Smartwater 591", img: "/bebidas/smartwater-591ml.webp" },
  ],
};
