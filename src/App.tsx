import { useState, useEffect } from "react";

type F = "easy" | "vt" | "vf" | "alt" | "mc";
type Mood = "happy" | "normal" | "sad";
type C = { id: number; u: string; q: string; a: string; w: string[]; e: string; alt: [string, string, string[]]; vt: string; vf: string };
type Item = { cid: number; f: F; k: number; retry: boolean; label: string; q: string; opts: string[]; a: string; hint: string };
type Screen = "home" | "play" | "end" | "exam" | "examEnd";
type ExamQ = { cid: number; u: string; q: string; opts: string[]; a: string; e: string };
type ExamModal = "none" | "exit" | "blank";
type Saved = { xp: number; mastery: Record<number, number>; misses: Record<number, number> };

const PURPLE = "#8E5BFF";
const PURPLE_D = "#6A3FD9";
const GREEN = "#58CC02";
const GREEN_D = "#46A302";
const RED = "#FF4B4B";
const RED_D = "#D93636";
const INK = "#3C2A55";
const INK2 = "#7A6A92";
const BG = "#F6F1FF";

const TOPICS: { id: string; name: string; color: string; dark: string }[] = [
  { id: "ficha", name: "Ficha bibliográfica", color: "#FFC800", dark: "#E0A800" },
  { id: "resumen", name: "El resumen", color: "#FF7AC6", dark: "#E05AA8" },
  { id: "org", name: "Esquema y mapa conceptual", color: "#1CB0F6", dark: "#1592CF" },
  { id: "lectura", name: "Lectura, diccionario y enciclopedia", color: GREEN, dark: GREEN_D },
  { id: "medios", name: "Medios de comunicación", color: "#FF9600", dark: "#DB7F00" },
];

