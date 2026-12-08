const pituco = [
  {
    id: "cargo-gabardina",
    orden: 20,
    foto: "/catalog/06.jpg",
    nombre: "Pantalón cargo gabardina importado",
    detalle: "Cargo de gabardina importada.",
    talles: ["40", "48"],
    precio: 48500,
    grupo: "pantalones",
    tela: "gabardina",
  },
  {
    id: "chomba-crochet",
    orden: 21,
    foto: "/catalog/04.jpg",
    nombre: "Chomba crochet con cierre importada",
    detalle: "Crochet con cierre, importada.",
    talles: ["M", "L", "XL"],
    precio: 45500,
    grupo: "arriba",
    tela: "crochet",
  },
  {
    id: "camisa-lino",
    orden: 22,
    nombre: "Camisa de lino, mangas largas",
    detalle: "Lino, manga larga.",
    talles: ["M", "L"],
    precio: 46000,
    grupo: "arriba",
    tela: "lino",
  },
  {
    id: "bermuda-gabardina",
    orden: 24,
    nombre: "Bermuda gabardina importada",
    detalle: "Gabardina importada.",
    talles: ["46", "48", "50", "52"],
    precio: 45500,
    grupo: "bermudas",
    tela: "gabardina",
  },
  {
    id: "termado-lino",
    orden: 26,
    nombre: "Pantalón termado simil lino importado",
    detalle: "Simil lino, importado.",
    talles: ["L"],
    precio: 40000,
    grupo: "pantalones",
    tela: "lino",
  },
  {
    id: "sastrero-baggy",
    orden: 27,
    nombre: "Pantalón sastrero baggy",
    detalle: "Sastrería, corte baggy.",
    talles: ["42", "44"],
    precio: 45000,
    grupo: "pantalones",
    tela: "sastre",
  },
  {
    id: "hawaiana-cherry",
    orden: 28,
    foto: "/catalog/08.jpg",
    nombre: "Camisa hawaiana over lino cherry",
    detalle: "Oversize, lino, estampa cherry.",
    talles: ["M", "L"],
    precio: 39000,
    grupo: "arriba",
    tela: "cherry",
  },
  {
    id: "wide-leg-tan",
    orden: 5,
    foto: "/catalog/05.jpg",
    nombre: "Pantalón sastrero recto",
    detalle: "Recto, de sastrería.",
    talles: ["44"],
    precio: 45000,
    grupo: "pantalones",
    tela: "sastre",
  },
  {
    id: "shorts-plisados",
    orden: 7,
    foto: "/catalog/07.jpg",
    nombre: "Bermuda sastrera semi baggy",
    detalle: "Sastrería, tiro semi baggy.",
    talles: ["40", "42", "44"],
    precio: 42500,
    grupo: "bermudas",
    tela: "sastre",
    drop: true,
  },
  {
    id: "erba-pura",
    orden: 9,
    foto: "/catalog/09.jpg",
    nombre: "Erba Pura",
    detalle: "Fragancia.",
    talles: [],
    precio: 68000,
    grupo: "fragancia",
    tela: "perfume",
    stock: 1,
  },
].map((pieza) => ({ ...pieza, linea: "pituco" }));

const pituca = [
  {
    id: "arnes-blush",
    orden: 1,
    foto: "/catalog/01.jpg",
    nombre: "Arnés blush",
    detalle: "Arnés flat-lay rosa claro.",
    color: "Blush",
    stock: 1,
    precio: 22000,
    grupo: "tops",
    tela: "encaje",
  },
  {
    id: "corset-fucsia",
    orden: 2,
    foto: "/catalog/02.jpg",
    nombre: "Corset fucsia",
    detalle: "Crop corset magenta.",
    color: "Fucsia",
    stock: 1,
    precio: 18500,
    grupo: "tops",
    tela: "fucsia",
  },
  {
    id: "top-navy-v",
    orden: 3,
    foto: "/catalog/03.jpg",
    nombre: "Top navy V",
    detalle: "Blusa azul noche, escote en V.",
    color: "Navy",
    stock: 1,
    precio: 18000,
    grupo: "tops",
    tela: "marino",
  },
  {
    id: "bustier-leather",
    orden: 10,
    foto: "/catalog/10.jpg",
    nombre: "Bustier + shorts leather",
    detalle: "Set negro leather.",
    color: "Negro",
    stock: 1,
    precio: 38000,
    grupo: "shorts",
    tela: "engomado",
    drop: true,
  },
  {
    id: "shorts-lima",
    orden: 11,
    foto: "/catalog/11.jpg",
    nombre: "Shorts lima neón",
    detalle: "Flat-lay lima neón.",
    color: "Lima neón",
    stock: 1,
    precio: 18000,
    grupo: "shorts",
    tela: "fluor",
  },
  {
    id: "romper-rosa",
    orden: 12,
    foto: "/catalog/12.jpg",
    nombre: "Romper rosa volados",
    detalle: "Romper con volados.",
    color: "Rosa",
    stock: 1,
    precio: 27000,
    grupo: "enterizos",
    tela: "encaje",
  },
].map((pieza) => ({ ...pieza, linea: "pituca", talles: pieza.talles || [] }));

export const piezas = [...pituco, ...pituca];

const gruposPituco = [
  { id: "todo", nombre: "Todo" },
  { id: "pantalones", nombre: "Pantalones" },
  { id: "bermudas", nombre: "Bermudas" },
  { id: "arriba", nombre: "Remeras y camisas" },
  { id: "fragancia", nombre: "Fragancia" },
];

const gruposPituca = [
  { id: "todo", nombre: "Todo" },
  { id: "tops", nombre: "Tops" },
  { id: "shorts", nombre: "Shorts" },
  { id: "enterizos", nombre: "Enterizos" },
];

export function gruposDe(linea) {
  return linea === "pituca" ? gruposPituca : gruposPituco;
}

export function lookDelDia(linea) {
  const deLinea = piezas
    .filter((pieza) => pieza.linea === linea)
    .slice()
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  return deLinea.find((pieza) => pieza.drop) || deLinea.find((pieza) => pieza.foto) || deLinea[0];
}

export function moneda(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}
