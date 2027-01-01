export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string;
  sport?: string;
  body: string[];
  faqs: Array<{ q: string; a: string }>;
  sources: Array<{ name: string; url: string }>;
  cta?: { label: string; to: string };
  /** Tipos de producto con enlace de búsqueda (afiliado). Nunca marcas concretas ni precios. */
  products?: Array<{ name: string; note: string; query: string }>;
  /** Ids de producto (AffiliateOffer.productId) cuyos recuadros de HSN se muestran en la guía. */
  offerProductIds?: string[];
}

export const ARTICLES: Article[] = [
  {
    slug: "que-comer-antes-de-correr",
    title: "Qué comer antes de correr",
    description: "Ideas sencillas para desayunar o merendar antes de un rodaje, sin convertir la comida en un protocolo clínico.",
    date: "2026-08-15",
    sport: "running",
    body: [
      "La pregunta útil no es “cuál es el desayuno perfecto”, sino “qué alimentos toleras, con cuánto tiempo y para qué duración”.",
      "Las position stands de ACSM/AND/DC (Thomas et al., 2016) sitúan un rango amplio de 1–4 g de carbohidratos por kg en las 1–4 horas previas. Eso no significa que un corredor recreativo deba calcular un menú de laboratorio: significa que una comida familiar rica en carbohidratos suele ser el punto de partida.",
      "Para un rodaje de menos de una hora, muchas personas rinden bien con su desayuno habitual o incluso en ayunas si ya lo toleran. Para 70–120 minutos, pan, avena, plátano, arroz o yogur suelen ser más previsibles que un plato muy graso o muy alto en fibra justo antes de salir.",
      "Beber un volumen enorme en los 10 minutos previos no sustituye haber llegado hidratado. ACSM (Sawka et al., 2007) habla de empezar euhidratado, con margen de horas si hace falta, no de forzar un protocolo de bidón obligatorio.",
    ],
    faqs: [
      { q: "¿Tengo que comer un gel antes de correr 40 minutos?", a: "No. En esfuerzos cortos las reservas endógenas suelen bastar. Un gel no es obligatorio." },
      { q: "¿Y si me sienta mal el desayuno?", a: "Prioriza alimentos que ya hayas probado. PedalMap Fuel no asume alergias ni construye dietas clínicas." },
    ],
    sources: [
      { name: "Thomas et al., 2016. Nutrition and Athletic Performance", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" },
      { name: "Sawka et al., 2007. Exercise and Fluid Replacement", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" },
    ],
    cta: { label: "Calcular mi plan de running", to: "/planner" },
  },
  {
    slug: "que-comer-antes-de-montar-en-bici",
    title: "Qué comer antes de montar en bici",
    description: "Estrategia previa para salidas de 1 a 4 horas, con comida real o productos, sin dietas clínicas.",
    date: "2026-08-15",
    sport: "cycling",
    body: [
      "En bicicleta suele ser más fácil comer que corriendo, pero el estómago sigue teniendo límites. Una comida 2–3 horas antes con avena, pan, arroz o patata es coherente con el rango 1–4 g/kg de ACSM, recortado a un intervalo práctico.",
      "Si sales pronto y no hay tiempo, una ración más pequeña (plátano, tostada, yogur) más una bebida con carbohidratos puede ser más realista que forzar un desayuno copioso.",
      "El objetivo de hidratación previa es llegar en equilibrio, no “cargar agua”. En calor, ese margen importa más; en frío, beber por sistema puede ser innecesario.",
    ],
    faqs: [
      { q: "¿Es mejor un gel o un bocadillo?", a: "Depende de tolerancia y tiempo. Ninguno es obligatorio. El plan puede construirse con comida real, productos o mezcla." },
    ],
    sources: [{ name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" }],
    cta: { label: "Crear plan de ciclismo", to: "/planner" },
  },
  {
    slug: "carbohidratos-durante-el-ejercicio",
    title: "Carbohidratos durante el ejercicio: rangos, no una cifra mágica",
    description: "Qué dicen ACSM, IOC e ISSN sobre gramos por hora y por qué no se deben aplicar a ciegas.",
    date: "2026-08-15",
    body: [
      "ACSM 2016 y el marco de Burke/Jeukendrup describen, de forma resumida: poco o nada por debajo de ~45–75 min; 30–60 g/h entre 1 y 2,5 h; hasta 90 g/h en esfuerzos más largos con múltiples transportadores.",
      "Eso no es una receta universal. La intensidad absoluta baja, la tolerancia digestiva y el objetivo (terminar vs competir) cambian el punto del rango. Jeukendrup (2011) advierte que atletas más lentos pueden no necesitar el techo del intervalo.",
      "Intakes de 90–120 g/h aparecen en literatura reciente (p. ej. revisiones 2022 y consenso SEÑ 2025) ligados a entrenamiento intestinal. PedalMap Fuel no los usa como valor por defecto recreativo.",
    ],
    faqs: [
      { q: "¿30–60 g/h vale para todo el mundo?", a: "No. Es el intervalo de consenso para 1–2,5 h de ejercicio exigente, no una dosis fija." },
    ],
    sources: [
      { name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" },
      { name: "Burke et al., 2011", url: "https://pubmed.ncbi.nlm.nih.gov/21660838/" },
      { name: "SEÑ 2025", url: "https://doi.org/10.3390/nu17243862" },
    ],
    cta: { label: "Usar la calculadora de carbohidratos", to: "/calculadora-carbohidratos-deporte" },
  },
  {
    slug: "hidratacion-en-ciclismo",
    title: "Hidratación en ciclismo: rangos y supuestos",
    description: "Por qué no debes beber “exactamente X ml” y cómo usar una tasa de sudoración.",
    date: "2026-08-15",
    sport: "cycling",
    body: [
      "ACSM 2007 deja claro que las tasas de sudor varían mucho. El objetivo práctico es evitar una pérdida de masa corporal mayor del 2 % y también evitar beber por encima de las pérdidas (hiponatremia).",
      "Un rango de 400–1000 ml/h cubre muchos contextos recreativos, pero no es tu número. Temperatura, intensidad y aclimatación lo mueven. El peso ayuda poco como predictor único.",
      "La forma honesta de afinar es un test de campo: peso antes/después + líquido + orina. Eso tampoco es una medición clínica.",
    ],
    faqs: [
      { q: "¿Debo beber 500 ml cada hora sí o sí?", a: "No. Es una referencia frecuente, no una necesidad exacta." },
    ],
    sources: [{ name: "Sawka et al., 2007", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" }],
    cta: { label: "Calcular hidratación", to: "/calculadora-hidratacion-deporte" },
  },
  {
    slug: "geles-o-comida-real",
    title: "Geles o comida real: no hay un ganador universal",
    description: "Cómo elegir según tolerancia, duración y lo que ya tienes en la cocina.",
    date: "2026-08-15",
    body: [
      "Las guías hablan de gramos de carbohidrato, no de una marca de gel. Pan, dátiles, plátano, arroz o miel pueden cubrir el mismo objetivo que un producto deportivo si los toleras y puedes transportarlos.",
      "Los geles ganan en dosificación y peso. La comida real suele ganar en coste y familiaridad. Una mezcla es, para muchas salidas, la opción más sostenible.",
      "Ningún producto concreto es obligatorio. Si una web te dice lo contrario, está vendiendo, no aplicando evidencia.",
    ],
    faqs: [{ q: "¿Los geles son más científicos?", a: "No. Son una forma práctica de entregar carbohidratos. La evidencia habla de cantidad, tipo y tolerancia." }],
    sources: [{ name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" }],
    cta: { label: "Adaptar el plan a lo que tengo", to: "/planner" },
  },
  {
    slug: "nutricion-en-trail",
    title: "Nutrición en trail: más tiempo, más estómago, más incertidumbre",
    description: "Cómo pensar carbohidratos e hidratación cuando el desnivel y el calor cambian el día.",
    date: "2026-08-15",
    sport: "trail",
    body: [
      "El trail alarga la sesión y complica la tolerancia. El marco de duración (30–60 g/h, hasta 90 g/h en jornadas largas) sigue siendo el ancla, pero el extremo alto exige práctica previa.",
      "Beber en fuente no equivale a un plan. Con calor, una tasa de sudoración propia vale más que copiar el bidón de otra persona.",
      "Comida real (fruta, sándwich, arroz) suele ser más fácil de mantener en 4–6 h que una sucesión de geles si no entrenaste el intestino.",
    ],
    faqs: [{ q: "¿El desnivel aumenta los gramos por hora?", a: "El desnivel aumenta el coste energético, pero las guías no dan un extra fijo en g/h por cada metro. Se usa como contexto, no como fórmula inventada." }],
    sources: [
      { name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" },
      { name: "SEÑ 2025", url: "https://doi.org/10.3390/nu17243862" },
    ],
    cta: { label: "Plan de trail", to: "/planner" },
  },
  {
    slug: "recuperacion-despues-de-entrenar",
    title: "Recuperación: comida normal, no una ventana mágica",
    description: "Qué dice ISSN sobre carbohidratos y proteína después, y cuándo sí importa el timing.",
    date: "2026-08-15",
    body: [
      "Si no tienes otra sesión exigente en las siguientes horas, una comida normal con carbohidratos y algo de proteína es coherente con la evidencia. No hace falta un protocolo de minutero.",
      "ISSN (Kerksick et al., 2017) sitúa la reposición agresiva de glucógeno (~1,2 g/kg/h) cuando hay que rendir de nuevo en <4 h. ACSM menciona ~1–1,2 g/kg/h en las primeras 4–6 h si el reabastecimiento es prioridad.",
      "Un bolo de ~20–40 g de proteína en la comida posterior es un ancla práctica de ISSN. El total del día importa más que un batido a los 12 minutos.",
    ],
    faqs: [{ q: "¿Se me pasa la ventana anabólica?", a: "No hay una única ventana de minutos que condicione todo el resultado. Evitamos esa afirmación absoluta." }],
    sources: [
      { name: "Kerksick et al., 2017. ISSN nutrient timing", url: "https://doi.org/10.1186/s12970-017-0189-4" },
      { name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" },
    ],
    cta: { label: "Ver estrategia post en el planner", to: "/planner" },
  },
  {
    slug: "sodio-y-electrolitos",
    title: "Sodio y electrolitos: contexto, no megadosis",
    description: "Por qué el sudor de cada persona es distinto y qué se puede decir sin un test de laboratorio.",
    date: "2026-08-15",
    body: [
      "La concentración de sodio en sudor varía mucho (órdenes de 20–80 mmol/L en literatura de campo). Por eso no hay una pastilla universal.",
      "ACSM ha citado concentraciones de bebida de ~0,5–0,7 g de sodio por litro en ejercicio largo. Eso es un ancla de composición de bebida, no una orden de suplementarte 2 g/h.",
      "En salidas cortas y frescas, la dieta habitual suele bastar. En calor y muchas horas, tiene sentido que la bebida o la comida aporten algo de sodio. Megadosis no.",
    ],
    faqs: [{ q: "¿Debo tomar pastillas de sal siempre?", a: "No. Solo tiene sentido contextualizarlas en sesiones largas, calor o altas pérdidas, y sin tratarlas como dosis clínica." }],
    sources: [
      { name: "Sawka et al., 2007", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" },
      { name: "ACSM Fluid 1996 (contexto histórico)", url: "https://journals.lww.com/acsm-msse/fulltext/1996/10000/acsm_position_stand__exercise_and_fluid.45.aspx" },
    ],
  },
  {
    slug: "como-medir-tasa-de-sudoracion",
    title: "Cómo estimar tu tasa de sudoración",
    description: "Fórmula de campo, limitaciones y por qué no es un diagnóstico.",
    date: "2026-08-15",
    body: [
      "Fórmula: (peso antes − peso después) + líquido ingerido − orina, dividido por las horas. El resultado es una estimación de litros por hora.",
      "No cuenta agua respiratoria ni cambios de masa por oxidación. Una camiseta empapada o una báscula distinta lo distorsionan.",
      "Úsala para mover el rango de hidratación, no para perseguir el mililitro exacto.",
    ],
    faqs: [{ q: "¿Sirve como prueba médica?", a: "No. Es un test de campo educativo." }],
    sources: [{ name: "Sawka et al., 2007", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" }],
    cta: { label: "Abrir calculadora de sudoración", to: "/calculators/sweat-rate" },
  },
  {
    slug: "que-llevar-en-una-salida-de-3-horas",
    title: "Qué llevar en una salida de 3 horas",
    description: "Lista práctica de comida, bebida y extras, con cantidades orientativas.",
    date: "2026-08-15",
    body: [
      "Tres horas caen en el límite 2,5–3 h de las guías: el motor de PedalMap Fuel usa un rango de transición, no un salto automático a 90 g/h.",
      "Una lista típica (no obligatoria): 2–3 piezas de fruta o equivalente, pan o barritas, 2–3 bidones, y algo de sodio si hace calor.",
      "El coste puede ir de comida real barata a geles de ejemplo. Ninguna marca es necesaria.",
    ],
    faqs: [{ q: "¿Cuántos geles son “los correctos”?", a: "No hay un número correcto de geles. Hay un rango de carbohidratos que puedes cubrir de varias formas." }],
    sources: [{ name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" }],
    cta: { label: "Generar lista para 3 h", to: "/planner" },
  },
  {
    slug: "nutricion-en-carrera-popular",
    title: "Nutrición en una carrera popular",
    description: "10K, media y maratón: qué cambia y qué no deberías improvisar el domingo.",
    date: "2026-08-15",
    sport: "running",
    body: [
      "Un 10K suele durar menos de una hora para muchos corredores: la comida previa y la hidratación de salida importan más que un protocolo de geles.",
      "En media maratón, 30–60 g/h es el intervalo de consenso si el ritmo es exigente. En maratón, el techo puede subir y la tolerancia se entrena en las tiradas largas, no el día de la carrera.",
      "No copies el dorsal de un élite. Su intensidad absoluta y su intestino no son los tuyos.",
    ],
    faqs: [{ q: "¿Debo probar geles nuevos en carrera?", a: "No. Las guías coinciden en usar alimentos ya tolerados." }],
    sources: [{ name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" }],
    cta: { label: "Simular el plan de carrera", to: "/planner" },
  },
  {
    slug: "errores-habituales-de-fueling",
    title: "Errores habituales al alimentarse en el entrenamiento",
    description: "Cifras universales, megadosis de sodio, ayuno improvisado y productos “obligatorios”.",
    date: "2026-08-15",
    body: [
      "Error 1: tratar 60 g/h como ley. Es un punto dentro de un rango.",
      "Error 2: beber por encima del sudor “por si acaso”. ACSM advierte el riesgo de hiponatremia.",
      "Error 3: descubrir un gel nuevo el día de la marcha.",
      "Error 4: pedir a una app que te trate una enfermedad. PedalMap Fuel no lo hace.",
    ],
    faqs: [{ q: "¿PedalMap Fuel usa IA para inventar el plan?", a: "No. Es un motor de reglas determinista con fuentes." }],
    sources: [
      { name: "Sawka et al., 2007", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" },
      { name: "Thomas et al., 2016", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" },
    ],
  },
];


const SRC_THOMAS = { name: "Thomas et al., 2016. Nutrition and Athletic Performance", url: "https://pubmed.ncbi.nlm.nih.gov/26891166/" };
const SRC_SAWKA = { name: "Sawka et al., 2007. Exercise and Fluid Replacement", url: "https://pubmed.ncbi.nlm.nih.gov/17277604/" };
const SRC_IOC = { name: "Maughan et al., 2018. IOC consensus statement: dietary supplements and the high-performance athlete", url: "https://pubmed.ncbi.nlm.nih.gov/29540367/" };
const SRC_KERKSICK = { name: "Kerksick et al., 2017. ISSN nutrient timing", url: "https://doi.org/10.1186/s12970-017-0189-4" };
const SRC_BURKE = { name: "Burke et al., 2011. Carbohydrates for training and competition", url: "https://pubmed.ncbi.nlm.nih.gov/21660838/" };

const PRODUCT_ARTICLES: Article[] = [
  {
    slug: "como-elegir-geles-ciclismo",
    title: "Cómo elegir geles para ciclismo: qué mirar antes de comprar",
    description: "Criterios prácticos para elegir geles de carbohidratos: gramos por unidad, textura, cafeína y tolerancia, sin depender de una marca.",
    date: "2026-12-22",
    sport: "cycling",
    body: [
      "Un gel es una forma cómoda de llevar carbohidratos: poco peso, dosis fija y se toma con una mano. No es obligatorio ni más “científico” que un plátano o un bocadillo; es una herramienta práctica para salidas largas o intensas.",
      "Lo primero que mirar en la etiqueta son los gramos de carbohidrato por unidad. Con ese dato y el rango habitual de 30–60 g/h para salidas de 1 a 2,5 horas (ACSM 2016), puedes saber cuántos geles necesitas llevar sin adivinar. Muchos geles rondan los 20–25 g de carbohidrato, pero cambia según el producto, así que lee cada etiqueta.",
      "Después, la textura y el sabor: unos son más líquidos y otros más densos. Si los vas a tomar con poca agua, importa que no resulten empalagosos. Prueba siempre antes de la salida importante; nunca estrenes un gel el día de la marcha.",
      "La cafeína y el sodio varían de un producto a otro. Si usas geles con cafeína, cuenta el total del día y tu tolerancia. En calor y salidas largas, un poco de sodio en el gel o en la bebida ayuda a no depender de una sola fuente.",
      "Por último, el coste y el envoltorio: comprar por cajas suele ser más económico que por unidades, y llevar los envoltorios de vuelta es parte de salir en bici de forma responsable.",
    ],
    faqs: [
      { q: "¿Cuántos geles necesito para 3 horas?", a: "Depende de la intensidad y de cuánto aporten tu bebida y tu comida. Usa el planificador para repartir los gramos por hora y mira los gramos por unidad en la etiqueta." },
      { q: "¿Puedo sustituir los geles por comida real?", a: "Sí. Pan, dátiles, plátano o miel cubren el mismo objetivo si los toleras y puedes transportarlos. Lo importante es el total de carbohidratos y la tolerancia." },
    ],
    sources: [SRC_THOMAS, SRC_BURKE],
    cta: { label: "Calcular cuántos geles necesito", to: "/planner" },
    products: [{ name: "Geles de carbohidratos", note: "Compara gramos de carbohidrato por unidad y la cafeína antes de elegir.", query: "geles energéticos ciclismo" }],
  },
  {
    slug: "bebidas-isotonicas-y-de-carbohidratos-ciclismo",
    title: "Bebidas isotónicas y de carbohidratos en ciclismo: cuál te conviene",
    description: "Diferencia entre bebida isotónica y bebida de carbohidratos, qué aportan por litro y cómo encajarlas en tu salida.",
    date: "2026-12-22",
    sport: "cycling",
    body: [
      "Una bebida isotónica busca reponer líquido y algo de sodio con una dosis moderada de carbohidratos. Una bebida de carbohidratos aporta más gramos por litro para cubrir una parte mayor de tu energía. No son lo mismo, y elegir bien depende de la duración y del calor.",
      "Para salidas de 1 a 2,5 horas, con el rango habitual de 30–60 g/h de carbohidratos (ACSM 2016), una bebida que ya aporte una parte de esos gramos simplifica el plan: bebes y comes a la vez. En salidas cortas y suaves, agua suele bastar.",
      "El líquido que necesitas lo marca tu sudoración, no la etiqueta. ACSM (2007) habla de evitar pérdidas superiores al 2 % del peso corporal y de no beber por encima de lo que pierdes. Usa la calculadora de tasa de sudoración si quieres afinar.",
      "Mira la concentración: mucha azúcar en poco líquido puede sentar mal con calor o a intensidad alta. Si la bebida te resulta pesada, diluirla y completar con agua o comida es una opción razonable.",
      "Como con cualquier producto, pruébala antes. Compra la presentación más pequeña, úsala en un entrenamiento y decide después.",
    ],
    faqs: [
      { q: "¿Isotónica o agua?", a: "En salidas largas, calurosas o exigentes, una bebida con carbohidratos y sodio es práctica. En salidas cortas y suaves, agua suele ser suficiente." },
      { q: "¿Puedo mezclar bebida y geles?", a: "Sí, siempre que sumes los gramos de carbohidrato de todo lo que tomas y lo hayas probado antes." },
    ],
    sources: [SRC_THOMAS, SRC_SAWKA],
    cta: { label: "Calcular hidratación", to: "/calculadora-hidratacion-deporte" },
    products: [
      { name: "Bebida isotónica en polvo", note: "Para salidas largas o con calor; mira el sodio y los carbohidratos por ración.", query: "bebida isotónica en polvo deporte" },
      { name: "Bebida de carbohidratos en polvo", note: "Aporta más gramos por litro; útil para cubrir parte de la energía en la botella.", query: "bebida carbohidratos polvo ciclismo" },
    ],
  },
  {
    slug: "electrolitos-sobres-o-tabletas-ciclismo",
    title: "Electrolitos en sobres o tabletas para ciclismo: cuándo tienen sentido",
    description: "Cuándo puede interesarte añadir sodio a la bebida, qué mirar en la etiqueta y por qué las megadosis no son la respuesta.",
    date: "2026-12-22",
    sport: "cycling",
    body: [
      "Los electrolitos en sobre o tableta son una forma cómoda de añadir sodio a la botella. No son imprescindibles en una salida corta y fresca, donde la dieta habitual suele bastar.",
      "Tienen más sentido en sesiones largas, con calor o con sudoración alta. La concentración de sodio en el sudor varía mucho de una persona a otra, por eso no existe una dosis universal.",
      "Como referencia de composición de bebida, ACSM ha citado concentraciones de unos 0,5–0,7 g de sodio por litro en ejercicio largo. Es un ancla para elegir producto, no una orden de tomar más.",
      "En la etiqueta, mira el sodio por ración y cuántos litros de agua indica para disolverla. Evita convertir los electrolitos en un fin en sí mismo: si tienes dudas de salud, por ejemplo con la tensión, consulta a un profesional.",
    ],
    faqs: [
      { q: "¿Los necesito en todas las salidas?", a: "No. Suelen interesar en salidas largas, con calor o si sudas mucho." },
      { q: "¿Mejor tomar pastillas de sal?", a: "Las megadosis no son la respuesta. Una bebida con algo de sodio y la comida habitual cubren la mayoría de casos recreativos." },
    ],
    sources: [SRC_SAWKA],
    cta: { label: "Calcular electrolitos", to: "/calculadora-hidratacion-deporte" },
    products: [{ name: "Electrolitos en sobres o tabletas", note: "Mira el sodio por ración y los litros recomendados para disolverla.", query: "electrolitos sobres tabletas deporte" }],
  },
  {
    slug: "como-elegir-bidon-bici",
    title: "Cómo elegir un bidón para la bici: tamaño, tapón y material",
    description: "Qué mirar al elegir un bidón: capacidad según la salida, tipo de tapón, aislamiento y facilidad de limpieza.",
    date: "2026-12-22",
    sport: "cycling",
    body: [
      "Elegir bidón parece trivial, pero afecta a si bebes con regularidad. El tamaño habitual es de 500 a 750 ml; para salidas largas, dos bidones o un bidón y una mochila de hidratación dan margen.",
      "Para decidir cuánto llevar, parte de tu tasa de sudoración y de si habrá fuentes en el recorrido. ACSM (2007) recuerda que las pérdidas varían mucho entre personas, así que usa tu propia medición cuando puedas.",
      "El tapón importa: uno de boquilla que se abre con una mano es más cómodo en marcha. Comprueba que no gotea y que cabe bien en el portabidones de tu bici.",
      "Si hace calor, un bidón aislado mantiene el líquido fresco más tiempo, a cambio de algo más de peso. Para bebidas con carbohidratos, elige un modelo fácil de limpiar a fondo para evitar olores y moho.",
    ],
    faqs: [
      { q: "¿500 o 750 ml?", a: "El de 750 ml da más autonomía; el de 500 ml es más ligero y cabe en más portabidones. Para salidas largas, mejor dos." },
      { q: "¿Cómo limpio el bidón?", a: "Enjuágalo tras cada uso y límpialo a fondo con frecuencia, incluida la boquilla, y déjalo secar abierto." },
    ],
    sources: [SRC_SAWKA],
    cta: { label: "Planificar hidratación de mi salida", to: "/planner" },
    products: [{ name: "Bidones para bicicleta", note: "Comprueba capacidad, tapón y que encaje en tu portabidones.", query: "bidón bicicleta 750 ml" }],
  },
  {
    slug: "barritas-energeticas-ciclismo-que-mirar",
    title: "Barritas energéticas para ciclismo: qué mirar en la etiqueta",
    description: "Cómo comparar barritas para salidas en bici: carbohidratos por barrita, textura, fibra y grasas, y cuándo sustituirlas por comida real.",
    date: "2026-12-22",
    sport: "cycling",
    body: [
      "Las barritas son una opción práctica para salidas de varias horas: se guardan bien en el bolsillo y aportan carbohidratos de forma más sólida que un gel. No son obligatorias; pan, plátano o dátiles hacen el mismo trabajo.",
      "Mira primero los gramos de carbohidrato por barrita para saber cuántas necesitas con el rango habitual de 30–60 g/h (ACSM 2016) en salidas de 1 a 2,5 horas. Desde ahí es aritmética sencilla.",
      "Después, fibra y grasa: durante el ejercicio intenso, mucha fibra o grasa puede sentar peor. Para tomarla pedaleando, suele funcionar mejor una barrita más sencilla y fácil de masticar, sobre todo en calor.",
      "Prueba la textura con frío y con calor, porque algunas se endurecen o se ablandan. Y combínalas con líquido: una barrita sin agua suele ser difícil de tragar.",
    ],
    faqs: [
      { q: "¿Barrita o plátano?", a: "Ambos aportan carbohidratos. La barrita gana en conservación y dosificación; el plátano, en coste y familiaridad." },
      { q: "¿Cuántas barritas llevo para 3 horas?", a: "Depende de lo que aporten tu bebida y otros alimentos. Calcula los gramos por hora y reparte entre las fuentes que toleres." },
    ],
    sources: [SRC_THOMAS],
    cta: { label: "Calcular mi plan de carbohidratos", to: "/calculadora-carbohidratos-deporte" },
    products: [{ name: "Barritas energéticas", note: "Compara carbohidratos por barrita y evita mucha fibra o grasa para tomarlas en marcha.", query: "barritas energéticas ciclismo" }],
  },
  {
    slug: "glutamina-recuperacion-que-dice-la-evidencia",
    title: "Glutamina para recuperar: qué dice la evidencia y qué mirar si quieres probarla",
    description: "La glutamina es uno de los suplementos más populares tras entrenar, pero su respaldo es limitado. Qué conviene priorizar antes y cómo elegir si decides probarla.",
    date: "2026-12-27",
    body: [
      "La L-glutamina es un aminoácido que el cuerpo produce y que también aparece en alimentos con proteína. Se vende como suplemento de recuperación, pero conviene separar la popularidad del respaldo científico: no es un producto imprescindible para entrenar bien.",
      "El consenso del Comité Olímpico Internacional sobre suplementos (Maughan et al., 2018) sitúa la glutamina en la categoría de apoyo limitado. Según ese documento, tomarla antes y después del ejercicio no modificó las alteraciones del sistema inmunitario que provoca el esfuerzo, y solo se observó alguna señal de menos síntomas respiratorios en deportistas de resistencia en algunos estudios. Es un indicio, no una garantía.",
      "El mismo documento recuerda que la alimentación suele aportar una contribución pequeña pero valiosa, y que antes de decidir un suplemento conviene revisar la dieta completa. En la práctica, para recuperar importan primero los carbohidratos, la proteína total del día y el descanso. La guía de recuperación de este blog (comida normal, no una ventana mágica) parte de ahí, con la posición de la ISSN sobre el reparto de carbohidratos y proteína.",
      "Si aun así quieres probarla, hazlo como un experimento y no como una promesa: añádela en un periodo de entrenamiento normal, no en la semana de una carrera, y valora si notas algo distinto en tu tolerancia digestiva. El IOC aconseja probar los suplementos en entrenamientos o simulaciones antes de usarlos en competición.",
      "Al elegir producto, mira que la etiqueta indique con claridad la cantidad de glutamina por ración y que el ingrediente sea el único relevante, sin mezclas con extras que no necesitas. Si compites en un deporte con control antidopaje, recuerda que el IOC señala la ingesta involuntaria de sustancias prohibidas como un riesgo conocido de algunos suplementos: prefiere productos con garantías de control de calidad y consulta a un profesional sanitario si tienes una condición médica o tomas medicación.",
    ],
    faqs: [
      { q: "¿La glutamina es necesaria para recuperar?", a: "No. Una comida normal con carbohidratos y proteína, hidratación y sueño cubren lo esencial. La glutamina tiene un respaldo limitado según el consenso del IOC." },
      { q: "¿Cuándo es mejor tomarla?", a: "No hay una ventana demostrada. Si decides probarla, elige un momento cómodo del día y mantén el resto de la rutina igual para poder valorar si te aporta algo." },
      { q: "¿Sirve para no enfermar en épocas de mucho entrenamiento?", a: "La evidencia es limitada: hay alguna señal en deportistas de resistencia, pero no se puede prometer. Dormir, comer suficiente y no encadenar cargas excesivas pesan más." },
    ],
    sources: [SRC_IOC, SRC_KERKSICK],
    cta: { label: "Leer la guía de recuperación", to: "/blog/recuperacion-despues-de-entrenar" },
    products: [{ name: "L-glutamina en polvo", note: "Comprueba los gramos por ración y que el ingrediente sea solo glutamina.", query: "L-glutamina en polvo" }],
    offerProductIds: ["glutamine"],
  },
  {
    slug: "cafeina-antes-de-entrenar-cuanta-y-cuando",
    title: "Cafeína antes de entrenar o competir: cuánta, cuándo y cómo probarla",
    description: "Qué dice la posición de la ISSN sobre la cafeína en el deporte: rango por kilo de peso, momento de la toma, efectos adversos y cómo decidir si te conviene.",
    date: "2026-12-29",
    body: [
      "La cafeína es una de las ayudas ergogénicas más estudiadas y también de las más malinterpretadas. Según la posición de la Sociedad Internacional de Nutrición Deportiva (ISSN, 2021), mejora el rendimiento de forma consistente en deportistas entrenados y no entrenados. Eso no significa que a todo el mundo le siente bien, ni que más sea mejor.",
      "La cantidad se calcula por kilo de peso, no en tazas. El documento sitúa el rango eficaz en 3–6 mg por kg de peso corporal, y señala que la dosis mínima efectiva podría rondar los 2 mg/kg. Por ejemplo, una persona de 70 kg estaría entre 210 y 420 mg en el rango habitual. Las dosis muy altas (alrededor de 9 mg/kg) se asocian a más efectos secundarios y no parecen necesarias para notar el efecto, así que no hay motivo para acercarse a ellas.",
      "En cuanto al momento, lo más habitual es tomarla unos 60 minutos antes de empezar. Depende de la forma: según la ISSN, el chicle de cafeína puede requerir menos espera que las cápsulas. También existen geles y masticables, útiles si quieres un aporte de carbohidrato y cafeína en la misma toma durante una salida larga o una carrera.",
      "La respuesta varía mucho entre personas. El mismo documento recoge efectos adversos como peor sueño o sensación de ansiedad, y apunta a la variación genética y al consumo habitual como factores que cambian la respuesta. Si entrenas por la tarde o por la noche, cuenta con que la cafeína puede afectar al descanso; dormir mal pasa factura a la recuperación y rara vez compensa.",
      "Por eso conviene tratarla como un experimento: primero en entrenamientos normales, con una dosis baja dentro del rango, anotando cómo te sientes, cómo duermes y cómo tolera el estómago. Nunca la estrenes el día de una carrera o una marcha importante. Si tienes problemas de corazón, tomas medicación, estás embarazada o tienes dudas, consulta antes con un profesional sanitario.",
      "Si decides usar un gel con cafeína, lee la etiqueta: mira los miligramos de cafeína por unidad y los gramos de carbohidrato, y suma lo que ya tomas en café, bebidas o pre-entrenos para no pasarte sin darte cuenta. Si el producto no indica la cantidad de cafeína con claridad, es una buena razón para elegir otro.",
    ],
    faqs: [
      { q: "¿Cuánta cafeína puedo tomar antes de entrenar?", a: "La ISSN señala un rango eficaz de 3–6 mg por kg de peso, con una dosis mínima efectiva posiblemente en torno a 2 mg/kg. Empieza por la parte baja y valora cómo te sienta; con dosis muy altas aumentan los efectos secundarios." },
      { q: "¿Cuándo tomarla?", a: "Lo más habitual es unos 60 minutos antes del ejercicio, aunque depende de la forma: el chicle puede necesitar menos espera que las cápsulas. Prueba en entrenamientos para ver qué te funciona." },
      { q: "¿Todo el mundo nota el mismo efecto?", a: "No. La respuesta varía entre personas por la genética y el consumo habitual. Puede haber efectos no deseados, como peor sueño o ansiedad, y entonces lo razonable es reducir la dosis o prescindir de ella." },
    ],
    sources: [{ name: "Guest et al., 2021. ISSN position stand: caffeine and exercise performance", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221" }],
    cta: { label: "Preparar mi plan de carbohidratos", to: "/calculadora-carbohidratos-deporte" },
    products: [{ name: "Geles con cafeína", note: "Mira los miligramos de cafeína y los gramos de carbohidrato por unidad antes de elegir.", query: "geles con cafeína deporte" }],
    offerProductIds: ["gel-caffeine"],
  },
  {
    slug: "dextrosa-en-polvo-ciclismo-cuando-tiene-sentido",
    title: "Dextrosa en polvo para salidas largas: qué es y cuándo tiene sentido",
    description: "La dextrosa es glucosa en polvo, una forma sencilla de añadir carbohidratos a la botella. Cuándo encaja, qué límites tiene y cómo probarla sin sorpresas digestivas.",
    date: "2026-12-31",
    sport: "cycling",
    body: [
      "La dextrosa es el nombre comercial de la glucosa en forma de polvo. Es un carbohidrato simple que se disuelve bien en agua y que se usa para añadir gramos de carbohidrato a la botella sin sabores ni extras. No es un producto mágico: hace lo mismo que otras fuentes de carbohidrato, solo que de una forma muy sencilla de dosificar.",
      "Tiene más sentido en salidas largas o intensas, donde el cuerpo agradece un aporte constante. En esfuerzos de menos de 60 minutos, una revisión sobre el malestar digestivo durante el ejercicio indica que no hace falta ingerir grandes cantidades de carbohidratos. Para el resto, usa el rango habitual de 30–60 g/h en salidas de 1 a 2,5 horas (ACSM 2016) y calcula cuántos gramos aportaría tu botella.",
      "Un matiz importante: la dextrosa es solo glucosa. La literatura describe que mezclar glucosa con fructosa permite aprovechar dos transportadores intestinales distintos (SGLT1 y GLUT5) y absorber más carbohidrato por hora. Si tu plan se acerca a cifras altas, quizá te interese combinar dextrosa con otra fuente que aporte fructosa, como algunos geles o la miel. Si te quedas en el rango habitual, la dextrosa sola es suficiente.",
      "Cuidado con la concentración. El mismo trabajo menciona que una bebida de competición suele moverse entre el 5 % y el 8 % de carbohidrato, y que tomar mucho más puede aumentar las náuseas. En la práctica: no sobrecargues la botella para ir más rápido, reparte los gramos entre bebida y comida y bebe a sorbos.",
      "Como con cualquier producto, pruébala antes. El intestino tolera mejor lo que está acostumbrado a recibir, así que empieza con una cantidad moderada en entrenamientos y sube poco a poco si lo toleras. Nunca la estrenes el día de una marcha importante. Si tienes diabetes u otra condición que afecte al metabolismo de la glucosa, consulta antes con un profesional sanitario.",
      "Al elegir producto, comprueba que la etiqueta indique solo dextrosa o glucosa, sin mezclas que no necesites, y calcula los gramos por ración para saber cuánto añadir a cada botella. Los recuadros y enlaces de esta guía son contenido patrocinado: si compras a través de ellos puedo recibir una comisión, sin coste extra para ti. El consejo de arriba es el mismo con o sin compra.",
    ],
    faqs: [
      { q: "¿Dextrosa o maltodextrina?", a: "Ambas aportan carbohidrato. La dextrosa es glucosa pura y la maltodextrina es una cadena de glucosa; lo importante es el total de gramos por hora y cómo las toleras." },
      { q: "¿La necesito para salir en bici?", a: "No. Plátano, pan, miel o un gel cubren el mismo objetivo. La dextrosa es una opción cómoda para dosificar carbohidrato en la botella." },
      { q: "¿Cuánta puedo poner en la botella?", a: "Parte de los gramos por hora que necesites y repártelos entre bebida y comida. Una bebida de competición suele rondar el 5–8 % de carbohidrato; empieza por debajo y ajusta con la práctica." },
    ],
    sources: [
      { name: "Prado de Oliveira y Burini, 2014. Carbohydrate-dependent, exercise-induced gastrointestinal distress", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4210913" },
      SRC_THOMAS,
    ],
    cta: { label: "Calcular mi plan de carbohidratos", to: "/calculadora-carbohidratos-deporte" },
    products: [{ name: "Dextrosa en polvo", note: "Comprueba que sea solo dextrosa y calcula los gramos por ración.", query: "dextrosa en polvo" }],
    offerProductIds: ["cho-drink"],
  },
  {
    slug: "proteina-despues-de-entrenar-cuanta-y-cuando",
    title: "Proteína después de entrenar: cuánta necesitas y cuándo importa de verdad",
    description: "Qué dice la posición de la ISSN sobre la proteína en el deporte: rango diario por kilo, dosis por toma, el momento y cuándo tiene sentido un suplemento o una barrita.",
    date: "2027-01-01",
    body: [
      "La proteína es de los temas donde más mitos circulan: batidos a contrarreloj, ventanas de minutos, cifras enormes. La posición de la Sociedad Internacional de Nutrición Deportiva (ISSN, Jäger et al., 2017) es bastante más tranquila y práctica de lo que sugiere el marketing.",
      "Para la mayoría de personas que entrenan, el documento considera suficiente una ingesta de 1,4 a 2,0 g de proteína por kilo de peso y día. Como ejemplo de cálculo, una persona de 70 kg estaría entre unos 98 y 140 g al día. Hay rangos más altos para casos concretos, como deportistas de fuerza en periodos de déficit calórico, pero no son el punto de partida para quien entrena por salud o afición.",
      "Por toma, la ISSN habla de unos 0,25 g por kilo de peso o una dosis absoluta de 20 a 40 g de proteína de buena calidad, repartida idealmente cada 3 o 4 horas a lo largo del día. Es decir, importa más el reparto y el total diario que concentrar todo en un único batido.",
      "Sobre el momento, el mismo documento indica que el mejor momento probablemente depende de la tolerancia individual, y que el efecto del ejercicio sobre la construcción muscular dura al menos 24 horas. No hay que correr a tomar nada en minutos: una comida normal después de entrenar, o antes, cumple. La guía de recuperación de este blog parte de la misma idea.",
      "La comida real puede cubrir las necesidades; la ISSN recomienda incluso priorizar fuentes que aporten todos los aminoácidos esenciales. El suplemento o la barrita son una comodidad para cuando no llegas a una comida, viajas o te cuesta sumar gramos, no un requisito. Si decides usarlos, mira en la etiqueta los gramos de proteína por ración, la lista de ingredientes y que no incluya extras que no necesitas.",
      "Si tienes una enfermedad renal u otra condición médica, estás embarazada o tomas medicación, consulta con un profesional sanitario antes de aumentar la proteína o empezar un suplemento. Los enlaces y recuadros de esta guía son contenido patrocinado: si compras a través de ellos puedo recibir una comisión, sin coste extra para ti. El consejo es el mismo con o sin compra.",
    ],
    faqs: [
      { q: "¿Cuánta proteína necesito al día si entreno?", a: "La ISSN considera suficiente 1,4–2,0 g por kilo de peso y día para la mayoría de personas que hacen ejercicio. Multiplica por tu peso y reparte el resultado en varias comidas." },
      { q: "¿Tengo que tomarla justo al terminar?", a: "No. Según la ISSN, el mejor momento probablemente es cuestión de tolerancia individual y el efecto del entrenamiento dura al menos 24 horas. Una comida normal con proteína es suficiente." },
      { q: "¿Necesito un batido o una barrita proteica?", a: "No son necesarios. Sirven como opción cómoda cuando no puedes hacer una comida; si no, huevos, lácteos, legumbres, carne o pescado cubren el mismo objetivo." },
    ],
    sources: [{ name: "Jäger et al., 2017. ISSN position stand: protein and exercise", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153" }],
    cta: { label: "Leer la guía de recuperación", to: "/blog/recuperacion-despues-de-entrenar" },
    products: [{ name: "Proteína en polvo", note: "Comprueba los gramos de proteína por ración y la lista de ingredientes.", query: "proteína whey en polvo" }],
    offerProductIds: ["protein-bar"],
  },
];

ARTICLES.push(...PRODUCT_ARTICLES);

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}