type Raw = [string, string, string, string[], string, [string, string, string[]], string, string];
const RAW: Raw[] = [
  ["ficha", "¿Qué es una ficha bibliográfica?", "Una tarjeta con los datos principales de un libro para identificarlo y encontrarlo fácilmente", ["Un texto breve con las ideas más importantes", "Un dibujo con cuadros, líneas y flechas", "Un libro con palabras en orden alfabético"], "La ficha bibliográfica es una tarjeta con los datos principales de un libro o documento, para identificarlo y encontrarlo fácilmente.", ["“Una tarjeta con los datos de un libro para encontrarlo fácilmente.” ¿Qué es?", "Ficha bibliográfica", ["Resumen", "Mapa conceptual", "Enciclopedia"]], "La ficha bibliográfica sirve para identificar un libro y encontrarlo fácilmente.", "La ficha bibliográfica cuenta la historia completa del libro."],
  ["ficha", "¿Cuál dato SÍ va en una ficha bibliográfica?", "Nombre del autor", ["El color de la portada", "Tu personaje favorito", "Cuántas páginas leíste"], "Los datos de la ficha son: autor, título, editorial, lugar y año de publicación.", ["¿Cuál de estos también va en la ficha bibliográfica?", "Título del libro", ["El final del cuento", "Tu opinión del libro", "El dibujo de la portada"]], "El nombre del autor va en la ficha bibliográfica.", "El color de la portada va en la ficha bibliográfica."],
  ["ficha", "¿Cuántos datos tiene la ficha bibliográfica?", "5", ["3", "4", "8"], "Son 5 datos: autor, título del libro, editorial, lugar de publicación y año de publicación.", ["Completa: autor, título, editorial, lugar de publicación y…", "Año de publicación", ["Número de capítulos", "Nombre del lector", "Precio del libro"]], "La ficha bibliográfica tiene 5 datos.", "La ficha bibliográfica tiene solo 2 datos."],
  ["ficha", "En un libro dice “Editorial Santillana”. ¿Qué dato es?", "La editorial", ["El autor", "El título", "El año"], "Santillana es la editorial: la empresa que publica el libro.", ["“Tegucigalpa, Honduras” en una ficha es el…", "Lugar de publicación", ["Autor", "Título del libro", "Año de publicación"]], "El año de publicación es uno de los datos de la ficha.", "El personaje principal es un dato de la ficha bibliográfica."],
  ["resumen", "¿Qué es un resumen?", "Un texto breve con las ideas más importantes de una lectura, con nuestras propias palabras", ["Una tarjeta con autor, título y editorial", "Un dibujo con cuadros, líneas y flechas", "Una obra con conocimientos de muchos temas"], "El resumen es un texto breve con las ideas más importantes, escrito con nuestras propias palabras.", ["“Texto breve con las ideas más importantes, con nuestras propias palabras.” ¿Qué es?", "Resumen", ["Ficha bibliográfica", "Diccionario", "Esquema"]], "Un resumen es un texto breve.", "Un resumen es más largo que el texto original."],
  ["resumen", "¿Con qué palabras se escribe un resumen?", "Con nuestras propias palabras", ["Copiando todo el texto", "Solo con palabras de enlace", "Solo con números"], "El resumen se escribe con nuestras propias palabras.", ["Para hacer un resumen debo…", "Escribir las ideas con mis propias palabras", ["Copiar el libro completo", "Dibujar flechas solamente", "Buscar palabras en orden alfabético"]], "El resumen se escribe con nuestras propias palabras.", "El resumen se hace copiando el texto exacto."],
  ["resumen", "¿Un resumen incluye detalles innecesarios?", "No, solo las ideas principales", ["Sí, todos los detalles", "Sí, y cambia el sentido", "Solo incluye el título"], "El resumen contiene las ideas principales y no incluye detalles innecesarios.", ["¿Qué lleva un resumen?", "Las ideas principales", ["Todos los detalles", "Solo el nombre del autor", "Noticias del día"]], "El resumen contiene las ideas principales.", "El resumen incluye todos los detalles, hasta los que no importan."],
  ["resumen", "¿Cuál es una característica del resumen?", "Es corto y claro", ["Es largo y confuso", "Cambia el sentido del texto", "Usa cuadros y flechas"], "El resumen es corto, claro y respeta el sentido del texto original.", ["El resumen ___ el sentido del texto original.", "Respeta", ["Cambia", "Borra", "Inventa"]], "El resumen respeta el sentido del texto original.", "El resumen cambia el sentido del texto original."],
  ["org", "¿Qué es un esquema?", "Una forma de organizar información breve y ordenada, con palabras claves, llaves, números o viñetas", ["Un texto que cuenta hechos de personajes", "Una tarjeta con los datos de un libro", "Un medio para enviar mensajes"], "El esquema organiza la información de forma breve y ordenada, con palabras claves, llaves, números o viñetas.", ["“Organiza la información con llaves, números o viñetas.” ¿Qué es?", "Esquema", ["Resumen", "Texto narrativo", "Diccionario"]], "El esquema usa palabras claves, llaves, números o viñetas.", "El esquema es un cuento con personajes."],
  ["org", "¿Para qué sirve un esquema?", "Facilita el estudio y destaca lo más importante", ["Para ver películas", "Para contar chistes", "Para escribir cartas"], "El esquema resume la información, presenta las ideas en orden, facilita el estudio y destaca lo más importante.", ["Un esquema presenta las ideas…", "En orden", ["Desordenadas", "Escondidas", "Repetidas"]], "El esquema presenta las ideas en orden.", "El esquema pone las ideas desordenadas."],
  ["org", "¿Qué es un mapa conceptual?", "Una representación gráfica que organiza las ideas de un tema y las relaciona con líneas y palabras de enlace", ["Un texto breve con nuestras palabras", "Una tarjeta con autor y editorial", "Un libro con palabras en orden alfabético"], "El mapa conceptual es una representación gráfica: organiza las ideas principales de un tema y las relaciona con líneas y palabras de enlace.", ["“Usa cuadros, líneas y flechas para relacionar ideas.” ¿Qué es?", "Mapa conceptual", ["Resumen", "Ficha bibliográfica", "Periódico"]], "El mapa conceptual es una representación gráfica.", "El mapa conceptual es un mapa de las calles de la ciudad."],
  ["org", "¿Qué utiliza un mapa conceptual?", "Cuadros, líneas y flechas", ["Solo párrafos largos", "Personajes y diálogos", "Canciones"], "El mapa conceptual utiliza cuadros, líneas, flechas y palabras claves.", ["Las ideas del mapa conceptual se unen con…", "Líneas y palabras de enlace", ["Pegamento", "Orden alfabético", "El año de publicación"]], "El mapa conceptual utiliza cuadros, líneas y flechas.", "El mapa conceptual no usa líneas ni flechas."],
  ["org", "Un mapa conceptual presenta…", "Un tema principal con ideas principales y secundarias", ["Solo el nombre del autor", "Una historia con personajes", "Todas las palabras de un idioma"], "El mapa conceptual presenta un tema principal y contiene ideas principales y secundarias, conectadas de forma ordenada.", ["En un mapa conceptual las ideas se conectan de forma…", "Ordenada", ["Desordenada", "Secreta", "Al azar"]], "En el mapa conceptual las ideas se conectan de forma ordenada.", "El mapa conceptual no tiene un tema principal."],
  ["lectura", "¿Qué es la lectura?", "El proceso de comprender e interpretar un texto escrito", ["Copiar un texto sin entenderlo", "Organizar ideas con llaves", "Ver televisión"], "La lectura es el proceso de comprender e interpretar un texto escrito.", ["Leer es…", "Comprender e interpretar un texto", ["Solo mirar las letras", "Dibujar flechas", "Escuchar la radio"]], "Leer es comprender e interpretar un texto escrito.", "Leer es solo mirar las letras sin entender."],
  ["lectura", "¿Para qué leemos?", "Para obtener información, aprender o disfrutar", ["Solo para hacer tareas", "Para ordenar palabras", "Para cansarnos"], "Leemos para obtener información, aprender o disfrutar.", ["¿Cuál es un motivo para leer?", "Disfrutar", ["Aburrirse", "Dormir", "Olvidar"]], "Podemos leer para aprender o para disfrutar.", "Solo se lee para hacer tareas."],
  ["lectura", "¿Qué son los textos narrativos?", "Textos que cuentan hechos reales o imaginarios que les pasan a personajes en un lugar y tiempo", ["Textos que explican qué significan las palabras", "Tarjetas con los datos de un libro", "Dibujos con flechas"], "Los textos narrativos cuentan hechos reales o imaginarios que les suceden a personajes en un lugar y tiempo determinados.", ["Un cuento con personajes, lugar y tiempo es un…", "Texto narrativo", ["Diccionario", "Esquema", "Folleto"]], "Los textos narrativos tienen personajes.", "Los textos narrativos no tienen personajes."],
  ["lectura", "Los textos narrativos cuentan hechos…", "Reales o imaginarios", ["Solo reales", "Solo imaginarios", "Solo de ciencia"], "Los textos narrativos pueden contar hechos reales o imaginarios.", ["En un texto narrativo, los hechos pasan en un…", "Lugar y tiempo determinados", ["Diccionario", "Mapa de calles", "Programa de radio"]], "Un texto narrativo puede contar hechos imaginarios.", "Un texto narrativo solo puede contar hechos reales."],
  ["lectura", "¿Qué es el diccionario?", "Un libro de consulta con palabras ordenadas alfabéticamente que explica sus significados", ["Una obra con conocimientos de muchos temas", "Un texto con personajes", "Un medio sonoro"], "El diccionario tiene las palabras de un idioma ordenadas alfabéticamente y explica sus significados.", ["Quieres saber qué significa una palabra. ¿Qué usas?", "El diccionario", ["La enciclopedia", "Un folleto", "La radio"]], "En el diccionario las palabras están en orden alfabético.", "El diccionario cuenta cuentos con personajes."],
  ["lectura", "¿Qué es la enciclopedia?", "Una obra de consulta que reúne información y conocimientos sobre diferentes temas", ["Un libro que solo explica palabras", "Una tarjeta con autor y editorial", "Un texto breve con nuestras palabras"], "La enciclopedia reúne información y conocimientos sobre diferentes temas.", ["Quieres información sobre animales, planetas y países. ¿Qué usas?", "La enciclopedia", ["El diccionario", "Una ficha bibliográfica", "Un resumen"]], "La enciclopedia tiene información sobre muchos temas.", "La enciclopedia solo habla de un tema."],
  ["medios", "¿Qué son los medios de comunicación?", "Herramientas que permiten transmitir información, noticias, ideas y mensajes entre las personas", ["Libros con palabras en orden alfabético", "Tarjetas con los datos de un libro", "Textos con personajes"], "Los medios de comunicación son herramientas para transmitir información, noticias, ideas y mensajes entre las personas.", ["La televisión, la radio e internet son…", "Medios de comunicación", ["Fichas bibliográficas", "Mapas conceptuales", "Textos narrativos"]], "Los medios de comunicación transmiten noticias e ideas.", "Los medios de comunicación no sirven para informar."],
  ["medios", "¿Cuáles son los tipos de medios de la guía?", "Impresos, audiovisuales, sonoros y digitales", ["Buenos y malos", "Grandes y pequeños", "Solo la radio"], "Son 4 tipos: impresos, audiovisuales, sonoros y digitales.", ["¿Cuántos tipos de medios de comunicación hay en la guía?", "4", ["2", "3", "6"]], "Los medios sonoros son un tipo de medio de comunicación.", "Solo existe un tipo de medio de comunicación."],
  ["medios", "¿Cuál es una importancia de los medios?", "Comunican a personas que están lejos", ["Ordenan palabras alfabéticamente", "Usan llaves y viñetas", "Tienen autor y editorial"], "Los medios informan, permiten aprender, comunican a personas que están lejos, entretienen y ayudan a compartir conocimientos.", ["¿Cuál NO es una importancia de los medios?", "Hacen que no tengamos que estudiar", ["Informan sobre acontecimientos", "Permiten aprender", "Entretienen"]], "Los medios de comunicación nos entretienen.", "Los medios de comunicación no nos ayudan a aprender."],
];

