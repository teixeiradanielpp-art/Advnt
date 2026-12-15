(() => {
  "use strict";

  const MAX_DIA = 24;
  const STORE = "advent-visitados-v1";

  // As contas e palavras-passe são agora verificadas exclusivamente no servidor Netlify.

  // Artículos de la tienda (se pueden cambiar o ampliar más adelante).
  const LOJA = [
    { id: "arequipe", nome: "Arequipe", emoji: "🍮", preco: 100, img: "photos/arequipe.png", desc: "Un dulce riquísimo" },
    { id: "cupon",   nome: "Cupon", emoji: "📸", preco: 300, img: "photos/cupon.png", desc: "Tendras un cupon especial." },
    { id: "deseo",  nome: "Deseooooo",  emoji: "⭐", preco: 700, img: "photos/misterio.png", desc: "Un deseo más en la estrella." }
  ];

  // Interruptor de la tienda: false = no disponible (no se puede comprar nada).
  // Cuando quieras habilitarla, cambia false por true.
  const LOJA_ATIVA = true;

  // Tamaño (en píxeles) de las fotos de los artículos de la tienda.
  const LOJA_IMG_TAM = 110;

  // Créditos, prémios e compras são guardados exclusivamente no servidor.

  // Zona horaria del calendario: los días cambian a medianoche en España.
  const TZ = "Europe/Madrid";

  // Días que aparecen en el árbol (de la base a la estrella, izquierda → derecha).
  const DIAS = [1, 5, 10, 15, 20, 24];

  // Posiciones de los adornos en el árbol, de la estrella (arriba) a la base.
  // Base: 1 5 10 · medio: 15 20 · arriba: 24
  const POSICOES = [
    [[320, 175]],                                  // 24
    [[245, 375], [395, 375]],                      // 15 20 (centrados)
    [[185, 505], [320, 505], [455, 505]]           // 1 5 10
  ];

  const CORES = ["#c0392b", "#e1a12a", "#3b7fb5", "#1d6b45", "#d35400", "#8e3b46"];

  // Leyendas de los 24 días. Puedes cambiarlas por el texto que quieras.
  const LEGENDAS = {
    1:  "La Navidad empieza con una luz 🎄",
    2:  "Luces que calientan el corazón ✨",
    3:  "La primera nieve del año ❄️",
    4:  "Un destello de felicidad 🌟",
    5:  "Regalos y sonrisas 🎁",
    6:  "El olor a Navidad está en el aire 🕯️",
    7:  "Todo empieza con un árbol 🌲",
    8:  "Noche de luces y magia 🌙",
    9:  "Un regalo envuelto con cariño 🎀",
    10: "El bosque también celebra 🌲",
    11: "Lo mejor de estas fechas es compartir 🎉",
    12: "Cada luz cuenta una historia ✨",
    13: "Un rincón lleno de espíritu navideño 🏡",
    14: "Mercadillos, canela y alegría 🎄",
    15: "Tradiciones que se repiten cada año ❤️",
    16: "Bolas de colores, recuerdos eternos 💙",
    17: "Adornos hechos con cariño 🧵",
    18: "La Navidad llega a todas partes 🌍",
    19: "Rojo, verde y dorado ❤️💚💛",
    20: "La magia está en los detalles ✨",
    21: "Un rincón de pura alegría 🎁",
    22: "Casi está... quedan pocos días ⏳",
    23: "Nochebuena de sueños 🎅",
    24: "¡Feliz Navidad! 🎄🎁✨"
  };

  // Días que muestran vídeo en vez de foto. Ej.: 3: "photos/3.mp4"
  // (vacío por ahora: todos los días muestran foto)
  const VIDEOS = {};

  // Fotos intercambiadas entre los días 10 y 15 (el archivo no se renombra).
  const FOTO_DIA = { 10: 15, 15: 10 };

  // Enigma antes da foto. Deja {} para desactivarlo.
  // Cada opción puede ser un texto o { texto, foge, cliques }.
  // "correta" se compara con el texto de la opción (sin distinguir mayúsculas).
  const PERGUNTAS = {
    5: {
      pergunta: "¿Quién es la persona más paciente?",
      opcoes: [
        { texto: "Ruthmaglis", foge: true },
        "Daniel",
        { texto: "Oscar", cliques: 5 }
      ],
      correta: "Oscar",
      dica: "Piensa bien… hay que ser paciente"
    }
  };

  // Juegos antes de la foto (además de los enigmas). Deja {} para desactivarlos.
  const JOGOS = { 1: "romano", 10: "musculacao", 15: "labirinto", 20: "boneco" };

  // Pregunta que aparece DESPUÉS del mini juego (días 1, 10, 15 y 20).
  const PERGUNTAS_DEPOIS = {
    1: {
      pergunta: "¿Quién soy yo? 🤪❤️",
      texto: `Ella es una amiga que está completamente loca, de esas que nunca sabes con qué ocurrencia va a salir, pero que hacen que cada momento sea inolvidable. Tiene un corazón enorme y una bondad que se nota en cada pequeño gesto. Es una excelente oyente, de esas personas que siempre están dispuestas a escuchar, aconsejar y acompañar, incluso cuando no saben muy bien qué decir.

También es bastante celosa y dramática, capaz de convertir la situación más pequeña en toda una novela, pero eso forma parte de su encanto. A veces exagera, se enfada por tonterías y hace mil dramas, pero detrás de todo eso hay un corazón que siente muchísimo y que quiere de verdad.

Es una mezcla de locura, ternura, celos, risas y mucho cariño. Una amiga que, con su manera tan única de ser, consigue dejar huella en la vida de quienes tienen la suerte de conocerla. Porque, aunque esté un poquito loca, tiene un alma preciosa y es de esas personas que no se encuentran todos los días.`,
      opcoes: ["Ruth", "Negra", "Oscar", "Daniel", "Celina"],
      correta: "Ruth",
      dica: "No es esa… piensa en quién se esconde detrás de estas palabras."
    },
    10: {
      pergunta: "¿Quién soy yo? 😅❤️",
      texto: `Es una persona con una personalidad fuerte, de esas que no pasan desapercibidas. A veces se busca problemas donde ni siquiera los hay, hace berrinches por cosas pequeñas y consigue enfadarse sola antes de que a alguien le dé tiempo a hacerle nada. Tiene el don de complicar lo que podría ser sencillo, de emperrarse con los detalles y de ponerse de mal humor sin que los demás entiendan muy bien por qué.

Es terca, un poquito dramática y, a veces, difícil de aguantar. Le gusta tener razón, incluso cuando sabe que quizá no la tenga, y puede convertir una tontería en una gran discusión. Pero, detrás de ese carácter complicado, hay un corazón enorme y muy querido.

Es de esas personas que pueden refunfuñar, quejarse y hacer berrinches, pero que también saben cuidar, preocuparse y demostrar cariño a su manera. Tiene una dulzura que no siempre muestra a primera vista, pero que aparece en los pequeños gestos y en la forma en que quiere a los demás.

En el fondo, es una mezcla de mal carácter con buen corazón, de berrinches con abrazos, de terquedad con cariño. Puede dar algo de trabajo, es verdad, pero también tiene un lado tan genuino y especial que es imposible no quererla.`,
      opcoes: ["Ruth", "Negra", "Oscar", "Daniel", "Celina"],
      correta: "Negra",
      dica: "No es esa… piensa en quién se esconde detrás de estas palabras."
    },
    15: {
      pergunta: "¿Quién soy yo? 🌻❤️",
      texto: `Encuentra siempre fuerzas para seguir luchando. Es querida, cariñosa y tiene una manera especial de hacer más bonitos los días de los demás, incluso cuando sus propios días no son tan fáciles.

Le encanta perderse en la belleza de los paisajes, quedarse contemplando una puesta de sol y encontrar paz en las pequeñas cosas que, para muchos, pasan desapercibidas. Tiene un alma libre, un corazón de niña y unas ganas enormes de jugar, reír y ver el mundo con esa magia de quien todavía cree en la belleza de todo. Pero, a veces, se obliga a vestir el traje de adulta, intenta mostrar fuerza, madurez y que tiene todo bajo control, incluso cuando, por dentro, solo querría poder ser pequeñita, despreocupada y dejar que la cuiden también.

Siente una pasión especial por los girasoles, quizá porque, igual que ellos, busca siempre la luz, incluso después de los días más grises. Está hecha de fuerza y sensibilidad, de valentía y dulzura, de una mujer que intenta ser fuerte por fuera, pero que nunca dejó morir a la niña bonita que guarda dentro de sí.`,
      opcoes: ["Ruth", "Negra", "Daniel", "Oscar", "Celina"],
      correta: "Celina",
      dica: "No es esa… piensa en quién se esconde detrás de estas palabras."
    },
    20: {
      pergunta: "Dicen que los poetas perdieron la voz, que los pintores soltaron los pinceles y que las estrellas se apagaron de envidia. Todo por culpa de una sola persona, tan hermosa que el mundo no sabe qué hacer con tanta perfección. ¿Quién es ella?",
      opcoes: ["Ruth", "Negra", "Celina", "Daniel"],
      correta: "Daniel",
      desaparecer: true,
      risada: true
    }
  };

  // Día 15: levantamientos necesarios para desbloquear la foto.
  const REPETICOES = 35;

  // Día 20: piezas del muñeco de nieve y mensaje al colocarlas.
  const BONECO_PECAS = {
    nariz: "¡Nariz de zanahoria! 🥕",
    botoes: "¡Botones de carbón! 🔘",
    olhos: "¡Ojos brillantes! 👀",
    chapeu: "¡Sombrero elegante! 🎩",
    bufanda: "¡Bufanda calentita! 🧣",
    bracos: "¡Brazos de ramita! 🌿"
  };
  const BONECO_TOTAL = Object.keys(BONECO_PECAS).length;

  // Laberinto mágico del día 10 (15×15). "#" = muro de hielo, "S" = salida, "E" = regalo.
  const LABIRINTO = [
    "###############",
    "#S..#.......#.#",
    "###.#.#.###.#.#",
    "#.#.#.#...#...#",
    "#.#.###.#.###.#",
    "#.#...#.#.#.#.#",
    "#.###.###.#.#.#",
    "#...#.....#...#",
    "#.#.#######.###",
    "#.#.....#...#.#",
    "#.###.###.###.#",
    "#.#.#.....#...#",
    "#.#.#######.#.#",
    "#...........#E#",
    "###############"
  ];

  // Casillas que ilumina la estrella (radio en casillas). Menos = más difícil.
  const RAIO_NEVOA = 2;

  // Laberinto de Roma del día 1 (13×13): Oscar (👦) busca a Ruth (👧).
  const LABIRINTO_ROMANO = [
    "#############",
    "#S....#.....#",
    "#####.#.###.#",
    "#...#.#...#.#",
    "#.#.#.#.#.#.#",
    "#E#.#.#.#.#.#",
    "###.#.###.#.#",
    "#...#.#...#.#",
    "#.###.#.###.#",
    "#...#...#.#.#",
    "#.#.#####.#.#",
    "#.#.........#",
    "#############"
  ];

  // Ajustes del laberinto de Roma (sin niebla, con corazones).
  const ROMANO = {
    mapa: LABIRINTO_ROMANO,
    jogador: "👦",
    objetivo: "👧",
    rastro: "❤",
    tema: "romano",
    nevoa: false,
    instrucao: "Oscar tiene que encontrar a Ruth en el laberinto de Roma 💘",
    aria: "Laberinto de Roma: lleva a Oscar hasta Ruth con las flechas, deslizando el dedo o con los botones",
    vitoria: "💘 ¡Oscar encontró a Ruth! 💘"
  };

  // Laberinto del día 15 (19×19): casillas grandes para que la estrella y el sol queden centrados.
  const LABIRINTO_SOL = [
    "###################",
    "#S................#",
    "#################.#",
    "#.....#.#...#.....#",
    "#.###.#.#.#.#.#####",
    "#.#.....#.#...#...#",
    "#.#.#####.#######.#",
    "#.#...#...#.......#",
    "#.###.#.#####.###.#",
    "#...#.#.....#...#.#",
    "#.#.#.#####.#.#.#.#",
    "#.#.#.#.....#.#.#.#",
    "###.#.#.#######.#.#",
    "#...#.#.#.......#.#",
    "#.###.#.#.#.#####.#",
    "#...#E#.#.#.#...#.#",
    "#.#.###.###.#.###.#",
    "#.#.........#.....#",
    "###################"
  ];

  // Ajustes del laberinto del día 15: la estrella llega hasta el sol.
  const SOL = {
    mapa: LABIRINTO_SOL,
    objetivo: "☀️",
    tema: "sol",
    instrucao: "Lleva la estrella ✦ hasta el sol ☀️ entre la niebla",
    aria: "Laberinto mágico: mueve la estrella hasta el sol con las flechas, deslizando el dedo o con los botones",
    vitoria: "☀️ ¡Llegaste hasta el sol! ☀️",
    raio: 3,
    corre: true
  };

  const arvore = document.getElementById("arvore");
  const estado = document.getElementById("estado");
  const modal = document.getElementById("modal");
  const titulo = document.getElementById("modal-titulo");
  const foto = document.getElementById("modal-foto");
  const video = document.getElementById("modal-video");
  const legenda = document.getElementById("modal-legenda");
  const btnFechar = document.getElementById("fechar");
  const btnRepetir = document.getElementById("repetir-dia");
  const btnAnterior = document.getElementById("anterior");
  const btnSeguinte = document.getElementById("seguinte");
  const quiz = document.getElementById("quiz");
  const quizTexto = document.getElementById("quiz-texto");
  const quizPergunta = document.getElementById("quiz-pergunta");
  const quizOpcoes = document.getElementById("quiz-opcoes");
  const quizFeedback = document.getElementById("quiz-feedback");
  const risada = document.getElementById("risada");
  const historia = document.getElementById("historia");
  const historiaTexto = document.getElementById("historia-texto");
  const jogo = document.getElementById("jogo");
  const labirinto = document.getElementById("labirinto");
  const tabuleiro = document.getElementById("tabuleiro");
  const jogador = document.getElementById("jogador");
  const jogoFeedback = document.getElementById("jogo-feedback");
  const labirintoBloco = document.getElementById("labirinto-bloco");
  const labInstrutcao = document.getElementById("lab-instrucao");
  const musculacaoBloco = document.getElementById("musculacao-bloco");
  const musculacao = document.getElementById("musculacao");
  const barra = document.getElementById("barra");
  const atleta = document.getElementById("atleta");
  const levantamentos = document.getElementById("levantamentos");
  const repeticoes = document.getElementById("repeticoes");
  const muscInstrucao = document.getElementById("musc-instrucao");
  const botaoLevantar = document.getElementById("levantar");
  const bonecoBloco = document.getElementById("boneco-bloco");
  const bonecoJogo = document.getElementById("boneco");
  const bonecoInstrucao = document.getElementById("boneco-instrucao");
  const bonecoPostas = document.getElementById("boneco-postas");
  const bonecoPecas = [...document.querySelectorAll("#boneco .boneco-peca")];
  const bonecoPalco = document.querySelector("#boneco .boneco-palco");
  const deseoModal = document.getElementById("deseo-modal");
  const deseoForm = document.getElementById("deseo-form");
  const deseoNome = document.getElementById("deseo-nome");
  const deseoTexto = document.getElementById("deseo-texto");
  const deseoEstado = document.getElementById("deseo-estado");
  const deseoFechar = document.getElementById("deseo-fechar");
  const estrelaModal = document.getElementById("estrela-modal");
  const estrelaForm = document.getElementById("estrela-form");
  const estrelaNome = document.getElementById("estrela-nome");
  const estrelaEstado = document.getElementById("estrela-estado");
  const estrelaPremio = document.getElementById("estrela-premio");
  const estrelaPremioNome = document.getElementById("estrela-premio-nome");
  const estrelaFechar = document.getElementById("estrela-fechar");
  const contaAbrir = document.getElementById("conta-abrir");
  const contaInfo = document.getElementById("conta-info");
  const contaPessoa = document.getElementById("conta-pessoa");
  const contaSaldo = document.getElementById("conta-saldo");
  const contaSair = document.getElementById("conta-sair");
  const adminAbrir = document.getElementById("admin-abrir");
  const adminModal = document.getElementById("admin-modal");
  const adminFechar = document.getElementById("admin-fechar");
  const adminEstado = document.getElementById("admin-estado");
  const adminUtilizadores = document.getElementById("admin-utilizadores");
  const adminEditar = document.getElementById("admin-editar");
  const adminNome = document.getElementById("admin-nome");
  const adminSaldo = document.getElementById("admin-saldo");
  const adminValor = document.getElementById("admin-valor");
  const adminNota = document.getElementById("admin-nota");
  const adminSomar = document.getElementById("admin-somar");
  const adminSubtrair = document.getElementById("admin-subtrair");
  const adminVoltar = document.getElementById("admin-voltar");
  const adminHistorico = document.getElementById("admin-historico");
  const lojaAbrir = document.getElementById("loja-abrir");
  const loginModal = document.getElementById("login-modal");
  const loginForm = document.getElementById("login-form");
  const loginUser = document.getElementById("login-user");
  const loginPass = document.getElementById("login-pass");
  const loginErro = document.getElementById("login-erro");
  const loginFechar = document.getElementById("login-fechar");
  const lojaModal = document.getElementById("loja-modal");
  const lojaFechar = document.getElementById("loja-fechar");
  const lojaItens = document.getElementById("loja-itens");
  const lojaCreditos = document.getElementById("loja-creditos");
  const lojaEstado = document.getElementById("loja-estado");
  const inventarioAbrir = document.getElementById("inventario-abrir");
  const inventarioFechar = document.getElementById("inventario-fechar");
  const inventarioModal = document.getElementById("inventario-modal");
  const inventarioVazio = document.getElementById("inventario-vazio");
  const inventarioItens = document.getElementById("inventario-itens");
  const creditosAviso = document.getElementById("creditos-aviso");

  const params = new URLSearchParams(window.location.search);
  const demo = params.get("demo") === "1";
  const linkDemo = document.getElementById("link-demo");
  const linkReal = document.getElementById("link-real");
  if (linkDemo) linkDemo.hidden = demo;
  if (linkReal) linkReal.hidden = !demo;

  // Fecha actual en la zona horaria de España, independientemente del equipo.
  function fechaMadrid() {
    const partes = new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const valor = (tipo) => Number(partes.find((p) => p.type === tipo).value);
    return { ano: valor("year"), mes: valor("month") - 1, dia: valor("day") };
  }

  function visitados() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORE) || "[]"));
    } catch (e) {
      return new Set();
    }
  }

  function marcarVisitado(dia) {
    const s = visitados();
    s.add(dia);
    try {
      localStorage.setItem(STORE, JSON.stringify([...s]));
    } catch (e) {
      /* almacenamiento no disponible: no es grave */
    }
  }

  // Deseos escritos al abrir un regalo (se guardan en este dispositivo).
  const STORE_DESEOS = "advent-deseos-v1";

  function desejos() {
    try {
      return JSON.parse(localStorage.getItem(STORE_DESEOS) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function guardarDesejo(indice, dados) {
    const todos = desejos();
    todos[indice] = dados;
    try {
      localStorage.setItem(STORE_DESEOS, JSON.stringify(todos));
    } catch (e) {
      /* almacenamiento no disponible: no es grave */
    }
  }

  function diasAbertos() {
    if (demo) return MAX_DIA;
    const { mes, dia } = fechaMadrid(); // 0 = enero, 11 = diciembre
    if (mes === 11) return Math.min(MAX_DIA, dia);
    if (mes < 11) return 0;
    return MAX_DIA; // enero en adelante: mantiene visibles todos los días del año anterior
  }

  // Desfase (em ms) entre a hora de Madrid e o UTC num dado instante.
  function offsetMadrid(instante) {
    const p = new Intl.DateTimeFormat("en-US", {
      timeZone: TZ,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).formatToParts(new Date(instante)).reduce((acc, x) => {
      acc[x.type] = x.value;
      return acc;
    }, {});
    const comoUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return comoUTC - instante;
  }

  // Instante exato em que é meia-noite em Madrid (mes: 0 = janeiro).
  function meiaNoiteMadrid(ano, mes, dia) {
    const palpite = Date.UTC(ano, mes, dia, 0, 0, 0);
    let t = palpite - offsetMadrid(palpite);
    t = palpite - offsetMadrid(t);
    return t;
  }

  // Instante em que o calendário abre (1 de dezembro, 00:00 de Madrid).
  function alvoAbertura() {
    const { ano, mes } = fechaMadrid();
    return meiaNoiteMadrid(mes === 11 ? ano + 1 : ano, 11, 1);
  }

  // Contagem decrescente: dias, horas, minutos e segundos.
  const CD = {
    caixa: document.getElementById("contagem"),
    d: document.getElementById("cd-d"),
    h: document.getElementById("cd-h"),
    m: document.getElementById("cd-m"),
    s: document.getElementById("cd-s")
  };
  let timerContagem = null;
  let alvoContagem = 0;

  function pararContagem() {
    if (timerContagem) {
      clearInterval(timerContagem);
      timerContagem = null;
    }
    if (CD.caixa) CD.caixa.hidden = true;
  }

  function mostrarContagem(mostrar) {
    if (!CD.caixa) return;
    if (!mostrar) {
      pararContagem();
      return;
    }
    if (timerContagem) return;
    alvoContagem = alvoAbertura();
    CD.caixa.hidden = false;

    const tique = () => {
      const resta = alvoContagem - Date.now();
      if (resta <= 0) {
        pararContagem();
        render(); // já é 1 de dezembro em Madrid: abre o dia 1
        return;
      }
      const total = Math.floor(resta / 1000);
      CD.d.textContent = String(Math.floor(total / 86400));
      CD.h.textContent = String(Math.floor((total % 86400) / 3600)).padStart(2, "0");
      CD.m.textContent = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
      CD.s.textContent = String(total % 60).padStart(2, "0");
    };

    tique();
    timerContagem = setInterval(tique, 250);
  }

  function atualizarEstado(abertos) {
    if (abertos === 0) {
      estado.textContent = "⏳ El calendario se abre el 1 de diciembre";
      mostrarContagem(true);
      return;
    }

    mostrarContagem(false);

    if (demo) {
      estado.textContent = "🔓 Modo demostración — todos los días abiertos";
    } else if (abertos < MAX_DIA) {
      const n = DIAS.filter((d) => d <= abertos).length;
      estado.textContent = `🎁 ${n} de ${DIAS.length} días abiertos`;
    } else {
      estado.textContent = `🎄 Todos los ${DIAS.length} días abiertos — ¡Feliz Navidad!`;
    }
  }

  function enfeiteSVG(dia, x, y, bloqueado, jaVisto) {
    const cor = CORES[dia % CORES.length];
    const n = String(dia).padStart(2, "0");
    const rotulo = bloqueado ? `Día ${dia} bloqueado` : `Abrir foto del día ${dia}`;
    let extra = "";

    if (bloqueado) {
      extra = `<text class="numero" x="${x + 15}" y="${y + 14}" font-size="13">🔒</text>`;
    } else if (jaVisto) {
      extra = `
        <circle class="visto" cx="${x + 17}" cy="${y + 16}" r="10"></circle>
        <text class="visto-txt" x="${x + 17}" y="${y + 20}">✓</text>`;
    }

    return `
      <g class="bola${bloqueado ? " bloqueada" : !jaVisto ? " novo" : ""}" data-dia="${dia}"
         role="button" tabindex="${bloqueado ? -1 : 0}" aria-label="${rotulo}">
        <line class="fio-enfeite" x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 13}"></line>
        <rect class="pino" x="${x - 4}" y="${y - 17}" width="8" height="5" rx="1"></rect>
        ${!bloqueado && !jaVisto ? `<circle class="halo" cx="${x}" cy="${y}" r="22"></circle>` : ""}
        <circle class="corpo" cx="${x}" cy="${y}" r="22" fill="${cor}"></circle>
        <ellipse class="brilho" cx="${x - 7}" cy="${y - 9}" rx="6" ry="3.5" transform="rotate(-30 ${x - 7} ${y - 9})"></ellipse>
        <text class="numero" x="${x}" y="${y + 6}" text-anchor="middle">${n}</text>
        ${extra}
      </g>`;
  }

  // ---- Aldea navideña de fondo: casitas de jengibre, muñecos de galleta y bastones de caramelo ----
  const CASA_COR = "#a9693a";
  const GLASEADO = "#fffdf7";

  // Casita de jengibre: paredes, tejado con glaseado y nieve, chimenea, ventana encendida y puerta con corona.
  function casaSVG(id, x, base, w, h, tejado, atraso) {
    const altoTejado = w * 0.5;
    const cima = base - h - altoTejado;
    const cx = x + w / 2;
    const izq = x - w * 0.1;
    const der = x + w * 1.1;
    const parede = base - h;
    let gotas = "";
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      // gotas de glaseado a lo largo del borde inferior del tejado
      gotas += `<circle cx="${(izq + (der - izq) * t).toFixed(1)}" cy="${(parede + 1).toFixed(1)}" r="${(w * 0.036).toFixed(1)}" fill="${GLASEADO}"></circle>`;
    }
    const jw = w * 0.24, jh = h * 0.36;
    const jx = x + w * 0.14, jy = parede + h * 0.2;
    const pw = w * 0.22, ph = h * 0.64;
    const px = x + w * 0.6, py = base - ph;
    return `
      <g class="casa" data-casa="${id}" role="button" tabindex="0" aria-label="Abrir casita ${id + 1}">
        <rect x="${izq.toFixed(1)}" y="${cima.toFixed(1)}" width="${(der - izq).toFixed(1)}" height="${(base - cima).toFixed(1)}" fill="transparent" pointer-events="all"></rect>
        <rect x="${x}" y="${parede}" width="${w}" height="${h}" rx="2" fill="${CASA_COR}"></rect>
        <rect x="${x}" y="${base - 4}" width="${w}" height="4" fill="${GLASEADO}" opacity=".9"></rect>
        <rect x="${(cx + w * 0.2).toFixed(1)}" y="${(cima + altoTejado * 0.18).toFixed(1)}" width="${(w * 0.13).toFixed(1)}" height="${(altoTejado * 0.5).toFixed(1)}" fill="#8a5230"></rect>
        <rect x="${(cx + w * 0.18).toFixed(1)}" y="${(cima + altoTejado * 0.12).toFixed(1)}" width="${(w * 0.17).toFixed(1)}" height="${(w * 0.05).toFixed(1)}" rx="2" fill="${GLASEADO}"></rect>
        <path d="M${izq} ${parede} L${cx} ${cima} L${der} ${parede} Z" fill="${tejado}"></path>
        <path d="M${izq} ${parede} L${cx} ${cima} L${der} ${parede}" fill="none" stroke="${GLASEADO}" stroke-width="${(w * 0.07).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"></path>
        ${gotas}
        <circle cx="${cx}" cy="${(cima + altoTejado * 0.5).toFixed(1)}" r="${(w * 0.04).toFixed(1)}" fill="#ffd35c"></circle>
        <circle cx="${(cx - w * 0.16).toFixed(1)}" cy="${(cima + altoTejado * 0.78).toFixed(1)}" r="${(w * 0.035).toFixed(1)}" fill="#e24a3b"></circle>
        <circle cx="${(cx + w * 0.16).toFixed(1)}" cy="${(cima + altoTejado * 0.78).toFixed(1)}" r="${(w * 0.035).toFixed(1)}" fill="#3fbf7f"></circle>
        <circle class="janela-brilho" cx="${(jx + jw / 2).toFixed(1)}" cy="${(jy + jh / 2).toFixed(1)}" r="${(jw * 0.95).toFixed(1)}" style="animation-delay:${atraso}s"></circle>
        <rect class="janela" x="${jx.toFixed(1)}" y="${jy.toFixed(1)}" width="${jw.toFixed(1)}" height="${jh.toFixed(1)}" rx="2" style="animation-delay:${atraso}s"></rect>
        <path d="M${(jx + jw / 2).toFixed(1)} ${jy.toFixed(1)} V${(jy + jh).toFixed(1)} M${jx.toFixed(1)} ${(jy + jh / 2).toFixed(1)} H${(jx + jw).toFixed(1)}" stroke="${GLASEADO}" stroke-width="1.6"></path>
        <rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(pw / 2).toFixed(1)}" fill="#6e3d22"></rect>
        <circle cx="${(px + pw * 0.75).toFixed(1)}" cy="${(py + ph * 0.6).toFixed(1)}" r="1.5" fill="#ffd35c"></circle>
        <circle cx="${(px + pw / 2).toFixed(1)}" cy="${(py - 1).toFixed(1)}" r="${(pw * 0.34).toFixed(1)}" fill="none" stroke="#2fa56a" stroke-width="2.6"></circle>
        <circle cx="${(px + pw / 2).toFixed(1)}" cy="${(py + pw * 0.3).toFixed(1)}" r="1.9" fill="#e24a3b"></circle>
      </g>`;
  }

  // Muñeco de galleta con glaseado, botones de gominola y lazo.
  function bolachaSVG(cx, pes, escala, lazo, dist = 0, dur = 18, atraso = 0) {
    return `
      <g class="bolacha-anda" style="--dist:${dist}px;--f:${dist < 0 ? -1 : 1};--dur:${dur}s;--atraso:${atraso}s">
      <g class="bolacha" transform="translate(${cx} ${pes}) scale(${escala})">
       <g class="bolacha-vira">
        <g class="bolacha-corpo">
        <ellipse cx="0" cy="1" rx="19" ry="4" fill="#f4fbff" opacity=".9"></ellipse>
        <g stroke="#b5733c" stroke-width="9" stroke-linecap="round" fill="none">
          <path d="M-16 -22 L-1 -14 L16 -24"></path>
        </g>
        <g stroke="#b5733c" stroke-width="9" stroke-linecap="round" fill="none">
          <path class="perna perna-e" d="M-6 -6 L-9 -1"></path>
          <path class="perna perna-d" d="M6 -6 L9 -1"></path>
        </g>
        <ellipse cx="0" cy="-18" rx="11" ry="14" fill="#b5733c"></ellipse>
        <circle cx="0" cy="-42" r="11" fill="#b5733c"></circle>
        <g fill="${GLASEADO}">
          <circle cx="-17" cy="-24" r="2.6"></circle><circle cx="17" cy="-25" r="2.6"></circle>
          <circle cx="-9" cy="0" r="2.6"></circle><circle cx="9" cy="0" r="2.6"></circle>
          <circle cx="-4" cy="-45" r="1.7"></circle><circle cx="4" cy="-45" r="1.7"></circle>
        </g>
        <path d="M-5 -39 Q0 -34 5 -39" fill="none" stroke="${GLASEADO}" stroke-width="1.8" stroke-linecap="round"></path>
        <path d="M-7 -31 L0 -28 L-7 -25 Z M7 -31 L0 -28 L7 -25 Z" fill="${lazo}"></path>
        <circle cx="0" cy="-20" r="2.6" fill="#e24a3b"></circle>
        <circle cx="0" cy="-12" r="2.6" fill="#3fbf7f"></circle>
        <circle cx="0" cy="-4" r="2.6" fill="#e24a3b"></circle>
        </g>
       </g>
      </g>
      </g>`;
  }

  // Bastón de caramelo a rayas rojas y blancas.
  function bengalaSVG(x, pes) {
    const d = `M${x} ${pes} V${pes - 44} A9 9 0 0 1 ${x + 18} ${pes - 44}`;
    return `
      <g class="bengala">
        <path d="${d}" fill="none" stroke="${GLASEADO}" stroke-width="6.5" stroke-linecap="round"></path>
        <path d="${d}" fill="none" stroke="#e24a3b" stroke-width="6.5" stroke-dasharray="5 5" stroke-linecap="butt"></path>
      </g>`;
  }

  // Colinas nevadas con casitas: a los lados del árbol, en el fondo.
  const ALDEIA_SVG = `
    <g class="aldeia">
      <ellipse class="colina" cx="62" cy="604" rx="160" ry="50"></ellipse>
      <ellipse class="colina" cx="76" cy="452" rx="86" ry="21"></ellipse>
      <ellipse class="colina" cx="580" cy="604" rx="160" ry="50"></ellipse>
      <ellipse class="colina" cx="566" cy="456" rx="86" ry="21"></ellipse>
      ${casaSVG(0, 28, 450, 76, 42, "#2f8f5b", "0.8")}
      ${casaSVG(1, 8, 594, 108, 58, "#c0392b", "0")}
      ${casaSVG(2, 536, 454, 72, 40, "#c0392b", "1.6")}
      ${casaSVG(3, 522, 594, 108, 58, "#2f8f5b", "2.4")}
    </g>`;

  // Primer plano (esquinas de abajo): muñecos de galleta y bastones de caramelo.
  const PRIMEIRO_PLANO_SVG = `
    <g class="primeiro-plano">
      ${bengalaSVG(22, 676)}
      ${bolachaSVG(92, 676, 1.15, "#2fa56a", 105, 17, 0)}
      ${bengalaSVG(600, 676)}
      ${bolachaSVG(548, 676, 1.15, "#e24a3b", -105, 21, 3)}
    </g>`;

  function render() {
    const abertos = diasAbertos();
    const jaVistos = visitados();
    atualizarEstado(abertos);

    // Numeración de la base a la estrella, usando solo los días de la lista DIAS.
    let indice = 0;
    let enfeites = "";
    const linhas = [...POSICOES].reverse(); // de la base a la estrella
    for (const posicoes of linhas) {
      for (const [x, y] of posicoes) {
        const dia = DIAS[indice++];
        enfeites += enfeiteSVG(dia, x, y, dia > abertos, jaVistos.has(dia));
      }
    }

    // Árbol dibujado a mano por capas, con puntas suaves y colores armoniosos.
    const CAMADAS = [
      { apex: 360, base: 570, half: 250, cor: "#0d5c3a" },
      { apex: 292, base: 496, half: 206, cor: "#116b44" },
      { apex: 224, base: 422, half: 166, cor: "#157a4e" },
      { apex: 158, base: 346, half: 126, cor: "#198a58" },
      { apex: 96,  base: 266, half: 86,  cor: "#1d9a63" }
    ];

    function bordaInferior(base, half) {
      const cx = 320;
      return `M${cx + half} ${base - 8}
        Q${cx + half * 0.86} ${base + 13} ${cx + half * 0.64} ${base - 1}
        Q${cx + half * 0.43} ${base + 15} ${cx + half * 0.21} ${base - 1}
        Q${cx} ${base + 17} ${cx - half * 0.21} ${base - 1}
        Q${cx - half * 0.43} ${base + 15} ${cx - half * 0.64} ${base - 1}
        Q${cx - half * 0.86} ${base + 13} ${cx - half} ${base - 8}`;
    }

    let copa = "";
    for (const c of CAMADAS) {
      const b = bordaInferior(c.base, c.half);
      const curvas = b.slice(b.indexOf("Q")); // solo las curvas, sin la "M" inicial
      copa += `<path class="camada" fill="${c.cor}" d="M320 ${c.apex} L${320 + c.half} ${c.base - 8} ${curvas} L320 ${c.apex} Z"></path>`;
      copa += `<path class="neve-copa" d="${b}"></path>`;
      copa += `<path class="borda" d="${b}"></path>`;
    }

    // Guirnaldas discretas con luces cálidas.
    const grinaldas = [
      [136, 528, 320, 566, 504, 524],
      [174, 452, 320, 490, 466, 448],
      [212, 376, 320, 412, 428, 372],
      [252, 300, 320, 334, 388, 296],
      [282, 222, 320, 252, 358, 218]
    ];
    let luzes = "";
    let luzN = 0;
    for (const [x0, y0, cx, cy, x1, y1] of grinaldas) {
      luzes += `<path class="fio-luz" d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}"></path>`;
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
        const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
        const tom = luzN % 2 ? "g" : "r"; // rojas y verdes, alternadas
        const atraso = ((luzN++ * 0.37) % 2.6).toFixed(2);
        luzes += `<circle class="luz-brilho ${tom}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" style="animation-delay:${atraso}s"></circle>`;
        luzes += `<circle class="luz ${tom}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" style="animation-delay:${atraso}s"></circle>`;
      }
    }

    // Regalos colocados, con cintas y lazos coordinados.
    const presentes = [
      [206, 604, 84, 64, "#c0392b", "#f6e6b8"],  // izquierda, grande
      [146, 622, 60, 46, "#e1a12a", "#c0392b"],  // izquierda, pequeño
      [352, 614, 88, 54, "#3b7fb5", "#f6e6b8"],  // derecha, grande
      [442, 598, 62, 70, "#c0392b", "#e1a12a"],  // derecha, alto
      [222, 574, 52, 30, "#3b7fb5", "#e1a12a"],  // sobre el grande de la izquierda
      [368, 584, 46, 30, "#c0392b", "#f6e6b8"]   // sobre el grande de la derecha
    ];
    let presentesSVG = "";
    const meusDesejos = desejos();
    presentes.forEach(([x, y, w, h, cor, laco], i) => {
      const aberto = Boolean(meusDesejos[i]);
      presentesSVG += `
        <g class="presente${aberto ? " aberto" : ""}" data-presente="${i}"
           role="button" tabindex="0" aria-label="Abrir regalo y pedir un deseo">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${cor}"></rect>
          <rect class="interior" x="${x + 4}" y="${y + 3}" width="${w - 8}" height="5" rx="2.5"></rect>
          <rect x="${x}" y="${y + h * 0.34}" width="${w}" height="${Math.max(9, h * 0.17)}" fill="${laco}"></rect>
          <rect x="${x + w * 0.44}" y="${y}" width="${Math.max(10, w * 0.13)}" height="${h}" fill="${laco}"></rect>
          <g class="tampa">
            <rect class="neve-presente" x="${x + 2}" y="${y - 4}" width="${w - 4}" height="10" rx="5"></rect>
            <circle cx="${x + w * 0.44 - 7}" cy="${y - 2}" r="7" fill="${laco}"></circle>
            <circle cx="${x + w * 0.57 + 7}" cy="${y - 2}" r="7" fill="${laco}"></circle>
          </g>
        </g>`;
    });

    arvore.innerHTML = `
      <!-- Árbol por capas suaves, con luces, estrella y regalos -->
      <ellipse class="sombra" cx="320" cy="672" rx="212" ry="12"></ellipse>
      ${ALDEIA_SVG}
      <circle class="halo" cx="320" cy="330" r="252"></circle>
      <rect class="tronco" x="299" y="540" width="42" height="124" rx="5"></rect>
      <path class="tronco-listas" d="M312 590 V650 M322 586 V656 M331 592 V648"></path>
      <ellipse class="neve-tronco" cx="320" cy="664" rx="38" ry="8"></ellipse>
      ${copa}
      ${luzes}
      ${presentesSVG}
      ${PRIMEIRO_PLANO_SVG}
      ${enfeites}
      <g class="estrela-g" data-estrela="1" role="button" tabindex="0"
         aria-label="Toca la estrella para ganar un regalo">
        <circle class="estrela-toque" cx="320" cy="72" r="44"></circle>
        <circle class="brilho-estrela" cx="320" cy="70" r="38"></circle>
        <text class="estrela" x="320" y="88" text-anchor="middle" font-size="58">★</text>
      </g>
    `;
  }

  // Versión de las fotos: cámbiala (1 → 2…) SOLO cuando sustituyas una foto por otra con el
  // mismo nombre. Mientras no cambie, el navegador guarda las fotos en caché y abren al instante.
  const FOTO_VERSAO = "1";

  // Lista de archivos posibles para un día: primero el nombre real (N.jpeg), luego alternativas.
  function fontesFoto(dia) {
    // Fotos intercambiadas entre los días 10 y 15.
    const numero = FOTO_DIA[dia] || dia;
    const n = String(numero).padStart(2, "0");
    return [
      `photos/${numero}.jpeg`,
      `photos/${numero}.jpg`,
      `photos/${n}.jpeg`,
      `photos/${n}.jpg`,
      `photos/${n}.png`,
      `photos/${n}.svg`
    ].map((u) => `${u}?v=${FOTO_VERSAO}`);
  }

  // Descarga la foto en segundo plano (mientras se juega o se cuenta la historia),
  // para que aparezca al instante cuando llegue el momento.
  const fotosPrecargadas = new Set();
  function precargarFoto(dia) {
    const numero = FOTO_DIA[dia] || dia;
    if (VIDEOS[dia] || fotosPrecargadas.has(numero)) return;
    fotosPrecargadas.add(numero);
    const img = new Image();
    img.src = fontesFoto(dia)[0];
  }

  // Muestra la foto; cuando termina de cargar, ejecuta alCargar (revelado y confeti).
  function carregarFoto(dia, alCargar) {
    const fontes = fontesFoto(dia);
    let indice = 0;
    foto.onload = () => {
      foto.onload = null;
      if (alCargar) alCargar();
    };
    foto.onerror = () => {
      indice++;
      if (indice < fontes.length) foto.src = fontes[indice];
    };
    foto.src = fontes[0];
  }

  // Progreso guardado en este móvil (localStorage): un día completado se abre directo en la foto.
  // El botón "Ver otra vez" borra el progreso de ese día para poder repetirlo.
  const STORE_PROGRESSO = "advent-progresso-v1";
  class SetGuardado extends Set {
    constructor(nome) {
      super();
      this.nome = nome;
      try {
        const todos = JSON.parse(localStorage.getItem(STORE_PROGRESSO) || "{}");
        (Array.isArray(todos[nome]) ? todos[nome] : []).forEach((v) => super.add(v));
      } catch (e) { /* sin almacenamiento: funciona solo durante la sesión */ }
    }
    guardar() {
      try {
        const todos = JSON.parse(localStorage.getItem(STORE_PROGRESSO) || "{}");
        todos[this.nome] = [...this];
        localStorage.setItem(STORE_PROGRESSO, JSON.stringify(todos));
      } catch (e) { /* no es grave */ }
    }
    add(v) { super.add(v); this.guardar(); return this; }
    delete(v) { const ok = super.delete(v); this.guardar(); return ok; }
    clear() { super.clear(); this.guardar(); }
  }

  // Respuestas correctas, juegos hechos e historias vistas: se recuerdan entre visitas.
  const respondidas = new SetGuardado("respondidas");
  // Historia antes de la foto: una pantalla por frase, con tiempo (tocar para saltar).
  // Cada frase dura MS_BASE + MS_POR_LETRA × letras; la última dura MS_FINAL.
  const HISTORIAS = {
    24: {
      paragrafos: [
        "Dicen que la Navidad está hecha de luces, de regalos y de mesas llenas.",
        "Pero, al final, lo que se queda es otra cosa: las personas que elegimos tener a nuestro lado.",
        "Los amigos son la familia que uno elige.",
        "Aparecen sin avisar, se quedan cuando el mundo aprieta y se ríen con nosotros de las cosas más pequeñas.",
        "No piden nada a cambio, y aun así lo dan todo: el tiempo, la atención, el hombro, el chiste justo en el momento justo.",
        "Un árbol sin nadie alrededor es solo un árbol adornado. Un regalo sin alguien que lo reciba es solo papel bonito.",
        "Pero basta una buena compañía para que la noche más fría del año se convierta en la más cálida.",
        "El verdadero brillo de la Navidad no está en las luces: está en las personas que nos hacen sentir en casa.",
        "Por eso, esta Navidad, no olvides decirle a quien quieres que lo quieres.",
        "Llama, manda un mensaje, da un abrazo largo. Es el mejor regalo que existe, y no se compra en ninguna tienda.",
        "Feliz Navidad a todos los que hacen que nuestros días valgan la pena."
      ],
      final: "Las quiero mucho ❤️"
    }
  };
  const HISTORIA_MS_BASE = 1800;
  const HISTORIA_MS_POR_LETRA = 50;
  const HISTORIA_MS_FINAL = 3500;
  // Historias vistas en esta sesión (no se guardan): al cerrar, vuelven a contarse.
  const historiasVistas = new SetGuardado("historias");
  let risadaTimer = null;
  let historiaTimer = null;

  function esconderHistoria() {
    if (historiaTimer) clearTimeout(historiaTimer);
    historiaTimer = null;
    historia.hidden = true;
    historia.onclick = null;
    historiaTexto.textContent = "";
  }

  function mostrarHistoria(dia) {
    const h = HISTORIAS[dia];
    const partes = [...h.paragrafos, h.final].filter(Boolean);
    let i = 0;
    historia.hidden = false;

    const seguinte = () => {
      if (historiaTimer) clearTimeout(historiaTimer);
      historiaTimer = null;

      if (i >= partes.length) {
        esconderHistoria();
        historiasVistas.add(dia);
        abrir(dia);
        return;
      }

      const texto = partes[i];
      const ultima = i === partes.length - 1;
      i++;

      historiaTexto.textContent = texto;
      historiaTexto.classList.toggle("historia-final", ultima);
      historiaTexto.classList.remove("historia-entra");
      void historiaTexto.offsetWidth; // reinicia la animación
      historiaTexto.classList.add("historia-entra");

      const ms = ultima ? HISTORIA_MS_FINAL : HISTORIA_MS_BASE + HISTORIA_MS_POR_LETRA * texto.length;
      historiaTimer = setTimeout(seguinte, ms);
    };

    historia.onclick = seguinte;
    seguinte();
  }

  // Día 20: tras acertar, sale una risa enorme durante 3 segundos y luego la foto.
  function mostrarRisada(dia) {
    if (!risada) return;
    if (risadaTimer) clearTimeout(risadaTimer);
    risada.hidden = false;
    risadaTimer = setTimeout(() => {
      risadaTimer = null;
      risada.hidden = true;
      if (!modal.hidden && modal.dataset.dia === String(dia)) abrir(dia);
    }, 3000);
  }

  function esconderRisada() {
    if (risadaTimer) clearTimeout(risadaTimer);
    risadaTimer = null;
    if (risada) risada.hidden = true;
  }

  function mostrarQuiz(dia, q, depois = false) {
    quiz.hidden = false;
    quiz.classList.remove("tremer");
    quizTexto.textContent = q.texto || "";
    quizTexto.hidden = !q.texto;
    quizPergunta.textContent = q.pergunta;
    quizFeedback.textContent = "";
    quizFeedback.className = "quiz-feedback";
    quizOpcoes.innerHTML = "";

    q.opcoes.forEach((opcao) => {
      const texto = typeof opcao === "string" ? opcao : opcao.texto;
      const foge = typeof opcao === "object" && opcao.foge;
      const cliques = (typeof opcao === "object" && Number(opcao.cliques)) || 1;

      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "quiz-opcao";
      botao.textContent = texto;

      if (foge) {
        // Botão impossível de clicar: foge do rato e do toque.
        botao.classList.add("fujona");
        botao.dataset.fugas = "0";
        botao.addEventListener("pointerenter", (e) => fugir(botao, e));
        botao.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          fugir(botao, e);
        });
        botao.addEventListener("click", (e) => {
          e.preventDefault();
          fugir(botao, e);
        });
      } else if (cliques > 1) {
        // Opção "teimosa": só conta ao fim de N cliques, sem mostrar o progresso.
        botao.dataset.cliques = "0";
        botao.dataset.alvo = String(cliques);
        botao.addEventListener("click", () => {
          const n = Number(botao.dataset.cliques) + 1;
          botao.dataset.cliques = String(n);

          if (n >= cliques) {
            responder(dia, q, texto, botao, depois);
            return;
          }

          // Só um pulso, para saberem que o clique contou.
          botao.classList.remove("pulso");
          void botao.offsetWidth;
          botao.classList.add("pulso");
        });
      } else {
        botao.addEventListener("click", () => responder(dia, q, texto, botao, depois));
      }

      quizOpcoes.appendChild(botao);
    });
  }

  // Move o botão para outro sítio, sem tapar as outras opções.
  function fugir(botao) {
    const caixa = botao.offsetParent || quiz; // .modal-conteudo
    const larg = botao.offsetWidth;
    const alt = botao.offsetHeight;
    const baseX = botao.offsetLeft;
    const baseY = botao.offsetTop;

    const minDx = -baseX + 8;
    const maxDx = Math.max(minDx, caixa.clientWidth - baseX - larg - 8);
    const minDy = -baseY + 8;
    const maxDy = Math.max(minDy, caixa.clientHeight - baseY - alt - 8);

    const outros = [...quizOpcoes.querySelectorAll(".quiz-opcao")].filter((b) => b !== botao);

    let escolha = null;
    for (let i = 0; i < 24; i++) {
      const dx = minDx + Math.random() * (maxDx - minDx);
      const dy = minDy + Math.random() * (maxDy - minDy);
      if (Math.abs(dx) < 45 && Math.abs(dy) < 34) continue;

      const x = baseX + dx;
      const y = baseY + dy;
      const tapa = outros.some((o) => (
        x < o.offsetLeft + o.offsetWidth + 10 &&
        x + larg + 10 > o.offsetLeft &&
        y < o.offsetTop + o.offsetHeight + 10 &&
        y + alt + 10 > o.offsetTop
      ));

      if (!tapa) {
        escolha = { dx, dy };
        break;
      }
    }

    if (!escolha) escolha = { dx: maxDx, dy: minDy };
    botao.style.transform = `translate(${escolha.dx.toFixed(1)}px, ${escolha.dy.toFixed(1)}px)`;

    const n = Number(botao.dataset.fugas || 0) + 1;
    botao.dataset.fugas = String(n);
    if (n === 3) {
      quizFeedback.textContent = "Ruthmaglis se escapa… quizá no sea la respuesta 😉";
      quizFeedback.className = "quiz-feedback";
    }
  }

  function esconderQuiz() {
    quiz.hidden = true;
    quiz.classList.remove("tremer");
    quizFeedback.textContent = "";
    quizTexto.hidden = true;
    quizTexto.textContent = "";
    esconderRisada();
  }

  function responder(dia, q, escolha, botao, depois = false) {
    const certa = String(escolha).trim().toLowerCase() === String(q.correta).trim().toLowerCase();

    if (certa) {
      respondidas.add(depois ? "depois-" + dia : dia);
      quizFeedback.textContent = "¡Correcto! 🎉";
      quizFeedback.className = "quiz-feedback ok";
      quizOpcoes.querySelectorAll("button").forEach((b) => { b.disabled = true; });

      if (q.risada) {
        mostrarRisada(dia);
        return;
      }

      setTimeout(() => {
        if (!modal.hidden && modal.dataset.dia === String(dia)) abrir(dia);
      }, 700);
      return;
    }

    botao.disabled = true;
    if (q.desaparecer) {
      // La opción equivocada desaparece sin decir nada.
      botao.classList.add("sumindo");
      setTimeout(() => botao.remove(), 280);
      quizFeedback.textContent = "";
      quizFeedback.className = "quiz-feedback";
      return;
    }

    botao.classList.add("errada");
    quizFeedback.textContent = q.dica || "No es esa… inténtalo otra vez.";
    quizFeedback.className = "quiz-feedback erro";
    quiz.classList.remove("tremer");
    void quiz.offsetWidth; // reinicia a animação
    quiz.classList.add("tremer");
  }

  // Juegos completados en esta sesión (no se guardan): al cerrar, se repiten.
  const jogosFeitos = new SetGuardado("jogos");

  const DIRECOES = {
    cima: [0, -1],
    baixo: [0, 1],
    esquerda: [-1, 0],
    direita: [1, 0]
  };

  let lab = null; // { dia, x, y, larg, alt, ativo }
  let musc = null; // { dia, contagem, ativo, timer }
  let boneco = null; // { dia, ativo, colocadas, selecionada, arrasto }
  let fantasma = null; // pieza que sigue al dedo/ratón mientras se arrastra

  function esconderJogo() {
    jogo.hidden = true;
    jogoFeedback.textContent = "";
    jogoFeedback.className = "jogo-feedback";
    labirinto.classList.remove("vencido", "tema-romano");
    jogador.textContent = "✦";
    lab = null;

    labirintoBloco.hidden = true;
    musculacaoBloco.hidden = true;
    musculacao.classList.remove("vencido", "esforco");
    barra.classList.remove("subiu");
    atleta.classList.remove("subiu");
    levantamentos.textContent = "0";
    botaoLevantar.disabled = false;
    botaoLevantar.textContent = "¡Levanta! 💪";
    if (musc && musc.timer) clearTimeout(musc.timer);
    musc = null;

    bonecoBloco.hidden = true;
    bonecoJogo.classList.remove("vencido", "erro");
    if (boneco && boneco.arrasto) {
      removerOuvintesArrasto(boneco.arrasto.peca, boneco.arrasto.id);
    }
    bonecoPecas.forEach((p) => {
      p.classList.remove("selecionada", "colocada");
      p.disabled = false;
    });
    document.querySelectorAll("#boneco .boneco-parte").forEach((g) => g.classList.remove("visivel"));
    limparFantasma();
    boneco = null;
  }

  function posicionarJogador() {
    const larg = (100 / lab.larg) + "%";
    const alt = (100 / lab.alt) + "%";
    jogador.style.width = larg;
    jogador.style.height = alt;
    jogador.style.left = (lab.x * 100 / lab.larg) + "%";
    jogador.style.top = (lab.y * 100 / lab.alt) + "%";
  }

  // Tamaño de una casilla en píxeles: los símbolos se adaptan al tablero.
  function ajustarTamanho() {
    if (!lab) return;
    const cel = labirinto.clientWidth / lab.larg;
    labirinto.style.setProperty("--cel", cel.toFixed(2) + "px");
  }

  // Niebla: solo se ve alrededor de la estrella; lo explorado queda tenue.
  function atualizarNevoeiro() {
    if (!lab) return;
    const celulas = tabuleiro.children;

    for (let y = 0; y < lab.alt; y++) {
      for (let x = 0; x < lab.larg; x++) {
        const cel = celulas[y * lab.larg + x];
        if (!cel) continue;

        if (!lab.nevoa) {
          cel.classList.remove("oculta", "lembrada");
          continue;
        }

        const perto = Math.hypot(x - lab.x, y - lab.y) <= lab.raio;
        if (perto) lab.vistos.add(x + "," + y);

        const lembrada = lab.vistos.has(x + "," + y);
        cel.classList.toggle("oculta", !lembrada);
        cel.classList.toggle("lembrada", lembrada && !perto);
      }
    }
  }

  function mostrarLabirinto(dia, cfg = {}) {
    const mapa = cfg.mapa || LABIRINTO;

    jogo.hidden = false;
    labirintoBloco.hidden = false;
    musculacaoBloco.hidden = true;
    jogoFeedback.textContent = "";
    jogoFeedback.className = "jogo-feedback";
    labirinto.classList.remove("vencido");
    labirinto.classList.toggle("tema-romano", cfg.tema === "romano");
    labirinto.classList.toggle("tema-sol", cfg.tema === "sol");
    labInstrutcao.textContent = cfg.instrucao ||
      "Lleva la estrella ✦ hasta el regalo 🎁 entre la niebla";
    labirinto.setAttribute("aria-label", cfg.aria ||
      "Laberinto mágico: mueve la estrella hasta el regalo con las flechas, deslizando el dedo o con los botones");
    jogador.textContent = cfg.jogador || "✦";

    const alt = mapa.length;
    const larg = mapa[0].length;
    let inicio = { x: 1, y: 1 };

    tabuleiro.innerHTML = "";
    tabuleiro.style.gridTemplateColumns = `repeat(${larg}, 1fr)`;
    tabuleiro.style.gridTemplateRows = `repeat(${alt}, 1fr)`;

    mapa.forEach((linha, y) => {
      [...linha].forEach((c, x) => {
        const cel = document.createElement("div");
        cel.className = "celula " + (c === "#" ? "parede" : "passagem");
        if (cfg.tema === "romano") {
          // Damero de mármol en el suelo y piedras con tonos alternos en los muros.
          cel.classList.add(
            c === "#"
              ? ((x + y) % 2 ? "pedra-b" : "pedra-a")
              : ((x + y) % 2 ? "mosaico-b" : "mosaico-a")
          );
        }
        if (c === "S") inicio = { x, y };
        if (c === "E") {
          cel.classList.add("saida");
          const icone = document.createElement("span");
          icone.className = "saida-icone";
          icone.textContent = cfg.objetivo || "🎁";
          cel.appendChild(icone);
        }
        tabuleiro.appendChild(cel);
      });
    });

    lab = {
      dia, mapa, x: inicio.x, y: inicio.y, larg, alt,
      ativo: true, vistos: new Set(),
      nevoa: cfg.nevoa !== false,
      rastro: cfg.rastro || "✦",
      vitoria: cfg.vitoria || "✨ ¡Laberinto superado! ✨",
      espera: cfg.espera || 900,
      raio: cfg.raio || RAIO_NEVOA,
      corre: Boolean(cfg.corre)
    };
    posicionarJogador();
    atualizarNevoeiro();
  }

  // Chispas (o corazones) que ficam para trás ao andar (só decorativo).
  function deixarRastro(x, y) {
    const marca = document.createElement("span");
    marca.className = "rastro";
    marca.textContent = lab.rastro;
    marca.style.width = (100 / lab.larg) + "%";
    marca.style.height = (100 / lab.alt) + "%";
    marca.style.left = (x * 100 / lab.larg) + "%";
    marca.style.top = (y * 100 / lab.alt) + "%";
    labirinto.appendChild(marca);
    setTimeout(() => marca.remove(), 700);
  }

  function andarLabirinto(dir) {
    if (!lab || !lab.ativo) return;
    const d = DIRECOES[dir];
    if (!d) return;

    const nx = lab.x + d[0];
    const ny = lab.y + d[1];
    const linha = lab.mapa[ny];
    if (!linha || linha[nx] === undefined) return;

    if (linha[nx] === "#") {
      // Bateu no muro: brilho rápido, sem sair do sítio.
      jogador.classList.remove("bateu");
      void jogador.offsetWidth;
      jogador.classList.add("bateu");
      return;
    }

    deixarRastro(lab.x, lab.y);
    lab.x = nx;
    lab.y = ny;
    posicionarJogador();
    atualizarNevoeiro();

    if (linha[nx] === "E") vencerLabirinto();
  }

  // En laberintos grandes, deslizar el dedo recorre el pasillo hasta un cruce o un muro.
  function deslizarLabirinto(dir) {
    const d = DIRECOES[dir];
    if (!d) return;
    const dia = lab && lab.dia;
    const abertos = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => {
      const f = lab.mapa[y + dy];
      return f && f[x + dx] !== undefined && f[x + dx] !== "#";
    }).length;
    const passo = () => {
      if (!lab || !lab.ativo || lab.dia !== dia) return;
      const f = lab.mapa[lab.y + d[1]];
      if (!f || f[lab.x + d[0]] === undefined || f[lab.x + d[0]] === "#") return;
      andarLabirinto(dir);
      if (!lab || !lab.ativo || abertos(lab.x, lab.y) >= 3) return;
      setTimeout(passo, 45);
    };
    passo();
  }

  function vencerLabirinto() {
    const dia = lab.dia;
    const vitoria = lab.vitoria;
    const espera = lab.espera || 900;
    lab.ativo = false;
    jogosFeitos.add(dia);
    // Se despeja la niebla para ver el camino recorrido.
    tabuleiro.querySelectorAll(".celula").forEach((c) => {
      c.classList.remove("oculta", "lembrada");
    });
    jogoFeedback.textContent = vitoria;
    jogoFeedback.className = "jogo-feedback ok";
    labirinto.classList.add("vencido");

    setTimeout(() => {
      if (!modal.hidden && modal.dataset.dia === String(dia)) abrir(dia);
    }, espera);
  }

  // --- Día 15: levantamientos (REPETICOES) ---
  function mostrarMusculacao(dia) {
    jogo.hidden = false;
    labirintoBloco.hidden = true;
    musculacaoBloco.hidden = false;
    jogoFeedback.textContent = "";
    jogoFeedback.className = "jogo-feedback";

    musc = { dia, contagem: 0, ativo: true, timer: null };
    musculacao.classList.remove("vencido", "esforco");
    barra.classList.remove("subiu");
    atleta.classList.remove("subiu");
    levantamentos.textContent = "0";
    repeticoes.textContent = String(REPETICOES);
    muscInstrucao.textContent =
      `Levanta la barra ${REPETICOES} ${REPETICOES === 1 ? "vez" : "veces"} para desbloquear la foto`;
    botaoLevantar.disabled = false;
    botaoLevantar.textContent = "¡Levanta! 💪";
  }

  // Elige el mini juego del día (Roma, laberinto, musculación, muñeco de nieve…).
  function mostrarJogo(dia) {
    esconderJogo(); // deja limpios los bloques y los temporizadores del juego anterior
    if (JOGOS[dia] === "musculacao") mostrarMusculacao(dia);
    else if (JOGOS[dia] === "boneco") mostrarBoneco(dia);
    else if (JOGOS[dia] === "romano") mostrarLabirinto(dia, ROMANO);
    else if (dia === 15) mostrarLabirinto(dia, SOL);
    else mostrarLabirinto(dia);
  }

  function soltarMais() {
    const marca = document.createElement("span");
    marca.className = "musculacao-mais";
    marca.textContent = "+1";
    musculacao.appendChild(marca);
    setTimeout(() => marca.remove(), 700);
  }

  function levantarPeso() {
    if (!musc || !musc.ativo) return;

    musc.contagem += 1;
    levantamentos.textContent = String(musc.contagem);
    soltarMais();

    barra.classList.add("subiu");
    atleta.classList.add("subiu");
    musculacao.classList.add("esforco");
    if (musc.timer) clearTimeout(musc.timer);
    musc.timer = setTimeout(() => {
      barra.classList.remove("subiu");
      atleta.classList.remove("subiu");
      musculacao.classList.remove("esforco");
    }, 170);

    if (musc.contagem >= REPETICOES) vencerMusculacao();
  }

  function vencerMusculacao() {
    const dia = musc.dia;
    musc.ativo = false;
    jogosFeitos.add(dia);

    if (musc.timer) clearTimeout(musc.timer);
    barra.classList.remove("subiu");
    atleta.classList.remove("subiu");
    musculacao.classList.remove("esforco");
    musculacao.classList.add("vencido");
    botaoLevantar.disabled = true;
    botaoLevantar.textContent = "¡Bien hecho! 🎉";

    jogoFeedback.textContent = `💪 ¡${REPETICOES} levantamientos! Foto desbloqueada`;
    jogoFeedback.className = "jogo-feedback ok";

    setTimeout(() => {
      if (!modal.hidden && modal.dataset.dia === String(dia)) abrir(dia);
    }, 1000);
  }

  // --- Día 20: completa el muñeco de nieve ---
  function mostrarBoneco(dia) {
    jogo.hidden = false;
    labirintoBloco.hidden = true;
    musculacaoBloco.hidden = true;
    bonecoBloco.hidden = false;
    jogoFeedback.textContent = "";
    jogoFeedback.className = "jogo-feedback";

    boneco = {
      dia,
      ativo: true,
      colocadas: new Set(),
      selecionada: null,
      arrasto: null
    };

    bonecoJogo.classList.remove("vencido", "erro");
    bonecoPecas.forEach((p) => {
      p.classList.remove("selecionada", "colocada");
      p.disabled = false;
    });
    document.querySelectorAll("#boneco .boneco-parte").forEach((g) => g.classList.remove("visivel"));
    bonecoPostas.textContent = "0";
    bonecoInstrucao.textContent =
      "Arrastra cada pieza al muñeco de nieve y colócala donde creas que va";
    baralharBoneco();
  }

  // Baraja las piezas de la bandeja para que cada partida sea distinta.
  function baralharBoneco() {
    const bandeja = document.getElementById("boneco-bandeja");
    if (!bandeja) return;
    const pecas = [...bandeja.children];
    for (let i = pecas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pecas[i], pecas[j]] = [pecas[j], pecas[i]];
    }
    pecas.forEach((p) => bandeja.appendChild(p));
  }

  function selecionarPecaBoneco(peca) {
    if (!boneco || !boneco.ativo) return;
    if (boneco.colocadas.has(peca.dataset.peca) || peca.disabled) return;

    const jaEra = boneco.selecionada === peca;
    bonecoPecas.forEach((p) => p.classList.remove("selecionada"));
    boneco.selecionada = jaEra ? null : peca;

    if (boneco.selecionada) {
      peca.classList.add("selecionada");
      jogoFeedback.textContent = "Ahora toca el sitio del muñeco donde va…";
      jogoFeedback.className = "jogo-feedback";
    } else {
      jogoFeedback.textContent = "";
    }
  }

  // Zonas invisibles del muñeco (coordenadas del viewBox 200×260).
  // No se muestran al jugador: tiene que adivinar dónde va cada pieza.
  // Cada pieza se coloca en el sitio cuya referencia queda más cerca del punto
  // donde se suelta; así el hueco es generoso y no hace falta clavar el píxel.
  const BONECO_ANCORAS = [
    ["chapeu", 100, 30],
    ["olhos", 100, 66],
    ["nariz", 100, 84],
    ["bufanda", 100, 118],
    ["bracos", 28, 112],
    ["bracos", 172, 112],
    ["botoes", 100, 202]
  ];

  function zonaBoneco(x, y) {
    let melhor = null;
    let menorDistancia = Infinity;
    BONECO_ANCORAS.forEach(([id, ax, ay]) => {
      const d = Math.hypot(x - ax, y - ay);
      if (d < menorDistancia) {
        menorDistancia = d;
        melhor = id;
      }
    });
    return melhor;
  }

  // Punto de la pantalla → coordenadas del dibujo del muñeco.
  function posicaoBoneco(clientX, clientY) {
    const r = bonecoPalco.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * 200,
      y: ((clientY - r.top) / r.height) * 260,
      dentro: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom
    };
  }

  function errarPecaBoneco() {
    bonecoJogo.classList.remove("erro");
    void bonecoJogo.offsetWidth;
    bonecoJogo.classList.add("erro");
    setTimeout(() => bonecoJogo.classList.remove("erro"), 340);
    jogoFeedback.textContent = "Esa pieza no va ahí… ¡prueba en otro sitio!";
    jogoFeedback.className = "jogo-feedback";
  }

  function colocarPecaBoneco(peca) {
    if (!boneco || !boneco.ativo) return;
    const id = peca.dataset.peca;
    if (boneco.colocadas.has(id)) return;

    boneco.colocadas.add(id);
    boneco.selecionada = null;
    bonecoPecas.forEach((p) => p.classList.remove("selecionada"));

    peca.classList.add("colocada");
    peca.disabled = true;

    const parte = document.getElementById("boneco-" + id);
    if (parte) parte.classList.add("visivel");

    bonecoPostas.textContent = String(boneco.colocadas.size);
    jogoFeedback.textContent = BONECO_PECAS[id] || "¡Pieza colocada!";
    jogoFeedback.className = "jogo-feedback ok";

    if (boneco.colocadas.size === BONECO_TOTAL) vencerBoneco();
  }

  function tentarColocarPeca(peca, clientX, clientY) {
    if (!boneco || !boneco.ativo) return;
    const ponto = posicaoBoneco(clientX, clientY);
    if (!ponto.dentro) {
      jogoFeedback.textContent = "Arrastra la pieza hasta el muñeco de nieve.";
      jogoFeedback.className = "jogo-feedback";
      return;
    }
    if (zonaBoneco(ponto.x, ponto.y) !== peca.dataset.peca) {
      errarPecaBoneco();
      return;
    }
    colocarPecaBoneco(peca);
  }

  function vencerBoneco() {
    const dia = boneco.dia;
    boneco.ativo = false;
    limparFantasma();
    bonecoJogo.classList.add("vencido");
    bonecoInstrucao.textContent = "¡Muñeco de nieve completo! ⛄";
    jogoFeedback.textContent = "⛄ ¡Muñeco completado!";
    jogoFeedback.className = "jogo-feedback ok";
    jogosFeitos.add(dia);

    setTimeout(() => {
      if (!modal.hidden && modal.dataset.dia === String(dia)) abrir(dia);
    }, 1000);
  }

  // --- Arrastrar y soltar las piezas (ratón, dedo y teclado) ---
  function removerOuvintesArrasto(peca, id) {
    peca.removeEventListener("pointermove", moverArrastoBoneco);
    peca.removeEventListener("pointerup", terminarArrastoBoneco);
    peca.removeEventListener("pointercancel", cancelarArrastoBoneco);
    try {
      if (id != null && peca.hasPointerCapture?.(id)) peca.releasePointerCapture(id);
    } catch {
      // el puntero ya no está activo (p. ej. al cerrar el juego a mitad de arrastre)
    }
  }

  function limparFantasma() {
    if (fantasma) {
      fantasma.remove();
      fantasma = null;
    }
    // Red de seguridad: si por algún motivo quedó un fantasma suelto, lo quitamos.
    document.querySelectorAll(".boneco-fantasma").forEach((el) => el.remove());
  }

  function iniciarArrastoBoneco(e) {
    if (!boneco || !boneco.ativo) return;
    const peca = e.currentTarget;
    if (peca.disabled || boneco.colocadas.has(peca.dataset.peca)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    e.preventDefault();
    if (boneco.arrasto) removerOuvintesArrasto(boneco.arrasto.peca, boneco.arrasto.id);
    limparFantasma();
    if (boneco.selecionada) {
      boneco.selecionada.classList.remove("selecionada");
      boneco.selecionada = null;
    }
    boneco.arrasto = { peca, id: e.pointerId, x0: e.clientX, y0: e.clientY, moveu: false };
    try { peca.setPointerCapture?.(e.pointerId); } catch { /* puntero sintético */ }
    peca.addEventListener("pointermove", moverArrastoBoneco);
    peca.addEventListener("pointerup", terminarArrastoBoneco);
    peca.addEventListener("pointercancel", cancelarArrastoBoneco);
  }

  function moverArrastoBoneco(e) {
    const arrasto = boneco && boneco.arrasto;
    if (!arrasto || e.pointerId !== arrasto.id) return;

    // Si el botón ya se soltó pero no llegó el pointerup, terminamos aquí.
    if (e.pointerType === "mouse" && e.buttons === 0 && arrasto.moveu) {
      terminarArrastoBoneco(e);
      return;
    }

    if (!arrasto.moveu) {
      if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) < 8) return;
      arrasto.moveu = true;
      arrasto.peca.classList.remove("selecionada");
      fantasma = document.createElement("div");
      fantasma.className = "boneco-fantasma";
      fantasma.textContent = arrasto.peca.textContent;
      document.body.appendChild(fantasma);
    }

    fantasma.style.left = e.clientX + "px";
    fantasma.style.top = e.clientY + "px";
  }

  function terminarArrastoBoneco(e) {
    const arrasto = boneco && boneco.arrasto;
    if (!arrasto || e.pointerId !== arrasto.id) return;

    const peca = arrasto.peca;
    const moveu = arrasto.moveu;

    removerOuvintesArrasto(peca, e.pointerId);
    boneco.arrasto = null;
    limparFantasma();

    if (!moveu) {
      selecionarPecaBoneco(peca);
      return;
    }

    tentarColocarPeca(peca, e.clientX, e.clientY);
  }

  function cancelarArrastoBoneco(e) {
    const arrasto = boneco && boneco.arrasto;
    if (!arrasto) return;
    removerOuvintesArrasto(arrasto.peca, arrasto.id);
    boneco.arrasto = null;
    limparFantasma();
  }

  // Lluvia de confeti dorado al revelar la foto (se desactiva con "reducir movimiento").
  function confete() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const antigo = document.getElementById("confete");
    if (antigo) antigo.remove();

    const caixa = document.createElement("div");
    caixa.id = "confete";
    caixa.setAttribute("aria-hidden", "true");
    const cores = ["#ffd35c", "#ffe9a8", "#e1a12a", "#c0392b", "#1d9a63", "#3b7fb5", "#fff"];

    for (let i = 0; i < 70; i++) {
      const p = document.createElement("i");
      p.style.left = (Math.random() * 100).toFixed(1) + "%";
      p.style.background = cores[i % cores.length];
      p.style.setProperty("--dx", ((Math.random() - 0.5) * 160).toFixed(0) + "px");
      p.style.setProperty("--rot", (Math.random() * 720 - 360).toFixed(0) + "deg");
      p.style.width = (6 + Math.random() * 6).toFixed(0) + "px";
      p.style.height = (9 + Math.random() * 8).toFixed(0) + "px";
      p.style.animationDuration = (2.2 + Math.random() * 1.8).toFixed(2) + "s";
      p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      caixa.appendChild(p);
    }

    document.body.appendChild(caixa);
    setTimeout(() => caixa.remove(), 4800);
  }

  function abrir(dia) {
    // Día 24: primero se cuenta la historia; la foto llega al final.
    if (HISTORIAS[dia] && !historiasVistas.has(dia)) {
      precargarFoto(dia); // la foto se descarga mientras se cuenta la historia
      mostrarHistoria(dia);
      return;
    }

    const q = PERGUNTAS[dia];
    const qDepois = PERGUNTAS_DEPOIS[dia];
    const temJogo = Boolean(JOGOS[dia]);
    const faltaQuiz = Boolean(q) && !respondidas.has(dia);
    const faltaJogo = temJogo && !jogosFeitos.has(dia);
    const faltaQuizDepois = Boolean(qDepois) && !respondidas.has("depois-" + dia);
    const bloqueado = faltaQuiz || faltaJogo || faltaQuizDepois;

    titulo.textContent = bloqueado ? `Día ${dia} 🔒` : `Día ${dia}`;
    btnRepetir.hidden = bloqueado || !temAlgoParaRepetir(dia);

    if (!bloqueado && LEGENDAS[dia]) {
      legenda.textContent = LEGENDAS[dia];
      legenda.hidden = false;
    } else {
      legenda.textContent = "";
      legenda.hidden = true;
    }

    if (bloqueado) {
      precargarFoto(dia); // se descarga ahora, mientras juegas
      // Primero el enigma y/o el juego: ni foto ni vídeo hasta superarlos.
      video.pause();
      video.hidden = true;
      video.removeAttribute("src");
      video.load();
      foto.hidden = true;

      if (faltaQuiz) {
        esconderJogo();
        mostrarQuiz(dia, q);
      } else if (faltaJogo) {
        esconderQuiz();
        mostrarJogo(dia);
      } else {
        // Pregunta posterior al juego (día 10).
        esconderJogo();
        mostrarQuiz(dia, qDepois, true);
      }
    } else {
      esconderQuiz();
      esconderJogo();
      if (VIDEOS[dia]) {
        // Día de vídeo: muestra el reproductor en vez de la foto.
        foto.hidden = true;
        video.hidden = false;
        video.src = `${VIDEOS[dia]}?v=${Date.now()}`;
        video.currentTime = 0;
        video.load();
      } else {
        // Día de foto: libera el vídeo y muestra la imagen.
        video.pause();
        video.hidden = true;
        video.removeAttribute("src");
        video.load();
        foto.hidden = false;
        foto.alt = `Foto del día ${dia}`;
        foto.classList.remove("revelar");
        carregarFoto(dia, () => {
          // Con la foto ya cargada: revelado y confeti (solo si sigue abierto el mismo día).
          if (modal.hidden || modal.dataset.dia !== String(dia)) return;
          void foto.offsetWidth; // reinicia la animación de revelado
          foto.classList.add("revelar");
          confete();
        });
      }
      if (VIDEOS[dia]) confete();
      marcarVisitado(dia);
      premiarDia(dia);
    }

    modal.dataset.dia = String(dia);
    modal.hidden = false;
    ajustarTamanho(); // ya visible: mide el tablero y ajusta los símbolos
    if (musc && musc.ativo) botaoLevantar.focus();
    else btnFechar.focus();

    render();
  }

  function mover(delta) {
    if (modal.hidden) return;
    const pos = DIAS.indexOf(Number(modal.dataset.dia)) + delta;
    const destino = DIAS[pos];
    if (destino === undefined || destino > diasAbertos()) return;
    abrir(destino);
  }

  arvore.addEventListener("click", (e) => {
    const g = e.target.closest(".bola");
    if (g) {
      const dia = Number(g.dataset.dia);
      if (dia > diasAbertos()) return;
      abrir(dia);
      return;
    }

    const p = e.target.closest(".presente");
    if (p) {
      abrirDesejo(Number(p.dataset.presente), p);
      return;
    }

    const casa = e.target.closest(".casa");
    if (casa) {
      abrirCasa(Number(casa.dataset.casa));
      return;
    }

    if (e.target.closest(".estrela-g")) abrirEstrela();
  });

  arvore.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;

    if (e.target.closest(".estrela-g")) {
      e.preventDefault();
      abrirEstrela();
      return;
    }

    const p = e.target.closest(".presente");
    if (p) {
      e.preventDefault();
      abrirDesejo(Number(p.dataset.presente), p);
      return;
    }

    const casa = e.target.closest(".casa");
    if (casa) {
      e.preventDefault();
      abrirCasa(Number(casa.dataset.casa));
      return;
    }

    const g = e.target.closest(".bola");
    if (!g) return;
    e.preventDefault();
    const dia = Number(g.dataset.dia);
    if (dia <= diasAbertos()) abrir(dia);
  });

  function fechar() {
    modal.hidden = true;
    esconderHistoria();
    video.pause();
    esconderQuiz();
    esconderJogo();
    // El progreso ya no se borra al cerrar: los días completados abren directo en la foto.
  }

  // Días que tienen algo que repetir (enigma, juego o historia).
  function temAlgoParaRepetir(dia) {
    return Boolean(PERGUNTAS[dia] || PERGUNTAS_DEPOIS[dia] || JOGOS[dia] || HISTORIAS[dia]);
  }

  // "Ver otra vez": borra el progreso del día y vuelve a empezar (los créditos no se repiten).
  function repetirDia(dia) {
    respondidas.delete(dia);
    respondidas.delete("depois-" + dia);
    jogosFeitos.delete(dia);
    historiasVistas.delete(dia);
    fechar();
    abrir(dia);
  }

  btnFechar.addEventListener("click", fechar);

  btnRepetir.addEventListener("click", () => repetirDia(Number(modal.dataset.dia)));
  btnAnterior.addEventListener("click", () => mover(-1));
  btnSeguinte.addEventListener("click", () => mover(1));
  modal.addEventListener("click", (e) => { if (e.target === modal) fechar(); });

  // Botões direcionais do labirinto.
  document.querySelectorAll(".dpad-btn").forEach((botao) => {
    botao.addEventListener("click", () => andarLabirinto(botao.dataset.dir));
  });

  // Botón y escena del mini juego de musculación.
  botaoLevantar.addEventListener("click", levantarPeso);
  musculacao.addEventListener("click", (e) => {
    if (e.target.closest("button")) return; // el botón ya cuenta el levantamiento
    levantarPeso();
  });

  // Muñeco de nieve (día 20): arrastrar una pieza al muñeco o tocarla y tocar el muñeco.
  bonecoPecas.forEach((peca) => {
    peca.addEventListener("pointerdown", iniciarArrastoBoneco);
    peca.addEventListener("dragstart", (e) => e.preventDefault());
    // Teclado: el primer Enter/espacio elige la pieza; el segundo la coloca.
    peca.addEventListener("keydown", (e) => {
      if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      if (boneco && boneco.selecionada === peca) colocarPecaBoneco(peca);
      else selecionarPecaBoneco(peca);
    });
  });

  bonecoPalco.addEventListener("click", (e) => {
    if (!boneco || !boneco.ativo || !boneco.selecionada) return;
    tentarColocarPeca(boneco.selecionada, e.clientX, e.clientY);
  });

  // Si el puntero se suelta fuera de la pieza, se cancela el arrastre o se
  // termina igualmente: así el muñeco fantasma nunca se queda en la pantalla.
  window.addEventListener("pointerup", (e) => {
    if (!boneco || !boneco.arrasto) return;
    terminarArrastoBoneco(e);
    if (boneco && boneco.arrasto) cancelarArrastoBoneco();
  });
  window.addEventListener("pointercancel", (e) => {
    if (boneco && boneco.arrasto) cancelarArrastoBoneco(e);
  });
  window.addEventListener("blur", () => {
    if (boneco && boneco.arrasto) cancelarArrastoBoneco();
  });

  // Deslizar o dedo (ou o rato) sobre o labirinto também move a estrela.
  let toque = null;
  labirinto.addEventListener("pointerdown", (e) => {
    toque = { x: e.clientX, y: e.clientY };
  });
  labirinto.addEventListener("pointerup", (e) => {
    if (!toque) return;
    const dx = e.clientX - toque.x;
    const dy = e.clientY - toque.y;
    toque = null;
    if (Math.hypot(dx, dy) < 16) return;
    const mover = lab && lab.corre ? deslizarLabirinto : andarLabirinto;
    if (Math.abs(dx) > Math.abs(dy)) {
      mover(dx > 0 ? "direita" : "esquerda");
    } else {
      mover(dy > 0 ? "baixo" : "cima");
    }
  });
  labirinto.addEventListener("pointercancel", () => { toque = null; });
  window.addEventListener("resize", ajustarTamanho);

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { fechar(); return; }

    // Con la musculación abierta, la barra espaciadora también levanta el peso.
    if (musc && musc.ativo && e.key === " ") {
      if (e.target !== botaoLevantar) {
        e.preventDefault();
        levantarPeso();
      }
      return;
    }

    // Com o labirinto aberto, as setas movem a estrela em vez de mudar de dia.
    if (lab && lab.ativo) {
      const dir = {
        ArrowUp: "cima", ArrowDown: "baixo", ArrowLeft: "esquerda", ArrowRight: "direita",
        w: "cima", s: "baixo", a: "esquerda", d: "direita",
        W: "cima", S: "baixo", A: "esquerda", D: "direita"
      }[e.key];
      if (dir) {
        e.preventDefault();
        andarLabirinto(dir);
        return;
      }
    }

    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
  });

  // --- Regalos: pedir un deseo (se envía a Netlify Forms → "deseos") ---
  let presenteAtual = null;

  function abrirDesejo(indice, presente) {
    presenteAtual = { indice, presente };
    const guardado = desejos()[indice];

    deseoNome.value = guardado ? guardado.nome : "";
    deseoTexto.value = guardado ? guardado.deseo : "";
    deseoEstado.textContent = "";
    deseoEstado.className = "deseo-estado";
    deseoModal.hidden = false;

    setTimeout(() => deseoNome.focus(), 40);
  }

  function fecharDesejo() {
    deseoModal.hidden = true;
    presenteAtual = null;
  }

  deseoFechar.addEventListener("click", fecharDesejo);
  deseoModal.addEventListener("click", (e) => {
    if (e.target === deseoModal) fecharDesejo();
  });
  document.addEventListener("keydown", (e) => {
    if (!deseoModal.hidden && e.key === "Escape") fecharDesejo();
  });

  deseoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!presenteAtual) return;

    const nome = deseoNome.value.trim();
    const deseo = deseoTexto.value.trim();

    if (!nome || !deseo) {
      deseoEstado.textContent = "Escribe tu nombre y tu deseo.";
      deseoEstado.className = "deseo-estado erro";
      return;
    }

    const botao = deseoForm.querySelector('button[type="submit"]');
    botao.disabled = true;
    deseoEstado.textContent = "Enviando…";
    deseoEstado.className = "deseo-estado";

    let enviado = false;
    try {
      // Netlify intercepta este POST y guarda el envío en el panel del sitio.
      const corpo = new URLSearchParams({
        "form-name": "deseos",
        nombre: nome,
        deseo: deseo,
        "bot-field": ""
      });
      const resposta = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: corpo.toString()
      });
      enviado = resposta.ok;
    } catch (erro) {
      enviado = false;
    }

    botao.disabled = false;
    guardarDesejo(presenteAtual.indice, { nome, deseo, quando: Date.now() });
    presenteAtual.presente.classList.add("aberto");

    deseoEstado.textContent = enviado
      ? "¡Deseo guardado en el árbol! 🎄"
      : "Guardado en este dispositivo (no se pudo enviar).";
    deseoEstado.className = "deseo-estado " + (enviado ? "ok" : "erro");

    setTimeout(() => {
      if (!deseoModal.hidden) fecharDesejo();
      render(); // deja el regalo abierto
    }, 1500);
  });

  // --- Estrella: reclamar un regalo (solo el nombre) ---
  function abrirEstrela() {
    estrelaForm.hidden = false;
    estrelaPremio.hidden = true;
    estrelaNome.value = "";
    estrelaEstado.textContent = "";
    estrelaEstado.className = "deseo-estado";
    estrelaModal.hidden = false;
    setTimeout(() => estrelaNome.focus(), 40);
  }

  function fecharEstrela() {
    estrelaModal.hidden = true;
  }

  estrelaFechar.addEventListener("click", fecharEstrela);
  estrelaModal.addEventListener("click", (e) => {
    if (e.target === estrelaModal) fecharEstrela();
  });
  document.addEventListener("keydown", (e) => {
    if (!estrelaModal.hidden && e.key === "Escape") fecharEstrela();
  });

  estrelaForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = estrelaNome.value.trim();
    if (!nome) {
      estrelaEstado.textContent = "Escribe tu nombre.";
      estrelaEstado.className = "deseo-estado erro";
      return;
    }

    const botao = estrelaForm.querySelector('button[type="submit"]');
    botao.disabled = true;
    estrelaEstado.textContent = "Enviando…";
    estrelaEstado.className = "deseo-estado";

    let enviado = false;
    try {
      // Formulario "estrella": así en el panel se ve que viene de la estrella.
      const corpo = new URLSearchParams({
        "form-name": "estrella",
        nombre: nome,
        origen: "estrella",
        "bot-field": ""
      });
      const resposta = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: corpo.toString()
      });
      enviado = resposta.ok;
    } catch (erro) {
      enviado = false;
    }

    botao.disabled = false;
    estrelaForm.hidden = true;
    estrelaPremioNome.textContent = nome;
    estrelaPremio.hidden = false;

    if (enviado) {
      estrelaEstado.textContent = "";
      estrelaEstado.className = "deseo-estado";
    } else {
      estrelaEstado.textContent = "No se pudo enviar el nombre (revisa la conexión).";
      estrelaEstado.className = "deseo-estado erro";
    }
  });

  // --- Conta, créditos e loja: todos os dados económicos vêm da API ---
  const API_URL = "/.netlify/functions/api";
  let sessao = null; // { user, nome }
  let estadoConta = { credits: 0, purchases: [], awardedDays: [], gameEarned: 0 };

  async function chamarAPI(action, dados = {}, method = "POST") {
    const options = { method, credentials: "same-origin", headers: {} };
    let url = API_URL;
    if (method === "GET") {
      url += `?action=${encodeURIComponent(action)}` + Object.keys(dados).map((k) => `&${encodeURIComponent(k)}=${encodeURIComponent(dados[k])}`).join("");
    } else {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify({ action, ...dados });
    }
    let resposta;
    try {
      resposta = await fetch(url, options);
    } catch (e) {
      throw new Error("Não foi possível contactar o servidor. Verifica a ligação à internet.");
    }
    let resultado = {};
    try { resultado = await resposta.json(); } catch (e) { /* resposta sem JSON */ }
    if (!resposta.ok) throw new Error(resultado.error || "O servidor não conseguiu concluir a operação.");
    return resultado;
  }

  function aplicarEstadoServidor(dados) {
    estadoConta = {
      credits: Number(dados.credits) || 0,
      purchases: Array.isArray(dados.purchases) ? dados.purchases : [],
      awardedDays: Array.isArray(dados.awardedDays) ? dados.awardedDays : [],
      gameEarned: Number(dados.gameEarned) || 0,
    };
    if (dados.user) sessao = { user: dados.user, nome: dados.name || dados.user };
    renderConta();
    if (!lojaModal.hidden) renderLoja();
    if (!inventarioModal.hidden) renderInventario();
    arcadeAtualizarLimite();
  }

  function creditosDe(usuario) {
    return sessao && sessao.user === usuario ? estadoConta.credits : 0;
  }

  function formatarCreditos(valor) {
    const n = Math.round(Number(valor) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
  }

  function comprasDe(usuario) {
    return sessao && sessao.user === usuario ? estadoConta.purchases : [];
  }

  function premiosDe(usuario) {
    return sessao && sessao.user === usuario ? estadoConta.awardedDays : [];
  }

  function mostrarAvisoCreditos(quantos) {
    if (!creditosAviso || !(quantos > 0)) return;
    creditosAviso.textContent = `+${formatarCreditos(quantos)} créditos ⭐`;
    creditosAviso.classList.remove("mostrar");
    void creditosAviso.offsetWidth;
    creditosAviso.classList.add("mostrar");
  }

  // O servidor confirma se este dia já foi premiado e credita apenas uma vez.
  async function premiarDia(dia) {
    if (!sessao || demo || premiosDe(sessao.user).includes(dia)) return;
    try {
      const dados = await chamarAPI("award-day", { day: dia });
      aplicarEstadoServidor({ ...dados, user: sessao.user, name: sessao.nome });
      if (dados.awarded) mostrarAvisoCreditos(dados.reward);
    } catch (erro) {
      console.error("Falha ao atribuir prémio diário:", erro);
      if (creditosAviso) {
        creditosAviso.textContent = erro.message;
        creditosAviso.classList.add("mostrar");
      }
    }
  }

  function renderConta() {
    if (adminAbrir) adminAbrir.hidden = !sessao || sessao.user !== "daniel";
    if (sessao) {
      contaAbrir.hidden = true;
      contaInfo.hidden = false;
      contaPessoa.textContent = sessao.nome;
      contaSaldo.textContent = formatarCreditos(creditosDe(sessao.user));
    } else {
      contaAbrir.hidden = false;
      contaInfo.hidden = true;
      contaPessoa.textContent = "—";
      contaSaldo.textContent = "0";
    }
  }

  function abrirLogin() {
    loginErro.hidden = true;
    loginErro.textContent = "";
    loginForm.reset();
    loginModal.hidden = false;
    setTimeout(() => loginUser.focus(), 40);
  }

  function fecharLogin() {
    loginModal.hidden = true;
  }

  async function entrar(usuario, senha) {
    const dados = await chamarAPI("login", { user: usuario, password: senha });
    aplicarEstadoServidor(dados);
    return true;
  }

  async function sair() {
    try { await chamarAPI("logout"); } catch (erro) { console.warn(erro); }
    sessao = null;
    estadoConta = { credits: 0, purchases: [], awardedDays: [], gameEarned: 0 };
    if (adminModal) adminModal.hidden = true;
    renderConta();
    if (!lojaModal.hidden) renderLoja();
    if (!inventarioModal.hidden) renderInventario();
  }

// Inventario: una tarjeta por artículo, con su foto y la cantidad comprada.
function renderInventario() {
  const comprados = sessao ? comprasDe(sessao.user) : [];
  inventarioItens.innerHTML = "";
  let total = 0;

  LOJA.forEach((item) => {
    const quantidade = comprados.filter((id) => id === item.id).length;
    total += quantidade;

    const li = document.createElement("li");
    li.className = "inv-item" + (quantidade === 0 ? " vazio" : "");

    const caixa = document.createElement("span");
    caixa.className = "inv-foto";
    caixa.setAttribute("aria-hidden", "true");
    if (item.img) {
      const imagem = document.createElement("img");
      imagem.src = item.img;
      imagem.alt = "";
      caixa.appendChild(imagem);
    } else {
      caixa.textContent = item.emoji;
    }

    const qtd = document.createElement("span");
    qtd.className = "inv-qtd";
    qtd.textContent = "×" + quantidade;
    caixa.appendChild(qtd);

    const nome = document.createElement("strong");
    nome.className = "inv-nome";
    nome.textContent = item.nome;

    li.title = `${item.nome}: ${quantidade} unidad${quantidade === 1 ? "" : "es"}`;
    li.append(caixa, nome);
    inventarioItens.appendChild(li);
  });

  inventarioVazio.hidden = total > 0;
}

function renderLoja() {
  const saldo = sessao ? creditosDe(sessao.user) : 0;
  const comprados = sessao ? comprasDe(sessao.user) : [];

  lojaCreditos.textContent = formatarCreditos(saldo);
  lojaItens.innerHTML = "";

  LOJA.forEach((item) => {
    const podeComprar = Boolean(sessao) && saldo >= item.preco;
    const li = document.createElement("li");
    li.className = "loja-item";

    const emoji = document.createElement("span");
    emoji.className = item.img ? "loja-img-caixa" : "loja-emoji";
    emoji.setAttribute("aria-hidden", "true");

    if (item.img) {
      const imagem = document.createElement("img");
      imagem.className = "loja-img";
      imagem.src = item.img;
      imagem.alt = "";
      imagem.loading = "lazy";
      emoji.style.width = LOJA_IMG_TAM + "px";
      emoji.style.height = LOJA_IMG_TAM + "px";
      emoji.style.flex = "0 0 " + LOJA_IMG_TAM + "px";
      imagem.style.width = "100%";
      imagem.style.height = "100%";
      imagem.style.objectFit = "cover";
      imagem.style.borderRadius = "12px";
      emoji.appendChild(imagem);
    } else {
      emoji.textContent = item.emoji;
    }

    const info = document.createElement("span");
    info.className = "loja-info";

    const nome = document.createElement("strong");
    nome.textContent = item.nome;

    const desc = document.createElement("small");
    desc.textContent = item.desc;

    info.append(nome, desc);

    const preco = document.createElement("span");
    preco.className = "loja-preco";
    preco.textContent = `⭐ ${item.preco}`;

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "loja-comprar";
    botao.textContent = "Comprar";
    botao.disabled = !podeComprar;
    botao.addEventListener("click", () => comprar(item));

    li.append(emoji, info, preco, botao);
    lojaItens.appendChild(li);
  });
}
  

  // ---- Fotos das casinhas (Supabase via API) ----
  const casaModal = document.getElementById("casa-modal");
  console.info("Calendario: casas clicables =", document.querySelectorAll(".casa[data-casa]").length);
  const casaTitulo = document.getElementById("casa-titulo");
  const casaFotosEl = document.getElementById("casa-fotos");
  const casaFicheiro = document.getElementById("casa-ficheiro");
  const casaApagar = document.getElementById("casa-apagar");
  const casaEstado = document.getElementById("casa-estado");
  const casaAcoes = document.getElementById("casa-acoes");
  const casaSub = document.querySelector(".casa-sub");
  const casaEscolherTxt = document.getElementById("casa-escolher-txt");
  let casaAtual = -1;

  function casaMsg(texto, erro) {
    casaEstado.textContent = texto || "";
    casaEstado.style.color = erro ? "#b3202a" : "";
  }

  function renderCasa(fotos, info) {
    casaFotosEl.innerHTML = "";
    const eu = sessao && sessao.user;
    fotos.forEach((f) => {
      const li = document.createElement("li");
      li.className = "casa-foto";
      const img = document.createElement("img");
      img.src = f.url; img.alt = "Foto de " + f.name; img.loading = "lazy";
      img.addEventListener("click", () => window.open(f.url, "_blank", "noopener"));
      const cap = document.createElement("span");
      cap.textContent = f.name;
      li.append(img, cap);
      casaFotosEl.append(li);
    });
    if (!fotos.length) {
      const li = document.createElement("li");
      li.className = "casa-vazia";
      li.textContent = "Hoy todavía no hay foto en esta casita.";
      casaFotosEl.append(li);
    }
    const tenho = fotos.some((f) => f.user === eu);
    casaApagar.hidden = !(info.podeEnviar && tenho);
    casaAcoes.hidden = !info.podeEnviar;
    casaEscolherTxt.textContent = tenho ? "Cambiar mi foto" : "Añadir mi foto";
    casaSub.textContent = info.podeEnviar
      ? "Esta es tu casita: una foto por día. Desaparece a medianoche y mañana podrás poner otra."
      : "Casita de " + (info.donos || []).join(" y ") + ". Solo su dueño puede añadir la foto.";
  }

  async function abrirCasa(n) {
    if (!sessao) {
      contaAbrir.click();
      return;
    }
    casaAtual = n;
    casaTitulo.textContent = "🏠 Casita " + (n + 1);
    casaFotosEl.innerHTML = "";
    casaAcoes.hidden = true;
    casaMsg("Cargando…");
    casaModal.hidden = false;
    try {
      const r = await chamarAPI("casa-list", { casa: n }, "GET");
      casaMsg("");
      renderCasa(r.fotos || [], r);
    } catch (e) {
      casaMsg(e.message, true);
    }
  }

  function comprimirImagem(ficheiro) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(ficheiro);
      const img = new Image();
      img.onload = () => {
        const max = 1280;
        const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k);
        c.height = Math.round(img.naturalHeight * k);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen.")); };
      img.src = url;
    });
  }

  casaFicheiro.addEventListener("change", async () => {
    const f = casaFicheiro.files && casaFicheiro.files[0];
    casaFicheiro.value = "";
    if (!f || casaAtual < 0) return;
    casaMsg("Subiendo foto…");
    try {
      const image = await comprimirImagem(f);
      const r = await chamarAPI("casa-upload", { casa: casaAtual, image });
      renderCasa(r.fotos || [], r);
      casaMsg("¡Foto guardada! 🎄");
    } catch (e) {
      casaMsg(e.message, true);
    }
  });

  casaApagar.addEventListener("click", async () => {
    if (casaAtual < 0) return;
    casaMsg("Quitando…");
    try {
      const r = await chamarAPI("casa-delete", { casa: casaAtual });
      renderCasa(r.fotos || [], r);
      casaMsg("Foto quitada.");
    } catch (e) {
      casaMsg(e.message, true);
    }
  });

  document.getElementById("casa-fechar").addEventListener("click", () => { casaModal.hidden = true; });
  casaModal.addEventListener("click", (e) => { if (e.target === casaModal) casaModal.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !casaModal.hidden) casaModal.hidden = true; });

