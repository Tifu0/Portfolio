import { LINKS } from "./links";
import type { Content } from "./types";

export const es: Content = {
  locale: "es",
  meta: {
    title: "German Arrebola, estudiante de Ingeniería Informática",
    description:
      "Dirijo y construyo agentes de IA. Estudiante de Ingeniería Informática en Granada. Busco prácticas.",
  },
  otherLanguage: { locale: "en", href: "/", label: "English", short: "EN" },
  newTab: "(se abre en otra pestaña)",
  nav: {
    label: "Secciones",
    projects: "Proyectos",
    hackathon: "Hackathon",
    about: "Sobre mí",
    contact: "Contacto",
  },
  hero: {
    lead: "Dirijo y construyo agentes de IA.",
    subtitle:
      "Estudiante de Ingeniería Informática en Granada. Busco prácticas.",
    cta: "Ver los proyectos",
    cv: "Descargar CV",
  },
  styles: { label: "Estilo de la página", light: "Light", dusk: "Dusk" },
  swarm: {
    prompt: "Hazme un portfolio inolvidable.",
    send: "Enviar",
    working: "Agentes trabajando",
    skip: "Saltar",
    finished: "Ya está. ¿Lo apruebas?",
    approve: "Aprobar",
    again: "Repetir",
    watch: "Ver cómo se construye",
    crooked: "Esta está torcida.",
    fixed: "Arreglado. Listo para publicar.",
    says: {
      readPage: "Leyendo la página",
      pickColours: "Eligiendo colores",
      openRepos: "Abriendo los repos",
      rewriteIntro: "Reescribiendo la intro",
      waitToReview: "Esperando para revisar",
      readCv: "Leyendo el CV",
      placeTitle: "Colocando el título",
      moveIntro: "Moviendo la intro",
      placeProjects: "Colocando proyectos",
      helpOut: "Echando una mano",
      moveLinks: "Moviendo los enlaces",
      moveAbout: "Moviendo Sobre mí",
      sketchAbout: "Abocetando Sobre mí",
      writeAbout: "Escribiendo Sobre mí",
      aboutGoesDown: "Esto va más abajo",
      carryAbout: "Lo llevo a su sección",
      sizeTitle: "Ajustando el título",
      tryFonts: "Probando tipografías",
      chooseFont: "Esta",
      writeShader: "Escribiendo un shader",
      runShader: "Ejecutándolo",
      letItMove: "Dejándolo moverse",
      kerning: "Ajustando el kerning",
      drawNetwork: "Dibujando la red",
      linkEcosystem: "Conectando el ecosistema",
      drawFires: "Dibujando ALMENARA",
      addButton: "Añadiendo un botón",
      finishMenu: "Terminando el menú",
      review: "Revisando",
      onIt: "Voy yo",
      repaint: "Repintando",
      newFont: "Nueva tipografía",
      redraw: "Redibujando",
      matchButton: "Igualando el botón",
      setHeading: "Poniendo el titular",
      writeSummary: "Escribiendo el resumen",
      listFacts: "Anotando los datos",
      addLinks: "Añadiendo los enlaces",
      placePicture: "Colocando la imagen",
    },
  },
  aiFromScratch: {
    title: "AI from Scratch",
    summary:
      "Una biblioteca de redes neuronales en C++20, sin ningún framework de machine learning debajo. Ya incluye redes multicapa, convolucionales y recurrentes con atención. Lo siguiente es un Transformer.",
    facts: [
      { label: "97,89 %", text: "de acierto en MNIST" },
      {
        label: "34",
        text: "suites de tests, con los gradientes comprobados numéricamente",
      },
    ],
    links: [{ label: "Ver el código", href: LINKS.aiFromScratch }],
  },
  portfolioMaster: {
    title: "PortfolioMaster",
    summary:
      "Todo un ecosistema de inversión en una sola app. Lo que tienes, lo que sigues y lo que operas comparten los mismos datos de mercado, y cada usuario solo ve lo suyo.",
    facts: [
      { label: "Frontend", text: "Next.js y TypeScript, en Vercel" },
      { label: "Backend", text: "FastAPI y PostgreSQL" },
    ],
    links: [{ label: "Abrir la app", href: LINKS.portfolioMaster }],
    partsLabel: "Partes de PortfolioMaster",
    // The app itself is in English, so its parts keep their real names.
    parts: [
      {
        name: "Portfolio",
        description: "Acciones, ETF y cripto, valorados en una sola moneda.",
      },
      {
        name: "Watchlist",
        description:
          "Más de 300 tickers con su último precio y un objetivo de compra.",
      },
      {
        name: "Heatmap",
        description:
          "Tus posiciones según su peso, coloreadas por el cambio del día.",
      },
      {
        name: "Screener",
        description: "Encuentra empresas por mercado, sector y métricas.",
      },
      {
        name: "Calendar",
        description: "Próximas fechas de resultados y dividendos.",
      },
      {
        name: "Transactions",
        description:
          "Cada compra, venta, dividendo y comisión, con la rentabilidad real.",
      },
    ],
  },
  almenara: {
    title: "ALMENARA, en NASA Space Apps 2026",
    summary:
      "Dos generaciones de satélites de la NASA cuentan los incendios de forma distinta. Entre cinco hicimos comparables sus registros de 2000 a 2026 en un hackathon, trabajando con agentes de IA de principio a fin.",
    facts: [],
    links: [
      { label: "Explorar el mapa", href: LINKS.almenaraDemo },
      { label: "Ver el código", href: LINKS.almenaraCode },
    ],
    imageAlt:
      "Mapa por satélite de ALMENARA sobre La Rioja, Argentina, con una línea temporal de detecciones de incendios por año",
  },
  about: {
    title: "Sobre mí",
    summary:
      "Estudio Ingeniería Informática en la Universidad de Granada, en la rama de sistemas inteligentes. Termino en 2028.",
    interests:
      "Me gustan el machine learning, la IA y las finanzas, como la bolsa. Busco prácticas en cualquiera de esos campos.",
    facts: [
      {
        label: "Matrícula de honor",
        text: "en Programación y Diseño Orientado a Objetos y en Cálculo",
      },
      {
        label: "Certificados",
        text: "Azure AI Fundamentals y CS50 Python de Harvard",
      },
      {
        label: "Idiomas",
        text: "español, inglés (C1) y lengua de signos española",
      },
    ],
  },
  contact: { title: "Dame algo que construir.", cv: "CV en inglés (PDF)" },
};