const TYPES = ["impreso", "audiovisual", "sonoro", "digital"];
const MEDIOS: [string, string][] = [
  ["el periódico", "impreso"], ["la revista", "impreso"], ["el libro", "impreso"], ["el folleto", "impreso"],
  ["la televisión", "audiovisual"], ["el cine", "audiovisual"],
  ["la radio", "sonoro"], ["una grabación de audio", "sonoro"],
  ["internet", "digital"], ["el correo electrónico", "digital"], ["una red social", "digital"], ["una página web", "digital"],
];
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

const CONCEPTS: C[] = [
  ...RAW.map((r: Raw, i: number): C => ({ id: i, u: r[0], q: r[1], a: r[2], w: r[3], e: r[4], alt: r[5], vt: r[6], vf: r[7] })),
  ...MEDIOS.map(([m, t]: [string, string], i: number): C => {
    const others = TYPES.filter((x: string) => x !== t);
    const otherMedia = others.map((o: string) => cap(MEDIOS.filter((p: [string, string]) => p[1] === o)[i % 2][0]));
    return {
      id: 100 + i,
      u: "medios",
      q: `¿Qué tipo de medio es ${m}?`,
      a: `Medio ${t}`,
      w: others.map((o: string) => `Medio ${o}`),
      e: `${cap(m)} es un medio ${t}.`,
      alt: [`¿Cuál de estos es un medio ${t}?`, cap(m), otherMedia],
      vt: `${cap(m)} es un medio ${t}.`,
      vf: `${cap(m)} es un medio ${others[i % 3]}.`,
    };
  }),
];
const byId = (id: number): C => CONCEPTS.find((c: C) => c.id === id) as C;

let KEY = 0;
function makeItem(c: C, f: F, retry: boolean): Item {
  KEY += 1;
  const base = { cid: c.id, f, k: KEY, retry, hint: "" };
  if (f === "easy") return { ...base, label: "¡Fácil! Lee la pista", q: c.q, opts: shuffle([c.a, c.w[0]]), a: c.a, hint: c.e };
  if (f === "vt") return { ...base, label: "¿Verdadero o falso?", q: c.vt, opts: ["Verdadero", "Falso"], a: "Verdadero" };
  if (f === "vf") return { ...base, label: "¿Verdadero o falso?", q: c.vf, opts: ["Verdadero", "Falso"], a: "Falso" };
  if (f === "alt") return { ...base, label: "Elige la respuesta", q: c.alt[0], opts: shuffle([c.alt[1], ...c.alt[2]]), a: c.alt[1] };
  return { ...base, label: "Elige la respuesta correcta", q: c.q, opts: shuffle([c.a, ...c.w]), a: c.a };
}
function formFor(m: number): F {
  if (m <= 0) return "easy";
  if (m === 1) return Math.random() < 0.5 ? "vt" : "vf";
  if (m === 2) return "alt";
  return Math.random() < 0.7 ? "mc" : "alt";
}
const REASK: Record<F, F> = { mc: "alt", alt: "mc", vt: "vf", vf: "vt", easy: "vt" };

const EXAM_N = 20;
const EXAM_XP = 20;
// 20 preguntas: 4 por cada uno de los 5 temas, conceptos sin repetir, solo selección múltiple de 4 opciones (forma mc o alt).
function buildExam(): ExamQ[] {
  const out: ExamQ[] = [];
  for (const t of TOPICS) {
    const pool = shuffle(CONCEPTS.filter((c: C) => c.u === t.id)).slice(0, EXAM_N / TOPICS.length);
    for (const c of pool) {
      if (Math.random() < 0.5) out.push({ cid: c.id, u: c.u, q: c.q, opts: shuffle([c.a, ...c.w]), a: c.a, e: c.e });
      else out.push({ cid: c.id, u: c.u, q: c.alt[0], opts: shuffle([c.alt[1], ...c.alt[2]]), a: c.alt[1], e: c.e });
    }
  }
  return shuffle(out);
}

const STORE = "esp5-progreso-v1";
function load(): Saved {
  try {
    const raw = window.localStorage.getItem(STORE);
    if (raw) return JSON.parse(raw) as Saved;
  } catch (_e) {
    // sin almacenamiento
  }
  return { xp: 0, mastery: {}, misses: {} };
}

function Mascot({ mood, size }: { mood: Mood; size: number }) {
  const eye = INK;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <polygon points="26,40 34,10 50,32" fill={PURPLE_D} />
      <polygon points="94,40 86,10 70,32" fill={PURPLE_D} />
      <ellipse cx="60" cy="68" rx="44" ry="42" fill={PURPLE} />
      <ellipse cx="60" cy="84" rx="27" ry="22" fill="#EFE6FF" />
      <ellipse cx="48" cy="111" rx="8" ry="4" fill="#FFB020" />
      <ellipse cx="72" cy="111" rx="8" ry="4" fill="#FFB020" />
      <circle cx="43" cy="56" r="14" fill="#FFFFFF" />
      <circle cx="77" cy="56" r="14" fill="#FFFFFF" />
      {mood === "happy" ? (
        <g fill="none" stroke={eye} strokeWidth="4" strokeLinecap="round">
          <path d="M34 59 Q43 47 52 59" />
          <path d="M68 59 Q77 47 86 59" />
        </g>
      ) : (
        <g>
          <circle cx="44" cy={mood === "sad" ? 60 : 57} r="7.5" fill={eye} />
          <circle cx="76" cy={mood === "sad" ? 60 : 57} r="7.5" fill={eye} />
          <circle cx="47" cy={mood === "sad" ? 57 : 54} r="2.6" fill="#FFFFFF" />
          <circle cx="79" cy={mood === "sad" ? 57 : 54} r="2.6" fill="#FFFFFF" />
        </g>
      )}
      {mood === "sad" && (
        <g>
          <path d="M31 40 L52 46" stroke={eye} strokeWidth="3" strokeLinecap="round" />
          <path d="M89 40 L68 46" stroke={eye} strokeWidth="3" strokeLinecap="round" />
          <path d="M30 70 Q27 78 30 81 Q34 78 30 70z" fill="#5CC8FF" />
        </g>
      )}
      <polygon points="54,67 66,67 60,76" fill="#FFB020" />
      <ellipse cx="31" cy="73" rx="6.5" ry="3.8" fill="#FF8FC8" opacity="0.85" />
      <ellipse cx="89" cy="73" rx="6.5" ry="3.8" fill="#FF8FC8" opacity="0.85" />
    </svg>
  );
}

