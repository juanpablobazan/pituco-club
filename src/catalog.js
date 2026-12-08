const pituco = [
  {
    id: "cargo-gabardina",
    nombre: "Pantalón cargo gabardina importado",
    detalle: "Cargo de gabardina importada.",
    talles: ["40", "48"],
    precio: 48500,
    grupo: "pantalones",
    tela: "gabardina",
  },
  {
    id: "chomba-crochet",
    nombre: "Chomba crochet con cierre importada",
    detalle: "Crochet con cierre, importada.",
    talles: ["M", "XL", "L"],
    precio: 45500,
    grupo: "arriba",
    tela: "crochet",
  },
  {
    id: "camisa-lino",
    nombre: "Camisa de lino, mangas largas",
    detalle: "Lino, manga larga.",
    talles: ["M", "L"],
    precio: 46000,
    grupo: "arriba",
    tela: "lino",
  },
  {
    id: "bermuda-sastrera",
    nombre: "Bermuda sastrera semi baggy",
    detalle: "Sastrería, tiro semi baggy.",
    talles: ["42", "40", "44"],
    precio: 42500,
    grupo: "bermudas",
    tela: "sastre",
  },
  {
    id: "bermuda-gabardina",
    nombre: "Bermuda gabardina importada",
    detalle: "Gabardina importada.",
    talles: ["52", "48", "50", "46"],
    precio: 45500,
    grupo: "bermudas",
    tela: "gabardina",
  },
  {
    id: "sastrero-recto",
    nombre: "Pantalón sastrero recto",
    detalle: "Recto, de sastrería.",
    talles: ["44"],
    precio: 45000,
    grupo: "pantalones",
    tela: "sastre",
  },
  {
    id: "termado-lino",
    nombre: "Pantalón termado simil lino importado",
    detalle: "Simil lino, importado.",
    talles: ["L"],
    precio: 40000,
    grupo: "pantalones",
    tela: "lino",
  },
  {
    id: "sastrero-baggy",
    nombre: "Pantalón sastrero baggy",
    detalle: "Sastrería, corte baggy.",
    talles: ["42", "44"],
    precio: 45000,
    grupo: "pantalones",
    tela: "sastre",
  },
  {
    id: "hawaiana-cherry",
    nombre: "Camisa hawaiana over lino cherry",
    detalle: "Oversize, lino, estampa cherry.",
    talles: ["M", "L"],
    precio: 39000,
    grupo: "arriba",
    tela: "cherry",
  },
  {
    id: "erba-pura",
    nombre: "Erba Pura",
    detalle: "Fragancia.",
    talles: [],
    precio: 68000,
    grupo: "fragancia",
    tela: "perfume",
  },
].map((pieza) => ({ ...pieza, linea: "pituco" }));

const pituca = [
  {
    id: "top-alwa",
    nombre: "Top gamuzado Alwa",
    detalle: "Gamuzado.",
    color: "Negro",
    stock: 2,
    precio: 25000,
    grupo: "tops",
    tela: "gamuza",
  },
  {
    id: "croset-aneta",
    nombre: "Croset Aneta",
    detalle: "Croset.",
    color: "Fucsia",
    stock: 1,
    precio: 18500,
    grupo: "tops",
    tela: "fucsia",
  },
  {
    id: "top-daysi",
    nombre: "Top Daysi",
    detalle: "Top.",
    color: "",
    stock: 1,
    precio: 18000,
    grupo: "tops",
    tela: "daysi",
  },
  {
    id: "short-ginebra",
    nombre: "Short Ginebra",
    detalle: "Short.",
    color: "Verde flúor",
    stock: 1,
    precio: 18000,
    grupo: "shorts",
    tela: "fluor",
  },
  {
    id: "short-selene",
    nombre: "Short Selene engomado",
    detalle: "Engomado.",
    color: "Negro",
    stock: 2,
    precio: 20000,
    grupo: "shorts",
    tela: "engomado",
  },
  {
    id: "catsuit-surya",
    nombre: "Catsuit Surya microfibra",
    detalle: "Microfibra.",
    color: "Azul marino",
    stock: 1,
    precio: 17600,
    grupo: "enterizos",
    tela: "marino",
  },
  {
    id: "vestido-nicole",
    nombre: "Vestido encaje Nicole",
    detalle: "Encaje.",
    color: "Rosa pastel",
    stock: 3,
    precio: 27000,
    grupo: "vestidos",
    tela: "encaje",
  },
].map((pieza) => ({ ...pieza, linea: "pituca", talles: [] }));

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
  { id: "vestidos", nombre: "Vestidos" },
];

export function gruposDe(linea) {
  return linea === "pituca" ? gruposPituca : gruposPituco;
}

export function moneda(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);
}