inventarioAbrir.addEventListener("click", () => {
  renderInventario();
  inventarioModal.hidden = false;
});

inventarioFechar.addEventListener("click", () => { inventarioModal.hidden = true; });
inventarioModal.addEventListener("click", (e) => {
  if (e.target === inventarioModal) inventarioModal.hidden = true;
});
  async function comprar(item) {
    if (!sessao) return;
    lojaEstado.textContent = "A processar compra…";
    lojaEstado.className = "loja-estado";
    try {
      const dados = await chamarAPI("purchase", { id: item.id });
      aplicarEstadoServidor({ ...dados, user: sessao.user, name: sessao.nome });
      lojaEstado.textContent = `¡Has comprado ${item.nome}! ${item.emoji}`;
      lojaEstado.className = "loja-estado ok";
    } catch (erro) {
      lojaEstado.textContent = erro.message;
      lojaEstado.className = "loja-estado erro";
    }
  }

  // Recupera a sessão segura (cookie HttpOnly); não há utilizador/saldo no localStorage.
  (async function restaurarSessao() {
    try {
      const dados = await chamarAPI("me", {}, "GET");
      aplicarEstadoServidor(dados);
    } catch (erro) {
      sessao = null;
      estadoConta = { credits: 0, purchases: [], awardedDays: [], gameEarned: 0 };
      renderConta();
    }
  })();

  contaAbrir.addEventListener("click", abrirLogin);
  adminAbrir.addEventListener("click", abrirAdministracao);