function Face({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <ellipse cx={cx - 11} cy={cy} rx="3.6" ry="4.6" fill={INK} />
      <ellipse cx={cx + 11} cy={cy} rx="3.6" ry="4.6" fill={INK} />
      <circle cx={cx - 10} cy={cy - 2} r="1.3" fill="#FFFFFF" />
      <circle cx={cx + 12} cy={cy - 2} r="1.3" fill="#FFFFFF" />
      <ellipse cx={cx - 19} cy={cy + 7} rx="5" ry="3" fill="#FF8FC8" opacity="0.9" />
      <ellipse cx={cx + 19} cy={cy + 7} rx="5" ry="3" fill="#FF8FC8" opacity="0.9" />
      <path d={`M${cx - 4} ${cy + 6} Q${cx} ${cy + 11} ${cx + 4} ${cy + 6}`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function TopicIcon({ u, size }: { u: string; size: number }) {
  const t = TOPICS.find((x: { id: string }) => x.id === u) || TOPICS[0];
  const c = t.color;
  const d = t.dark;
  let shape;
  if (u === "ficha") {
    shape = (
      <g>
        <rect x="12" y="24" width="76" height="56" rx="10" fill={d} />
        <rect x="12" y="20" width="76" height="56" rx="10" fill={c} />
        <rect x="22" y="28" width="30" height="5" rx="2.5" fill="#FFFFFF" opacity="0.7" />
      </g>
    );
  } else if (u === "resumen") {
    shape = (
      <g>
        <path d="M24 12 H64 L80 28 V86 Q80 90 76 90 H24 Q20 90 20 86 V16 Q20 12 24 12z" fill={c} />
        <path d="M64 12 V28 H80z" fill={d} />
      </g>
    );
  } else if (u === "org") {
    shape = (
      <g fill={c}>
        <circle cx="34" cy="58" r="20" />
        <circle cx="56" cy="44" r="24" />
        <circle cx="74" cy="60" r="17" />
        <rect x="18" y="58" width="70" height="20" rx="10" />
      </g>
    );
  } else if (u === "lectura") {
    shape = (
      <g>
        <path d="M10 26 Q30 18 50 28 Q70 18 90 26 V80 Q70 72 50 82 Q30 72 10 80z" fill={c} />
        <path d="M50 28 V82" stroke={d} strokeWidth="3" />
      </g>
    );
  } else {
    shape = (
      <g>
        <path d="M38 14 L50 28 L62 14" fill="none" stroke={d} strokeWidth="4" strokeLinecap="round" />
        <rect x="12" y="28" width="76" height="56" rx="14" fill={c} />
        <rect x="20" y="36" width="60" height="40" rx="9" fill="#FFFFFF" opacity="0.45" />
      </g>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {shape}
      <Face cx={50} cy={u === "ficha" ? 50 : u === "org" ? 60 : 56} />
    </svg>
  );
}

const CHEERS = ["¡Bien hecho!", "¡Eres genial!", "¡Súper!", "¡Lo lograste!", "¡Increíble!", "¡Wow, qué lista!"];
const OOPS = ["¡Casi! Te la pregunto de otra forma.", "No pasa nada, ¡tú puedes!", "¡Ánimo! Ya mismo la repasamos."];
const CONFETTI = ["#FFC800", "#FF7AC6", "#1CB0F6", "#58CC02", "#FF9600", "#8E5BFF"];

export default function App() {
  // Standalone build: rounded font instead of the canvas theme font.
  const font = '"Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const [saved, setSaved] = useState<Saved>(() => load());
  const [screen, setScreen] = useState<Screen>("home");
  const [lessonName, setLessonName] = useState<string>("");
  const [lessonKey, setLessonKey] = useState<string>("all");
  const [queue, setQueue] = useState<Item[]>([]);
  const [idx, setIdx] = useState<number>(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [right, setRight] = useState<number>(0);
  const [wrong, setWrong] = useState<number>(0);
  const [gained, setGained] = useState<number>(0);
  const [cheer, setCheer] = useState<string>("");
  const [missed, setMissed] = useState<number[]>([]);
  const [exam, setExam] = useState<ExamQ[]>([]);
  const [exIdx, setExIdx] = useState<number>(0);
  const [exAns, setExAns] = useState<(string | null)[]>([]);
  const [exModal, setExModal] = useState<ExamModal>("none");
  const [showRight, setShowRight] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE, JSON.stringify(saved));
    } catch (_e) {
      // sin almacenamiento
    }
  }, [saved]);

  const m = (id: number): number => saved.mastery[id] || 0;

  const startExam = () => {
    const qs = buildExam();
    setExam(qs);
    setExIdx(0);
    setExAns(qs.map(() => null));
    setExModal("none");
    setShowRight(false);
    setScreen("exam");
    window.scrollTo(0, 0);
  };

  const finishExam = () => {
    const misses = { ...saved.misses };
    const mastery = { ...saved.mastery };
    exam.forEach((q: ExamQ, i: number) => {
      if (exAns[i] !== q.a) {
        misses[q.cid] = (misses[q.cid] || 0) + 1;
        mastery[q.cid] = Math.max(0, (mastery[q.cid] || 0) - 1);
      }
    });
    setSaved({ ...saved, xp: saved.xp + EXAM_XP, misses, mastery });
    setExModal("none");
    setScreen("examEnd");
    window.scrollTo(0, 0);
  };

  const start = (key: string, name: string) => {
    let pool = CONCEPTS;
    if (key === "weak") pool = CONCEPTS.filter((c: C) => (saved.misses[c.id] || 0) > 0 && m(c.id) < 4);
    else if (key !== "all") pool = CONCEPTS.filter((c: C) => c.u === key);
    if (pool.length === 0) pool = CONCEPTS;
    const pickN = key === "all" ? 6 : Math.min(7, pool.length);
    const chosen = shuffle(pool)
      .sort((x: C, y: C) => m(x.id) - m(y.id))
      .slice(0, pickN);
    const pass1 = chosen.map((c: C) => makeItem(c, formFor(m(c.id)), false));
    const pass2 = shuffle(chosen).map((c: C) => makeItem(c, formFor(m(c.id) + 1), false));
    setQueue([...pass1, ...pass2]);
    setLessonKey(key);
    setLessonName(name);
    setIdx(0);
    setPicked(null);
    setStreak(0);
    setBestStreak(0);
    setRight(0);
    setWrong(0);
    setGained(0);
    setMissed([]);
    setScreen("play");
  };

  const item: Item | undefined = queue[idx];

  const choose = (opt: string) => {
    if (picked !== null || !item) return;
    setPicked(opt);
    const c = byId(item.cid);
    const cur = m(c.id);
    if (opt === item.a) {
      const s = streak + 1;
      setStreak(s);
      if (s > bestStreak) setBestStreak(s);
      setRight(right + 1);
      const pts = s >= 5 ? 15 : 10;
      setGained(gained + pts);
      setCheer(s >= 3 ? `¡Racha de ${s}! ${CHEERS[s % CHEERS.length]}` : CHEERS[Math.floor(Math.random() * CHEERS.length)]);
      setSaved({ ...saved, xp: saved.xp + pts, mastery: { ...saved.mastery, [c.id]: Math.min(4, cur + 1) } });
    } else {
      setStreak(0);
      setWrong(wrong + 1);
      setCheer(OOPS[Math.floor(Math.random() * OOPS.length)]);
      if (!missed.includes(c.id)) setMissed([...missed, c.id]);
      setSaved({
        ...saved,
        mastery: { ...saved.mastery, [c.id]: Math.max(0, cur - 1) },
        misses: { ...saved.misses, [c.id]: (saved.misses[c.id] || 0) + 1 },
      });
      const q = queue.slice();
      const easy = makeItem(c, item.f === "easy" ? "vt" : "easy", true);
      const again = makeItem(c, REASK[item.f], true);
      q.splice(Math.min(idx + 2, q.length), 0, easy);
      q.splice(Math.min(idx + 5, q.length), 0, again);
      setQueue(q);
    }
  };

  const next = () => {
    if (idx + 1 >= queue.length) {
      setScreen("end");
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
  };

  const styles = (
    <style>{`
      @keyframes bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
      @keyframes pop { 0% { transform: translateY(30px); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
      @keyframes fall { 0% { transform: translateY(-20px) rotate(0deg); opacity: 1 } 100% { transform: translateY(520px) rotate(540deg); opacity: 0 } }
      @keyframes shake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
      .esp-btn:active { transform: translateY(2px); }
    `}</style>
  );

  const page = {
    fontFamily: font,
    color: INK,
    background: BG,
    minHeight: "100vh",
    boxSizing: "border-box" as const,
    padding: "18px 16px 140px",
  };
  const inner = { maxWidth: 540, margin: "0 auto", position: "relative" as const };
  const bigBtn = (bg: string, dark: string) => ({
    width: "100%",
    padding: "15px 16px",
    borderRadius: 16,
    border: "none",
    borderBottom: `5px solid ${dark}`,
    background: bg,
    color: "#FFFFFF",
    fontFamily: font,
    fontSize: 18,
    fontWeight: 800,
    letterSpacing: "0.02em",
    cursor: "pointer",
  });

  const topicStars = (u: string): number => {
    const cs = CONCEPTS.filter((c: C) => c.u === u);
    const avg = cs.reduce((s: number, c: C) => s + m(c.id), 0) / (cs.length * 4);
    return Math.round(avg * 3);
  };
  const weakCount = CONCEPTS.filter((c: C) => (saved.misses[c.id] || 0) > 0 && m(c.id) < 4).length;

  if (screen === "home") {
    return (
      <div style={page}>
        {styles}
        <div style={inner}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 800 }}>
            <span style={{ color: PURPLE }}>Español 5to</span>
            <span style={{ background: "#FFF4CC", color: "#B07D00", padding: "6px 12px", borderRadius: 999 }}>★ {saved.xp} XP</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "14px 0 18px" }}>
            <div style={{ animation: "bob 2.4s ease-in-out infinite" }}>
              <Mascot mood="happy" size={110} />
            </div>
            <div style={{ background: "#FFFFFF", borderRadius: 18, padding: "12px 14px", border: "2px solid #E6DCFA", fontSize: 16, fontWeight: 700, lineHeight: "22px" }}>
              ¡Hola! Soy Lulú. ¡Vamos a estudiar para el examen de Español!
            </div>
          </div>
          <button className="esp-btn" style={bigBtn(PURPLE, PURPLE_D)} onClick={() => start("all", "Lección de todo")}>
            ¡EMPEZAR LECCIÓN!
          </button>
          <div style={{ marginTop: 12 }}>
            <button className="esp-btn" style={{ ...bigBtn("#FFC800", "#E0A800"), color: INK }} onClick={startExam}>
              MODO EXAMEN
            </button>
            <div style={{ textAlign: "center", fontSize: 13, color: INK2, fontWeight: 700, marginTop: 6 }}>20 preguntas de selección múltiple</div>
          </div>
          {weakCount > 0 && (
            <div style={{ marginTop: 12 }}>
              <button className="esp-btn" style={bigBtn("#FF7AC6", "#E05AA8")} onClick={() => start("weak", "Repasar errores")}>
                REPASAR MIS ERRORES ({weakCount})
              </button>
            </div>
          )}
          <div style={{ fontSize: 14, color: INK2, fontWeight: 800, margin: "26px 0 12px", letterSpacing: "0.06em" }}>TEMAS DE LA GUÍA</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {TOPICS.map((t: { id: string; name: string; color: string; dark: string }) => {
              const stars = topicStars(t.id);
              return (
                <button
                  key={t.id}
                  className="esp-btn"
                  onClick={() => start(t.id, t.name)}
                  style={{
                    background: "#FFFFFF",
                    border: `2px solid ${t.color}`,
                    borderBottom: `6px solid ${t.dark}`,
                    borderRadius: 20,
                    padding: "12px 8px",
                    cursor: "pointer",
                    fontFamily: font,
                    color: INK,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <TopicIcon u={t.id} size={68} />
                  <div style={{ fontWeight: 800, fontSize: 14, lineHeight: "18px", textAlign: "center" }}>{t.name}</div>
                  <div style={{ fontSize: 18, letterSpacing: 2 }}>
                    {[0, 1, 2].map((i: number) => (
                      <span key={i} style={{ color: i < stars ? "#FFC800" : "#E2D9F0" }}>★</span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 13, color: INK2, marginTop: 20, lineHeight: "19px" }}>
            Si te equivocas, Lulú te da una pista y te la vuelve a preguntar de otra forma. ¡Gana estrellas en cada tema!
          </div>
        </div>
      </div>
    );
  }

  if (screen === "exam" || screen === "examEnd") {
    const modal = (title: string, body: string, yes: string, no: string, onYes: () => void, onNo: () => void) => (
      <div
        role="dialog"
        aria-modal="true"
        style={{ position: "fixed", inset: 0, background: "rgba(60,42,85,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 10 }}
      >
        <div style={{ background: "#FFFFFF", borderRadius: 22, padding: "22px 18px", maxWidth: 380, width: "100%", textAlign: "center", border: "2px solid #E6DCFA", animation: "pop 200ms ease-out" }}>
          <Mascot mood="normal" size={80} />
          <div style={{ fontSize: 21, fontWeight: 900, color: INK, marginTop: 6 }}>{title}</div>
          <div style={{ fontSize: 15, color: INK2, fontWeight: 700, marginTop: 6, lineHeight: "21px" }}>{body}</div>
          <div style={{ height: 16 }} />
          <button className="esp-btn" style={bigBtn(PURPLE, PURPLE_D)} onClick={onNo}>
            {no}
          </button>
          <div style={{ height: 10 }} />
          <button className="esp-btn" style={{ ...bigBtn("#FFFFFF", "#E2D9F0"), color: INK2, border: "2px solid #E2D9F0" }} onClick={onYes}>
            {yes}
          </button>
        </div>
      </div>
    );

    if (screen === "exam") {
      const q = exam[exIdx];
      if (!q) return <div style={page} />;
      const sel = exAns[exIdx];
      const last = exIdx === exam.length - 1;
      const blank = exAns.filter((a: string | null) => a === null).length;
      const pick = (o: string) => {
        const a = exAns.slice();
        a[exIdx] = o;
        setExAns(a);
      };
      const go = (i: number) => {
        setExIdx(i);
        window.scrollTo(0, 0);
      };
      const trySubmit = () => {
        if (blank > 0) setExModal("blank");
        else finishExam();
      };
      const navBtn = (bg: string, dark: string, disabled: boolean) => ({
        ...bigBtn(bg, dark),
        fontSize: 16,
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "default" : "pointer",
      });
      return (
        <div style={{ ...page, paddingBottom: 40 }}>
          {styles}
          <div style={inner}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                onClick={() => setExModal("exit")}
                aria-label="Salir del examen"
                style={{ border: "none", background: "transparent", color: INK2, fontSize: 28, cursor: "pointer", padding: 0, fontFamily: font, lineHeight: 1 }}
              >
                ×
              </button>
              <div style={{ flex: 1, height: 16, borderRadius: 999, background: "#E6DCFA", overflow: "hidden" }}>
                <div style={{ width: ((exIdx + 1) / exam.length) * 100 + "%", height: "100%", background: PURPLE, borderRadius: 999, transition: "width 400ms ease" }} />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0 6px" }}>
              <span style={{ fontWeight: 900, fontSize: 18, color: PURPLE }}>
                Pregunta {exIdx + 1} de {exam.length}
              </span>
              <span style={{ fontWeight: 800, fontSize: 13, background: "#FFC800", color: INK, padding: "4px 10px", borderRadius: 999 }}>Modo examen</span>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, margin: "10px 0 16px" }}>
              <div style={{ flexShrink: 0 }}>
                <Mascot mood="normal" size={84} />
              </div>
              <div data-exam-q style={{ background: "#FFFFFF", border: "2px solid #E6DCFA", borderRadius: 18, padding: "12px 14px", fontSize: 20, fontWeight: 800, lineHeight: "27px", flex: 1 }}>
                {q.q}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {q.opts.map((o: string) => {
                const on = sel === o;
                return (
                  <button
                    key={o}
                    className="esp-btn"
                    data-exam-opt
                    onClick={() => pick(o)}
                    aria-pressed={on}
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      borderRadius: 18,
                      border: "2px solid " + (on ? PURPLE : "#E2D9F0"),
                      borderBottom: "5px solid " + (on ? PURPLE_D : "#D2C6E6"),
                      background: on ? "#EFE6FF" : "#FFFFFF",
                      color: on ? PURPLE_D : INK,
                      fontFamily: font,
                      fontSize: 16,
                      fontWeight: 700,
                      textAlign: "left",
                      lineHeight: "22px",
                      cursor: "pointer",
                    }}
                  >
                    {o}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
              <button
                className="esp-btn"
                disabled={exIdx === 0}
                style={{ ...navBtn("#FFFFFF", "#D2C6E6", exIdx === 0), color: INK, border: "2px solid #E2D9F0", flex: 1 }}
                onClick={() => exIdx > 0 && go(exIdx - 1)}
              >
                Anterior
              </button>
              {last ? (
                <button className="esp-btn" style={{ ...navBtn(GREEN, GREEN_D, false), flex: 1.4 }} onClick={trySubmit}>
                  Entregar examen
                </button>
              ) : (
                <button className="esp-btn" style={{ ...navBtn(PURPLE, PURPLE_D, false), flex: 1 }} onClick={() => go(exIdx + 1)}>
                  Siguiente
                </button>
              )}
            </div>
            <div style={{ textAlign: "center", fontSize: 13, color: INK2, fontWeight: 700, marginTop: 14 }}>
              Respondidas: {exam.length - blank} de {exam.length}
            </div>
          </div>

          {exModal === "exit" &&
            modal(
              "¿Salir del examen?",
              "Si sales, se pierden tus respuestas de este examen.",
              "Salir",
              "Seguir en el examen",
              () => {
                setExModal("none");
                setScreen("home");
              },
              () => setExModal("none"),
            )}
          {exModal === "blank" &&
            modal(
              blank === 1 ? "Tienes 1 pregunta sin responder" : "Tienes " + blank + " preguntas sin responder",
              "Las preguntas sin responder cuentan como incorrectas. ¿Quieres entregar el examen?",
              "Entregar de todos modos",
              "Volver al examen",
              finishExam,
              () => setExModal("none"),
            )}
        </div>
      );
    }

    const correct = exam.filter((q: ExamQ, i: number) => exAns[i] === q.a).length;
    const grade = Math.round((correct / EXAM_N) * 100);
    const msg = grade >= 90 ? "¡Excelente!" : grade >= 70 ? "¡Muy bien!" : grade >= 50 ? "¡Sigue practicando!" : "¡Vamos a repasar juntos!";
    const good = grade >= 70;
    const wrongIdx = exam.map((_q: ExamQ, i: number) => i).filter((i: number) => exAns[i] !== exam[i].a);
    const rightIdx = exam.map((_q: ExamQ, i: number) => i).filter((i: number) => exAns[i] === exam[i].a);
    const card = (i: number, ok: boolean) => {
      const q = exam[i];
      const t = TOPICS.find((x: { id: string }) => x.id === q.u) || TOPICS[0];
      return (
        <div key={i} data-review={ok ? "right" : "wrong"} style={{ background: "#FFFFFF", borderRadius: 18, padding: "12px 14px", border: "2px solid #E6DCFA", marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 800, color: INK2, marginBottom: 4 }}>
            <span>Pregunta {i + 1}</span>
            <span style={{ color: t.dark }}>{t.name}</span>
          </div>
          <div style={{ fontWeight: 800, fontSize: 16, lineHeight: "22px" }}>{q.q}</div>
          {ok ? (
            <div style={{ marginTop: 6, fontWeight: 800, color: "#2F7A00" }}>✓ {q.a}</div>
          ) : (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontWeight: 800, color: "#D12A2A" }}>{exAns[i] === null ? "✗ Sin responder" : "✗ Tu respuesta: " + exAns[i]}</div>
              <div style={{ fontWeight: 800, color: "#2F7A00", marginTop: 2 }}>✓ Respuesta correcta: {q.a}</div>
              <div style={{ marginTop: 6, fontSize: 14, lineHeight: "20px", color: INK2 }}>{q.e}</div>
            </div>
          )}
        </div>
      );
    };
    return (
      <div style={page}>
        {styles}
        {good && (
          <div data-confetti style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
            {Array.from({ length: 36 }).map((_x: unknown, i: number) => (
              <span
                key={i}
                style={{
                  position: "absolute",
                  top: -20,
                  left: ((i * 37) % 100) + "%",
                  width: 10,
                  height: 14,
                  borderRadius: 3,
                  background: CONFETTI[i % CONFETTI.length],
                  animation: "fall " + (1.6 + (i % 5) * 0.3) + "s ease-in " + (i % 7) * 0.15 + "s forwards",
                }}
              />
            ))}
          </div>
        )}
        <div style={{ ...inner, textAlign: "center" }}>
          <div style={{ animation: "bob 2s ease-in-out infinite", display: "inline-block", marginTop: 10 }}>
            <Mascot mood={good ? "happy" : "normal"} size={130} />
          </div>
          <div data-grade={grade} style={{ fontSize: 56, fontWeight: 900, color: good ? GREEN_D : grade >= 50 ? "#FF9600" : RED, lineHeight: 1.1, marginTop: 4 }}>
            {grade}/100
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: "#FFB000", marginTop: 4 }}>{msg}</div>
          <div style={{ color: INK2, fontWeight: 800, marginTop: 6, fontSize: 17 }}>
            Aciertos: {correct} de {EXAM_N}
          </div>
          <div style={{ color: INK2, fontWeight: 700, marginTop: 2, fontSize: 13 }}>+{EXAM_XP} XP por terminar el examen</div>

          <div style={{ textAlign: "left", marginTop: 22 }}>
            <div style={{ fontWeight: 900, color: PURPLE, fontSize: 20, marginBottom: 10 }}>Revisión</div>
            {wrongIdx.length === 0 && <div style={{ fontWeight: 700, color: INK2, marginBottom: 10 }}>¡Todas correctas! 🎉</div>}
            {wrongIdx.map((i: number) => card(i, false))}
            {rightIdx.length > 0 && (
              <button
                className="esp-btn"
                onClick={() => setShowRight(!showRight)}
                style={{ ...bigBtn("#FFFFFF", "#D2C6E6"), color: PURPLE, border: "2px solid #E2D9F0", fontSize: 16, marginBottom: 10 }}
              >
                {showRight ? "Ocultar las que acerté" : "Ver las que acerté (" + rightIdx.length + ")"}
              </button>
            )}
            {showRight && rightIdx.map((i: number) => card(i, true))}
          </div>

          <div style={{ height: 12 }} />
          {wrongIdx.length > 0 && (
            <>
              <button className="esp-btn" style={bigBtn("#FF7AC6", "#E05AA8")} onClick={() => start("weak", "Repasar errores")}>
                Repasar mis errores
              </button>
              <div style={{ height: 12 }} />
            </>
          )}
          <button className="esp-btn" style={{ ...bigBtn("#FFC800", "#E0A800"), color: INK }} onClick={startExam}>
            Nuevo examen
          </button>
          <div style={{ height: 12 }} />
          <button className="esp-btn" style={bigBtn(PURPLE, PURPLE_D)} onClick={() => setScreen("home")}>
            Inicio
          </button>
        </div>
      </div>
    );
  }

  if (screen === "end") {

    const total = right + wrong;
    const pct = total ? Math.round((right / total) * 100) : 0;
    return (
      <div style={page}>
        {styles}
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          {Array.from({ length: 36 }).map((_x: unknown, i: number) => (
            <span
              key={i}
              style={{
                position: "absolute",
                top: -20,
                left: `${(i * 37) % 100}%`,
                width: 10,
                height: 14,
                borderRadius: 3,
                background: CONFETTI[i % CONFETTI.length],
                animation: `fall ${1.6 + (i % 5) * 0.3}s ease-in ${(i % 7) * 0.15}s forwards`,
              }}
            />
          ))}
        </div>
        <div style={{ ...inner, textAlign: "center" }}>
          <div style={{ animation: "bob 2s ease-in-out infinite", display: "inline-block", marginTop: 20 }}>
            <Mascot mood="happy" size={150} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#FFB000", marginTop: 8 }}>¡Lección completada!</div>
          <div style={{ color: INK2, fontWeight: 700, marginTop: 4 }}>{lessonName}</div>
          <div style={{ display: "flex", gap: 10, margin: "22px 0" }}>
            {[
              [`+${gained}`, "XP", "#FFC800"],
              [`${pct}%`, "aciertos", GREEN],
              [`${bestStreak}`, "mejor racha", "#FF9600"],
            ].map(([v, l, col]: string[]) => (
              <div key={l} style={{ flex: 1, border: `3px solid ${col}`, borderRadius: 18, background: "#FFFFFF", padding: "12px 4px" }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: col }}>{v}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: INK2 }}>{l}</div>
              </div>
            ))}
          </div>
          {missed.length > 0 && (
            <div style={{ textAlign: "left", background: "#FFFFFF", borderRadius: 18, padding: "14px 16px", border: "2px solid #E6DCFA", marginBottom: 18 }}>
              <div style={{ fontWeight: 800, color: PURPLE, marginBottom: 6 }}>Para recordar</div>
              {missed.map((id: number) => (
                <div key={id} style={{ padding: "8px 0", borderTop: "1px solid #F0E9FC", fontSize: 15, lineHeight: "21px" }}>
                  {byId(id).e}
                </div>
              ))}
            </div>
          )}
          <button className="esp-btn" style={bigBtn(GREEN, GREEN_D)} onClick={() => start(lessonKey, lessonName)}>
            OTRA LECCIÓN
          </button>
          <div style={{ height: 12 }} />
          <button className="esp-btn" style={bigBtn(PURPLE, PURPLE_D)} onClick={() => setScreen("home")}>
            INICIO
          </button>
        </div>
      </div>
    );
  }

  if (!item) return <div style={page} />;
  const c = byId(item.cid);
  const topic = TOPICS.find((t: { id: string }) => t.id === c.u) || TOPICS[0];
  const ok = picked !== null && picked === item.a;
  const progress = queue.length ? idx / queue.length : 0;
  const isTF = item.f === "vt" || item.f === "vf";

  return (
    <div style={page}>
      {styles}
      <div style={inner}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => setScreen("home")}
            aria-label="Salir"
            style={{ border: "none", background: "transparent", color: INK2, fontSize: 28, cursor: "pointer", padding: 0, fontFamily: font, lineHeight: 1 }}
          >
            ×
          </button>
          <div style={{ flex: 1, height: 16, borderRadius: 999, background: "#E6DCFA", overflow: "hidden" }}>
            <div style={{ width: `${Math.max(4, progress * 100)}%`, height: "100%", background: GREEN, borderRadius: 999, transition: "width 400ms ease" }} />
          </div>
          <span style={{ fontWeight: 900, color: "#FF9600", minWidth: 44, textAlign: "right" }}>{streak > 0 ? `🔥 ${streak}` : ""}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0 10px" }}>
          <TopicIcon u={c.u} size={44} />
          <span
            style={{
              fontWeight: 800,
              fontSize: 14,
              color: "#FFFFFF",
              background: item.retry ? "#FF7AC6" : topic.color,
              padding: "5px 12px",
              borderRadius: 999,
            }}
          >
            {item.retry ? "¡Otra vez, de otra forma!" : item.label}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginBottom: 16 }}>
          <div style={{ flexShrink: 0, animation: picked === null ? "bob 2.4s ease-in-out infinite" : picked === item.a ? "bob 0.6s ease-in-out 2" : "shake 0.4s ease-in-out 1" }}>
            <Mascot mood={picked === null ? "normal" : ok ? "happy" : "sad"} size={84} />
          </div>
          <div style={{ background: "#FFFFFF", border: "2px solid #E6DCFA", borderRadius: 18, padding: "12px 14px", fontSize: 20, fontWeight: 800, lineHeight: "27px", flex: 1 }}>
            {item.q}
          </div>
        </div>

        {item.hint && picked === null && (
          <div style={{ background: "#FFF4CC", border: "2px solid #FFC800", borderRadius: 16, padding: "10px 14px", fontSize: 15, lineHeight: "21px", marginBottom: 14 }}>
            <b style={{ color: "#B07D00" }}>Pista: </b>
            {item.hint}
          </div>
        )}

        <div style={{ display: isTF ? "grid" : "flex", gridTemplateColumns: "1fr 1fr", flexDirection: "column", gap: 12 }}>
          {item.opts.map((o: string, i: number) => {
            let bg = "#FFFFFF";
            let border = "#E2D9F0";
            let bottom = "#D2C6E6";
            let color = INK;
            let opacity = 1;
            if (isTF && picked === null) {
              border = i === 0 ? GREEN : "#FF7AC6";
              bottom = i === 0 ? GREEN_D : "#E05AA8";
            }
            if (picked !== null) {
              if (o === item.a) {
                bg = "#D7FFB8";
                border = GREEN;
                bottom = GREEN_D;
                color = "#2F7A00";
              } else if (o === picked) {
                bg = "#FFDFE0";
                border = RED;
                bottom = RED_D;
                color = "#B32020";
              } else {
                opacity = 0.5;
              }
            }
            return (
              <button
                key={o}
                className="esp-btn"
                onClick={() => choose(o)}
                style={{
                  width: "100%",
                  padding: isTF ? "22px 10px" : "14px 16px",
                  borderRadius: 18,
                  border: `2px solid ${border}`,
                  borderBottom: `5px solid ${bottom}`,
                  background: bg,
                  color,
                  opacity,
                  fontFamily: font,
                  fontSize: isTF ? 19 : 16,
                  fontWeight: 700,
                  textAlign: isTF ? "center" : "left",
                  lineHeight: "22px",
                  cursor: picked === null ? "pointer" : "default",
                }}
              >
                {o}
              </button>
            );
          })}
        </div>
      </div>

      {picked !== null && (
        <div
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            background: ok ? "#D7FFB8" : "#FFDFE0",
            padding: "16px 16px 20px",
            animation: "pop 250ms ease-out",
            boxShadow: "0 -2px 0 rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ maxWidth: 540, margin: "0 auto" }}>
            <div style={{ fontWeight: 900, fontSize: 21, color: ok ? "#3D8F00" : "#D12A2A" }}>{cheer}</div>
            {!ok && (
              <div style={{ marginTop: 4, fontSize: 15, color: "#B32020", fontWeight: 700 }}>
                Respuesta correcta: {item.a}
              </div>
            )}
            <div style={{ marginTop: 4, fontSize: 15, lineHeight: "21px", color: ok ? "#2F6E00" : "#8F1F1F" }}>{c.e}</div>
            <div style={{ height: 12 }} />
            <button className="esp-btn" style={ok ? bigBtn(GREEN, GREEN_D) : bigBtn(RED, RED_D)} onClick={next}>
              CONTINUAR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
