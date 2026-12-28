import { LINKS } from "./links";
import type { Content } from "./types";

export const es: Content = {
  locale: "es",
  meta: {
    title: "Tifu0 Portfolio",
    description:
      "Soy German Arrebola y dirijo y construyo agentes de IA. Estudiante de Ingeniería Informática en Granada. Busco prácticas.",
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
      "Estudiante de tercero de Ingeniería Informática en Granada. Busco prácticas en machine learning, IA o finanzas.",
    cta: "Ver mi GitHub",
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
      linkGithub: "Enlazando GitHub",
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
      "Redes neuronales en C++20, sin ningún framework de machine learning, desde una red multicapa hasta un Transformer. En MNIST, el acierto pasó del 97,89 % con la red multicapa al 98,85 % con la convolucional. Las recurrentes aprendieron a invertir secuencias, pero no a sumar: 512 ejemplos eran pocos.",
    facts: [
      {
        label: "40",
        text: "suites de tests, con los gradientes comprobados numéricamente",
      },
    ],
    links: [{ label: "Ver el código", href: LINKS.aiFromScratch }],
  },
  portfolioMaster: {
    title: "PortfolioMaster",
    summary:
      "Un ecosistema de inversión en una sola app. Sigue más de 300 tickers y muestra tu rentabilidad real después de cada compra, venta, dividendo y comisión.",
    facts: [
      { label: "Frontend", text: "Next.js y TypeScript, en Vercel" },
      { label: "Backend", text: "FastAPI y PostgreSQL, con más de 1.400 tests" },
    ],
    links: [{ label: "Probar la demo", href: LINKS.portfolioMaster }],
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
        description: "Encuentra empresas de 22 mercados por sector y métricas.",
      },
      {
        name: "Calendar",
        description: "Próximas fechas de resultados y dividendos.",
      },
      {
        name: "Transactions",
        description:
          "Cada compra, venta, dividendo y comisión, también importados de Interactive Brokers y Trade Republic.",
      },
    ],
  },
  almenara: {
    title: "ALMENARA, en NASA Space Apps 2026",
    summary:
      "Dos generaciones de satélites de la NASA cuentan los incendios de forma distinta. Entre cinco hicimos comparables sus registros de 2000 a 2026 en un hackathon, trabajando con agentes de IA de principio a fin.",
    facts: [
      {
        label: "Más de 1,5 M",
        text: "de detecciones de la NASA en cuatro regiones",
      },
      { label: "14 días", text: "de previsión del riesgo de incendio" },
    ],
    links: [
      { label: "Explorar el mapa", href: LINKS.almenaraDemo },
      { label: "Ver el código", href: LINKS.almenaraCode },
    ],
    imageAlt:
      "Mapa por satélite de ALMENARA sobre La Rioja, Argentina, con una línea temporal de detecciones de incendios por año",
  },
  howIWork: {
    title: "Cómo trabajo",
    summary:
      "Yo decido qué se construye y dejo escrito qué tiene que hacer. Los agentes escriben primero los tests y después el código. Nada se fusiona hasta que pasan las comprobaciones.",
    proof:
      "AI from Scratch sigue un flujo de spec-TDD: 25 especificaciones y 30 pull requests fusionadas. Esta web también la escribieron agentes, y yo decidí qué se quedaba.",
    links: [
      { label: "Leer las especificaciones", href: LINKS.specs },
      { label: "Ver las pull requests", href: LINKS.pullRequests },
    ],
  },
  about: {
    title: "Sobre mí",
    summary:
      "Me gusta saber cómo funcionan las cosas por dentro, así que estoy construyendo redes neuronales en C++ sin ningún framework de machine learning. También sigo la bolsa, así que estoy creando una app para llevar inversiones.",
    studies:
      "Estudio Ingeniería Informática en la Universidad de Granada, en la especialidad de Computación y Sistemas Inteligentes, y termino en 2028.",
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
        text: "español y lengua de signos española nativos, inglés C1",
      },
    ],
  },
  contact: {
    title: "Dame algo que construir.",
    summary:
      "Busco prácticas en machine learning, IA o finanzas. Escríbeme por correo.",
    cv: "CV en inglés (PDF)",
  },
};