adminFechar.addEventListener("click", fecharAdministracao);

adminModal.addEventListener("click", (e) => {
  if (e.target === adminModal) fecharAdministracao();
});

function fecharAdministracao() {
  adminModal.hidden = true;
}
  
let adminUtilizadorSelecionado = null;

function renderAdministracao(utilizadores) {
  adminUtilizadores.innerHTML = "";

  if (!utilizadores.length) {
    adminUtilizadores.textContent = "Não existem utilizadores.";
    return;
  }
  async function alterarCreditosAdmin(sinal) {
  if (!adminUtilizadorSelecionado) return;

  const valor = Number(adminValor.value);

  if (!Number.isFinite(valor) || valor <= 0) {
    adminEstado.textContent = "Introduz uma quantidade válida.";
    return;
  }
 adminEstado.textContent = "A atualizar créditos...";

  try {
    const dados = await chamarAPI("admin-adjust", {
      user: adminUtilizadorSelecionado,
      amount: sinal * valor,
      note: adminNota.value.trim()
    });

    adminEstado.textContent = "Créditos atualizados com sucesso!";
    adminSaldo.textContent = formatarCreditos(dados.credits);

    await abrirAdministracao();
  } catch (erro) {
    adminEstado.textContent = erro.message;
  }
}

adminSomar.addEventListener("click", () => alterarCreditosAdmin(1));
adminSubtrair.addEventListener("click", () => alterarCreditosAdmin(-1));

adminVoltar.addEventListener("click", () => {
  adminEditar.hidden = true;
  adminEstado.textContent = "";
});
  
  utilizadores.forEach((u) => {
    const linha = document.createElement("div");
    linha.className = "admin-utilizador";

    const nome = document.createElement("strong");
    nome.textContent = u.name || u.user;

    const saldo = document.createElement("span");
    saldo.textContent = `${formatarCreditos(u.credits)} créditos`;

    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = "Gerir";

    botao.addEventListener("click", () => {
      adminUtilizadorSelecionado = u.user;
      adminNome.textContent = u.name || u.user;
      adminSaldo.textContent = formatarCreditos(u.credits);
      adminEditar.hidden = false;
      adminValor.value = "";
      adminNota.value = "";
      renderHistoricoAdmin(u);
    });

    linha.append(nome, saldo, botao);
    adminUtilizadores.appendChild(linha);
  });
}
async function abrirAdministracao() {
  adminModal.hidden = false;
  adminEstado.textContent = "A carregar utilizadores...";
  adminEditar.hidden = true;

  try {
    const dados = await chamarAPI("admin-list", {}, "GET");
    adminEstado.textContent = "";
    renderAdministracao(dados.users || []);
  } catch (erro) {
    adminEstado.textContent = erro.message;
  }
}
  loginFechar.addEventListener("click", fecharLogin);
  loginModal.addEventListener("click", (e) => {
    if (e.target === loginModal) fecharLogin();
  });
  contaSair.addEventListener("click", sair);

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submit = loginForm.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await entrar(loginUser.value, loginPass.value);
      fecharLogin();
      loginForm.reset();
    } catch (erro) {
      loginErro.hidden = false;
      loginErro.textContent = erro.message || "Utilizador ou palavra-passe incorretos.";
      loginPass.value = "";
      loginPass.focus();
    } finally {
      submit.disabled = false;
    }
  });

  lojaAbrir.addEventListener("click", () => {
    if (!LOJA_ATIVA) return;
    lojaEstado.textContent = "";
    lojaEstado.className = "loja-estado";
    renderLoja();
    lojaModal.hidden = false;
  });
  lojaFechar.addEventListener("click", () => { lojaModal.hidden = true; });
  lojaModal.addEventListener("click", (e) => {
    if (e.target === lojaModal) lojaModal.hidden = true;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!loginModal.hidden) fecharLogin();
    else if (!lojaModal.hidden) lojaModal.hidden = true;
    else if (!inventarioModal.hidden) inventarioModal.hidden = true;
  });

  // --- Mini juego arcade: atrapa los regalos ---
  const JOGO_DURACAO = 45;             // segundos por partida
  const JOGO_CREDITO_POR_PONTO = 0.1;  // 0,1 crédito por punto
  const JOGO_LIMITE_DIARIO = 20;       // máximo de créditos por persona y día
  const STORE_RECORDE = "advent-recorde-v1";

  const arcadeAbrir = document.getElementById("jogo-abrir");
  const arcadeModal = document.getElementById("jogo-modal");
  const arcadeFechar = document.getElementById("jogo-fechar");
  const arcadeArea = document.getElementById("jogo-area");
  const arcadeCesta = document.getElementById("jogo-cesta");
  const arcadePontos = document.getElementById("jogo-pontos");
  const arcadeTempo = document.getElementById("jogo-tempo");
  const arcadeRecorde = document.getElementById("jogo-recorde");
  const arcadeLimite = document.getElementById("jogo-limite");
  const arcadeComecar = document.getElementById("jogo-comecar");
  const arcadeRepetir = document.getElementById("jogo-repetir");
  const arcadeFim = document.getElementById("jogo-fim");
  const arcadeFinalPontos = document.getElementById("jogo-final-pontos");
  const arcadeGanho = document.getElementById("jogo-ganho");
  const arcadeAviso = document.getElementById("jogo-aviso");

  // Lo que puede caer: regalos, campanas, estrellas y alguna bomba.
  const ARCADE_TIPOS = [
    { emoji: "🎁", pontos: 1,  peso: 55 },
    { emoji: "🔔", pontos: 2,  peso: 20 },
    { emoji: "⭐", pontos: 3,  peso: 15 },
    { emoji: "💣", pontos: -2, peso: 10 }
  ];

  const arcade = {
    ativo: false,
    pontos: 0,
    restante: JOGO_DURACAO,
    itens: [],
    cestaX: 0,
    largura: 0,
    altura: 0,
    ultimoSpawn: 0,
    ultimoFrame: 0,
    raf: 0,
    tempoMostrado: -1,
    esquerda: 0,
    gameId: null
  };

  // Coloca la cesta con transform (no provoca layout) y mide el área solo cuando hace falta.
  function arcadePosicionarCesta() {
    arcadeCesta.style.transform = `translate3d(${(arcade.cestaX - 35).toFixed(1)}px, 0, 0)`;
  }

  function arcadeMedirArea() {
    arcade.esquerda = arcadeArea.getBoundingClientRect().left;
  }

  function arcadeMoverCesta(clientX) {
    arcade.cestaX = Math.max(35, Math.min(arcade.largura - 35, clientX - arcade.esquerda));
  }

  function arcadeChave() {
    return sessao ? sessao.user : "anon";
  }


   function arcadeLerRecordes() {
    try {
      const dados = JSON.parse(localStorage.getItem(STORE_RECORDE) || "{}");
      return dados && typeof dados === "object" && !Array.isArray(dados)
        ? dados
        : {};
    } catch (e) {
      return {};
    }
  }

  function arcadeRecordeDe() {
    const todos = arcadeLerRecordes();
    const n = Number(todos[arcadeChave()]);
    return Number.isFinite(n) ? n : 0;
  }

  function arcadeGravarRecorde(pontos) {
    const todos = arcadeLerRecordes();
    if (!(Number(todos[arcadeChave()]) >= pontos)) {
      todos[arcadeChave()] = pontos;
      try {
        localStorage.setItem(STORE_RECORDE, JSON.stringify(todos));
      } catch (e) {
        // Não foi possível guardar o recorde.
      }
    }
  }

  function arcadeAtualizarRecorde() {
    arcadeRecorde.textContent = arcadeRecordeDe();
  }

  // O limite diário é devolvido pelo servidor; nunca é calculado no navegador.
  function arcadeGanhoHoje() {
    return sessao ? Number(estadoConta.gameEarned) || 0 : 0;
  }


  function arcadeAtualizarLimite() {
    if (!arcadeLimite) return;
    if (!sessao) {
      arcadeLimite.textContent = `—/${JOGO_LIMITE_DIARIO}`;
      return;
    }
    arcadeLimite.textContent = `${formatarCreditos(arcadeGanhoHoje())}/${JOGO_LIMITE_DIARIO}`;
  }

  function arcadeCentrarCesta() {
    arcade.largura = arcadeArea.clientWidth;
    arcade.altura = arcadeArea.clientHeight;
    arcade.cestaX = arcade.largura / 2;
    arcadeMedirArea();
    arcadePosicionarCesta();
  }

  function arcadeLimparItens() {
    arcade.itens.forEach((item) => item.el.remove());
    arcade.itens = [];
  }

  function arcadeMostrarPonto(texto, x, y, mau) {
    const span = document.createElement("span");
    span.className = "arcade-ponto" + (mau ? " mau" : "");
    span.textContent = texto;
    span.style.left = x + "px";
    span.style.top = y + "px";
    arcadeArea.appendChild(span);
    setTimeout(() => span.remove(), 750);
  }

  function arcadeEscolherTipo() {
    const total = ARCADE_TIPOS.reduce((soma, tipo) => soma + tipo.peso, 0);
    let sorte = Math.random() * total;
    for (const tipo of ARCADE_TIPOS) {
      sorte -= tipo.peso;
      if (sorte <= 0) return tipo;
    }
    return ARCADE_TIPOS[0];
  }

  function arcadeCriarItem() {
    const tipo = arcadeEscolherTipo();
    const el = document.createElement("span");
    el.className = "arcade-item";
    el.textContent = tipo.emoji;
    el.setAttribute("aria-hidden", "true");

    const tamanho = 30;
    const x = 20 + Math.random() * Math.max(1, arcade.largura - 40);
    const item = { el, x, y: -tamanho, tipo, tamanho };
    el.style.transform = `translate(${x - tamanho / 2}px, ${item.y}px)`;
    arcadeArea.appendChild(el);
    arcade.itens.push(item);
  }

  function arcadeAtualizarHud() {
    arcadePontos.textContent = arcade.pontos;
    const seg = Math.max(0, Math.ceil(arcade.restante));
    if (seg !== arcade.tempoMostrado) {
      arcadeTempo.textContent = seg;
      arcade.tempoMostrado = seg;
    }
  }

  async function arcadeTerminar() {
    arcade.ativo = false;
    if (arcade.raf) cancelAnimationFrame(arcade.raf);
    arcade.raf = 0;
    arcadeArea.classList.remove("ativo");
    arcadeLimparItens();
    arcadeAviso.hidden = true;

    const pontos = arcade.pontos;
    arcadeFinalPontos.textContent = pontos;
    arcadeFim.hidden = false;
    arcadeComecar.hidden = true;
    arcadeGravarRecorde(pontos);
    arcadeAtualizarRecorde();

    if (!sessao) {
      arcadeGanho.textContent = "Entra com a tua conta para guardar os créditos.";
    } else if (!arcade.gameId) {
      arcadeGanho.textContent = "Não foi possível validar esta partida. Tenta novamente.";
    } else {
      arcadeGanho.textContent = "A validar a partida e os créditos…";
      try {
        const dados = await chamarAPI("game-reward", { points: pontos, gameId: arcade.gameId });
        arcade.gameId = null;
        aplicarEstadoServidor({ ...dados, user: sessao.user, name: sessao.nome });
        if (dados.reward > 0) {
          mostrarAvisoCreditos(dados.reward);
          arcadeGanho.textContent = `Has ganado ${formatarCreditos(dados.reward)} créditos ⭐` +
            (dados.gameEarned >= JOGO_LIMITE_DIARIO ? " · límite diario alcanzado" : "");
        } else if (dados.gameEarned >= JOGO_LIMITE_DIARIO) {
          arcadeGanho.textContent = `Has alcanzado el límite diario de ${JOGO_LIMITE_DIARIO} créditos. Vuelve mañana.`;
        } else {
          arcadeGanho.textContent = "Esta vez no has ganado créditos. ¡Prueba otra vez!";
        }
      } catch (erro) {
        arcade.gameId = null;
        arcadeGanho.textContent = erro.message;
      }
    }
    arcadeGanho.className = "jogo-ganho";
    arcadeAtualizarLimite();
  }

  function arcadeFrame(agora) {
    if (!arcade.ativo) return;
    const dt = Math.min(50, agora - arcade.ultimoFrame) / 1000;
    arcade.ultimoFrame = agora;
    arcade.restante -= dt;

    if (arcade.restante <= 0) {
      arcade.restante = 0;
      arcadeAtualizarHud();
      arcadeTerminar();
      return;
    }

    const progresso = 1 - arcade.restante / JOGO_DURACAO;
    const velocidade = 95 + progresso * 165; // px por segundo
    const intervalo = 760 - progresso * 330; // ms entre apariciones

    if (agora - arcade.ultimoSpawn >= intervalo) {
      arcade.ultimoSpawn = agora;
      arcadeCriarItem();
    }

    const cestaTopo = arcade.altura - 8 - 46;
    const cestaMeia = 35;
    const restantes = [];

    for (const item of arcade.itens) {
      item.y += velocidade * dt;
      item.el.style.transform = `translate(${item.x - item.tamanho / 2}px, ${item.y}px)`;

      const base = item.y + item.tamanho;
      const dentroX = Math.abs(item.x - arcade.cestaX) <= cestaMeia + item.tamanho * 0.3;
      const dentroY = base >= cestaTopo && item.y <= cestaTopo + 46;

      if (dentroX && dentroY) {
        item.el.remove();
        arcade.pontos = Math.max(0, arcade.pontos + item.tipo.pontos);
        arcadeMostrarPonto(
          (item.tipo.pontos > 0 ? "+" : "") + item.tipo.pontos,
          item.x,
          cestaTopo - 6,
          item.tipo.pontos < 0
        );
        continue;
      }

      if (item.y > arcade.altura + 40) {
        item.el.remove();
        continue;
      }
      restantes.push(item);
    }

    arcade.itens = restantes;
    arcadePosicionarCesta();
    arcadeAtualizarHud();
    arcade.raf = requestAnimationFrame(arcadeFrame);
  }

  async function arcadeComecarPartida() {
    if (arcade.raf) cancelAnimationFrame(arcade.raf);
    arcade.raf = 0;
    arcade.gameId = null;
    if (sessao) {
      arcadeComecar.disabled = true;
      arcadeRepetir.disabled = true;
      try {
        const inicio = await chamarAPI("game-start");
        arcade.gameId = inicio.gameId;
        aplicarEstadoServidor({ ...inicio, user: sessao.user, name: sessao.nome });
      } catch (erro) {
        arcadeGanho.textContent = erro.message;
        arcadeGanho.className = "jogo-ganho erro";
        arcadeComecar.disabled = false;
        arcadeRepetir.disabled = false;
        return;
      }
    }
    arcade.largura = arcadeArea.clientWidth;
    arcade.altura = arcadeArea.clientHeight;
    arcade.ativo = true;
    arcade.pontos = 0;
    arcade.restante = JOGO_DURACAO;
    arcade.ultimoSpawn = performance.now();
    arcade.ultimoFrame = performance.now();
    arcade.tempoMostrado = -1;
    arcadeLimparItens();
    arcadeCentrarCesta();
    arcadeFim.hidden = true;
    arcadeComecar.hidden = true;
    arcadeAviso.hidden = true;
    arcadeComecar.disabled = false;
    arcadeRepetir.disabled = false;
    arcadeArea.classList.add("ativo");
    arcadeAtualizarHud();
    arcade.raf = requestAnimationFrame(arcadeFrame);
  }

  function arcadeParar() {
    arcade.ativo = false;
    if (arcade.raf) cancelAnimationFrame(arcade.raf);
    arcade.raf = 0;
    arcadeArea.classList.remove("ativo");
    arcadeLimparItens();
  }

  function arcadeAbrirJogo() {
    arcadeParar();
    arcade.pontos = 0;
    arcade.restante = JOGO_DURACAO;
    arcade.tempoMostrado = -1;
    arcadeAtualizarHud();
    arcadeFim.hidden = true;
    arcadeComecar.hidden = false;
    arcadeAviso.hidden = false;
    arcadeAtualizarRecorde();
    arcadeAtualizarLimite();
    arcadeModal.hidden = false;
    // Ya visible: medimos el área y colocamos la cesta en el centro.
    requestAnimationFrame(arcadeCentrarCesta);
  }

  function arcadeFecharJogo() {
    arcadeParar();
    arcadeModal.hidden = true;
  }

  arcadeAbrir.addEventListener("click", arcadeAbrirJogo);
  arcadeFechar.addEventListener("click", arcadeFecharJogo);
  arcadeModal.addEventListener("click", (e) => {
    if (e.target === arcadeModal) arcadeFecharJogo();
  });
  arcadeComecar.addEventListener("click", arcadeComecarPartida);
  arcadeRepetir.addEventListener("click", arcadeComecarPartida);

  arcadeArea.addEventListener("pointermove", (e) => {
    if (!arcade.ativo) return;
    arcadeMoverCesta(e.clientX); // la cesta se dibuja en el siguiente frame
  }, { passive: true });

  arcadeArea.addEventListener("pointerdown", (e) => {
    if (!arcade.ativo) return;
    e.preventDefault();
    arcadeMedirArea();
    arcadeMoverCesta(e.clientX);
  });

  document.addEventListener("keydown", (e) => {
    if (arcadeModal.hidden) return;
    if (e.key === "Escape") {
      arcadeFecharJogo();
      return;
    }
    if (!arcade.ativo) return;
    const passo = e.shiftKey ? 48 : 26;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      arcade.cestaX = Math.max(35, arcade.cestaX - passo);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      arcade.cestaX = Math.min(arcade.largura - 35, arcade.cestaX + passo);
    }
  });

  window.addEventListener("resize", () => {
    if (arcadeModal.hidden) return;
    arcade.largura = arcadeArea.clientWidth;
    arcade.altura = arcadeArea.clientHeight;
    arcade.cestaX = Math.max(35, Math.min(arcade.largura - 35, arcade.cestaX));
    arcadeMedirArea();
    arcadePosicionarCesta();
  });

  // API pública de solo lectura: las modificaciones de saldo requieren endpoints autenticados.
  window.RQ = {
    utilizador: () => (sessao ? { ...sessao } : null),
    saldo: () => (sessao ? creditosDe(sessao.user) : 0)
  };

  // Nieve decorativa en tres capas de profundidad (lejos, medio, cerca).
  const neve = document.getElementById("snow");
  // En el móvil, menos copos: cada uno es un elemento animado y el procesador lo nota.
  const PEQUENO = window.matchMedia && window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const TOTAL_FLAKES = PEQUENO ? 110 : 340;
  for (let i = 0; i < TOTAL_FLAKES; i++) {
    const camada = i % 3; // 0 = lejos, 1 = medio, 2 = cerca
    const floco = document.createElement("span");
    floco.className = "flake " + (camada === 2 ? "perto" : camada === 1 ? "medio" : "longe");
    floco.textContent = Math.random() > 0.6 ? "❄" : "•";
    floco.style.left = (Math.random() * 104 - 2) + "vw";
    floco.style.fontSize = (camada === 2
      ? 14 + Math.random() * 18
      : camada === 1
        ? 8 + Math.random() * 10
        : 3 + Math.random() * 6) + "px";
    floco.style.opacity = (camada === 2
      ? 0.75 + Math.random() * 0.25
      : camada === 1
        ? 0.45 + Math.random() * 0.3
        : 0.25 + Math.random() * 0.3).toFixed(2);
    floco.style.animationDuration = (camada === 2
      ? 9 + Math.random() * 8
      : camada === 1
        ? 12 + Math.random() * 10
        : 18 + Math.random() * 14) + "s";
    floco.style.animationDelay = (-Math.random() * 30) + "s";
    floco.style.setProperty("--drift", ((Math.random() - 0.5) * 150).toFixed(0) + "px");
    neve.appendChild(floco);
  }

  // Día o noche según el reloj de quien mira (8:00-17:30 = día). Para probar: ?tema=dia o ?tema=noche
  const cena = document.querySelector(".cena");
  function atualizarCeu() {
    const forcado = new URLSearchParams(window.location.search).get("tema");
    let dia;
    if (forcado === "dia") dia = true;
    else if (forcado === "noche" || forcado === "noite") dia = false;
    else {
      const agora = new Date();
      const hora = agora.getHours() + agora.getMinutes() / 60;
      dia = hora >= 8 && hora < 17.5;
    }
    cena.classList.toggle("dia", dia);
  }
  atualizarCeu();
  setInterval(atualizarCeu, 60000);

  // La estrella fugaz aparece en un sitio distinto del cielo cada vez (mientras está invisible).
  const cadente = document.querySelector(".estrela-cadente");
  if (cadente) {
    cadente.addEventListener("animationiteration", () => {
      cadente.style.left = (6 + Math.random() * 52).toFixed(0) + "%";
      cadente.style.top = (2 + Math.random() * 16).toFixed(0) + "%";
    });
  }

  render();
})();
