import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"; /* Importa initializeApp (función/objeto SDK) para iniciar la aplicación Firebase con las credenciales del proyecto */
import {
  getFirestore, /* Importa getFirestore (función/objeto SDK) para obtener la instancia de la base de datos Cloud Firestore */
      collection, /* Importa collection (función/objeto SDK) para apuntar a una colección específica dentro de Firestore */
  addDoc, /* Importa addDoc (función/objeto SDK) para insertar nuevos documentos con ID automático en una colección */
    doc, /* Importa doc (función/objeto SDK) para referenciar un documento concreto por su ID en Firestore */
  updateDoc, /* Importa updateDoc (función/objeto SDK) para modificar campos de un documento existente en Firestore */
      onSnapshot /* Importa onSnapshot (función/objeto SDK) para abrir un listener en tiempo real ante cambios en la base de datos */
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"; /* Importa el módulo de Firestore v10.12.2 desde el CDN oficial de Google */
const firebaseConfig = { /* Objeto constante (const) con las claves públicas y rutas de conexión del proyecto en Firebase */
    apiKey: "AIzaSyDHQcJHSdZL9TbQ096_01mY-sz92cdlgZ4", /* Propiedad string: clave pública de API que identifica el proyecto ante los servicios de Firebase */
  authDomain: "the-flamingo-palace-ee04b.firebaseapp.com", /* Propiedad string: dominio de autenticación asociado al proyecto en Firebase */
      projectId: "the-flamingo-palace-ee04b", /* Propiedad string: identificador único del proyecto en Google Cloud / Firebase */
  storageBucket: "the-flamingo-palace-ee04b.firebasestorage.app", /* Propiedad string: bucket de almacenamiento en la nube configurado para el proyecto */
    messagingSenderId: "53035396905", /* Propiedad string: identificador del remitente para mensajería en la nube */
  appId: "1:53035396905:web:de9f5b0a15c7476e995138", /* Propiedad string: identificador único de esta aplicación web dentro de Firebase */
      measurementId: "G-C5JMVRTZJF" /* Propiedad string: ID de medición de analíticas vinculado al proyecto */
};
 const app = initializeApp(firebaseConfig); /* Variable constante (objeto app de Firebase): inicializa el SDK con firebaseConfig; sirve como base para los demás servicios */
  const db = getFirestore(app); /* Variable constante (instancia Firestore): conecta la app inicializada con la base de datos en tiempo real de Firestore */
const reservacionesRef = collection(db, "reservaciones"); /* Variable constante (referencia de colección): apunta a la colección "reservaciones" donde se leen y guardan las reservas */
const LOGO_HOTEL_URL = "https://i.ibb.co/FbTkwz5N/IMAGEN.jpg"; /* Constante string: URL de la imagen del logotipo oficial usada en la pantalla de carga */
function mostrarPantallaCargaLogo() { /* Función sin parámetros: crea y muestra una pantalla de carga con el logo y barra animada durante 1.5 s al entrar o cambiar de vista */
  if (document.getElementById("pantalla-carga-flamingo")) return; /* Condicional de guarda: si ya existe el overlay en el DOM, sale de la función para no duplicarlo */
    const overlay = document.createElement("div"); /* Variable local const (elemento HTMLDivElement): crea el contenedor a pantalla completa de la pantalla de carga */
  overlay.id = "pantalla-carga-flamingo"; /* Propiedad string: asigna el ID único para identificar y luego remover el overlay */
      overlay.style.cssText = `
         position: fixed;      inset: 0;
          z-index: 99999;   background: linear-gradient(135deg, #fffbeb 0%, #ffedd5 100%);
           display: flex;  flex-direction: column;   align-items: center;
           justify-content: center;gap: 1rem; transition: opacity 0.4s ease;
    `; /* Propiedad string: define estilos en línea para cubrir la ventana, centrar elementos y animar el desvanecimiento */
  overlay.innerHTML = `
        <img src="${LOGO_HOTEL_URL}" alt="The Flamingo Palace" style="width: 130px; height: 130px; border-radius: 50%; object-fit: cover; border: 4px solid #ea580c; box-shadow: 0 10px 25px rgba(234, 88, 12, 0.3);">
       <h2 style="margin: 0; color: #c2410c; font-family: system-ui, sans-serif; font-size: 1.5rem;">The Flamingo Palace</h2>
       <p style="margin: 0; color: #78350f; font-family: system-ui, sans-serif; font-size: 0.95rem;">Cargando experiencia frente al mar...</p>
        <div style="width: 220px; height: 6px; background: #fed7aa; border-radius: 999px; overflow: hidden; margin-top: 0.25rem;">
            <div id="barra-carga-flamingo" style="width: 0%; height: 100%; background: #ea580c; transition: width 1.4s linear;"></div>
        </div>
    `; /* Propiedad string: inyecta el HTML interno con el logo circular, título, mensaje y barra de progreso */
    document.body.appendChild(overlay); /* Método DOM: agrega el overlay al final de <body> para hacerlo visible al usuario */
  requestAnimationFrame(() => { /* API del navegador: programa la animación en el siguiente cuadro de renderizado para que la transición CSS corra suavemente */
      const barra = document.getElementById("barra-carga-flamingo"); /* Variable local const (HTMLElement | null): busca la barra interna que crecerá de 0% a 100% */
    if (barra) barra.style.width = "100%"; /* Si existe la barra, cambia su ancho a 100% activando la transición de 1.4 s */
  });
    setTimeout(() => { /* Temporizador: espera 1500 ms (1.5 s) antes de iniciar el ocultamiento de la pantalla de carga */
      overlay.style.opacity = "0"; /* Cambia la opacidad a 0 para desvanecer visualmente el overlay */
    setTimeout(() => overlay.remove(), 400); /* Temporizador anidado: espera 400 ms (duración de la transición de opacidad) y elimina el nodo del DOM */
    }, 1500); /* Duración en milisegundos del temporizador principal */
}
mostrarPantallaCargaLogo(); /* Invocación inmediata: ejecuta la pantalla de carga apenas se evalúa este script módulo */
const CUPONES_VALIDOS = { /* Objeto constante (diccionario código -> porcentaje): define los cupones promocionales aceptados y su descuento decimal */
  "NAVIDAD25": 0.25, /* Propiedad number (0.25): representa el 25% de descuento al aplicar el cupón NAVIDAD25 */
      "FLAMINGO50": 0.50 /* Propiedad number (0.50): representa el 50% de descuento al aplicar el cupón FLAMINGO50 */
};
let descuentoAplicado = 0; /* Variable let (number): almacena el porcentaje decimal de descuento activo (0 si no hay cupón aplicado) */
  let codigoCuponActivo = ""; /* Variable let (string): guarda el texto del cupón validado actualmente o cadena vacía si no aplica ninguno */
let reservaEnEdicion = null; /* Variable let (Object | null): guarda la reservación activa cargada para editar; null cuando se crea una reserva nueva */
const HABITACIONES_CATALOGO = [ /* Array constante de objetos: catálogo maestro de las 20 habitaciones con ID, nombre, tarifa por noche, capacidad y amenidades */
    { id: "101_estandar_arena", nombre: "101. Estándar Arena", precio: 1850, capacidad: "Hasta 4 personas", amenidades: ["2 Camas Matrimoniales", "Balcón con vista al jardín tropical", "Aire acondicionado silencioso", "Wi-Fi de alta velocidad", "Smart TV 50\""] }, /* Objeto habitación 101: string id, string nombre, number precio, string capacidad, Array<string> amenidades */
  { id: "102_estandar_brisa", nombre: "102. Estándar Brisa", precio: 1950, capacidad: "Hasta 2 personas", amenidades: ["Cama Queen Size", "Balcón privado con hamaca", "Acceso directo a alberca", "Frigobar surtido", "Caja fuerte digital"] }, /* Objeto habitación 102: tarifa estándar queen con acceso a alberca */
      { id: "103_doble_coral", nombre: "103. Doble Coral", precio: 2200, capacidad: "Hasta 4 personas", amenidades: ["2 Camas Queen Size", "Terraza soleada en planta baja", "Cafetera Nespresso", "Baño con ducha tipo lluvia", "Wi-Fi dedicado"] }, /* Objeto habitación 103: habitación doble con terraza */
  { id: "104_el_paraiso_hassel", nombre: "104. El Paraíso con Hassel", precio: 2650, capacidad: "Hasta 2 personas", amenidades: ["Cama King Size de lujo", "Sala de lectura iluminada", "Vista panorámica a la bahía de Bucerías", "Desayuno buffet incluido", "Batas y pantuflas"] }, /* Objeto habitación 104: suite destacada con vista a la bahía y desayuno */
    { id: "105_jardin_palmeras", nombre: "105. Estándar Jardín Palmeras", precio: 1900, capacidad: "Hasta 3 personas", amenidades: ["1 Cama King Size", "Patio privado rodeado de palmeras", "Aire acondicionado", "Smart TV 50\"", "Servicio diario de limpieza"] }, /* Objeto habitación 105: habitación con patio privado y palmeras */
  { id: "106_terraza_marina", nombre: "106. Doble Terraza Marina", precio: 2350, capacidad: "Hasta 4 personas", amenidades: ["2 Camas Matrimoniales", "Terraza amplia con mesa exterior", "Vista parcial al océano", "Minibar incluido", "Secadora y amenidades orgánicas"] }, /* Objeto habitación 106: habitación doble con vista parcial al mar */
      { id: "201_suite_flamingo_sol", nombre: "201. Suite Flamingo Sol", precio: 3200, capacidad: "Hasta 2 personas", amenidades: ["Frente al mar con balcón panorámico", "Cama King Size", "Desayuno buffet incluido", "Sala de estar independiente", "Room service 24/7"] }, /* Objeto suite 201: suite frente al mar con sala y desayuno */
  { id: "202_suite_atardecer", nombre: "202. Suite Atardecer", precio: 3450, capacidad: "Hasta 3 personas", amenidades: ["Orientación oeste hacia la puesta de sol", "Cama King Size + Sofá cama", "Tina de hidromasaje interior", "Minibar premium", "Wi-Fi de alta velocidad"] }, /* Objeto suite 202: suite orientada al atardecer con hidromasaje */
    { id: "203_suite_costa_dorada", nombre: "203. Suite Costa Dorada", precio: 3800, capacidad: "Hasta 4 personas", amenidades: ["2 Camas Matrimoniales de lujo", "Comedor privado", "Acceso preferencial a camastros", "Vista 180° al Pacífico", "Desayuno y cena incluidos"] }, /* Objeto suite 203: suite con vista 180° y alimentos incluidos */
  { id: "204_bungalow_tropical", nombre: "204. Bungalow Tropical", precio: 4300, capacidad: "Hasta 4 personas", amenidades: ["Cabaña independiente entre palmeras", "A pocos pasos de la arena", "Hamaca y terraza privada", "Cocineta equipada", "Estacionamiento preferencial"] }, /* Objeto bungalow 204: cabaña independiente cerca de la playa */
      { id: "205_suite_bahia_banderas", nombre: "205. Suite Bahía de Banderas", precio: 3600, capacidad: "Hasta 3 personas", amenidades: ["Balcón esquinero frente a la bahía", "Cama King Size", "Ducha panorámica", "Desayuno gourmet incluido", "Cafetera expreso"] }, /* Objeto suite 205: suite esquinera con vista a la bahía */
  { id: "206_junior_suite_olas", nombre: "206. Junior Suite Olas del Pacífico", precio: 2950, capacidad: "Hasta 2 personas", amenidades: ["Cama King Size", "Balcón privado sobre la playa", "Sala lounge", "Acceso al club de playa", "Smart TV 55\""] }, /* Objeto suite 206: junior suite sobre la playa con club de playa */
    { id: "207_suite_familiar_nayarit", nombre: "207. Suite Familiar Nayarit", precio: 4100, capacidad: "Hasta 5 personas", amenidades: ["2 Recámaras conectadas", "Sala de estar familiar", "2 Baños completos", "Vista frontal a alberca y mar", "Desayuno incluido para toda la familia"] }, /* Objeto suite 207: suite familiar con dos recámaras conectadas */
  { id: "301_master_pacifico", nombre: "301. Master Suite Pacífico", precio: 5100, capacidad: "Hasta 5 personas", amenidades: ["Recámara principal King", "Sala lounge con sofá cama", "Tina de hidromasaje", "Terraza panorámica", "Todo incluido gourmet"] }, /* Objeto master 301: master suite con terraza panorámica y todo incluido */
      { id: "302_suite_presidencial", nombre: "302. Suite Presidencial", precio: 6500, capacidad: "Hasta 6 personas", amenidades: ["2 Recámaras King", "Jacuzzi privado en terraza panorámica", "Servicio VIP 24 horas", "Sala-comedor de lujo", "Experiencia Todo Incluido Premium"] }, /* Objeto presidencial 302: suite presidencial con jacuzzi y servicio VIP */
  { id: "303_villa_frente_mar", nombre: "303. Villa Frente al Mar", precio: 5400, capacidad: "Hasta 4 personas", amenidades: ["Acceso directo a la playa privada", "Alberca de inmersión privada", "Cama King Size con dosel", "Terraza con camastros", "Cena romántica incluida"] }, /* Objeto villa 303: villa con alberca privada y acceso directo a playa */
    { id: "304_penthouse_flamingos", nombre: "304. Penthouse Los Flamingos", precio: 6900, capacidad: "Hasta 6 personas", amenidades: ["Nivel superior con vista 360°", "Terraza lounge con jacuzzi exterior", "2 Suites principales", "Mayordomo privado", "Traslado aeropuerto incluido"] }, /* Objeto penthouse 304: penthouse con vista 360° y jacuzzi exterior */
  { id: "305_suite_luna_miel", nombre: "305. Suite Luna de Miel", precio: 4600, capacidad: "Hasta 2 personas", amenidades: ["Decoración romántica de bienvenida", "Jacuzzi frente al ventanal al mar", "Cama King Size", "Desayuno en la habitación", "Masaje en pareja incluido"] }, /* Objeto suite 305: suite romántica con jacuzzi frente al mar */
      { id: "306_bungalow_arena_blanca", nombre: "306. Bungalow Arena Blanca", precio: 4450, capacidad: "Hasta 4 personas", amenidades: ["Ubicación en primera línea de playa", "Terraza de madera con pérgola", "1 King + 2 Individuales", "Ducha exterior privada", "Club de playa VIP"] }, /* Objeto bungalow 306: bungalow en primera línea de playa */
  { id: "307_gran_suite_imperial", nombre: "307. Gran Suite Imperial", precio: 7200, capacidad: "Hasta 6 personas", amenidades: ["La suite más exclusiva del resort", "Piscina infinity privada en terraza", "2 Recámaras Master + Estudio", "Chef y concierge bajo solicitud", "Todo Incluido Ultra Premium"] } /* Objeto suite 307: suite de mayor tarifa con piscina infinity privada */
];
let reservacionesNube = []; /* Variable let (Array<Object>): almacena en memoria las reservaciones sincronizadas desde Cloud Firestore */
 function obtenerReservaciones() { return reservacionesNube; } /* Función getter: retorna el arreglo actual de reservaciones obtenidas de Firestore */
 function obtenerEstadoHabitacion(habId) { /* Función con parámetro string habId: evalúa si la habitación está ocupada hoy por alguna reserva activa */
 const hoy = new Date().toISOString().split("T")[0]; /* Variable local const (string YYYY-MM-DD): obtiene la fecha local/ISO de hoy para comparar vigencia */    const activa = obtenerReservaciones().find(res => /* Variable local const (Object | undefined): busca la primera reserva que ocupe habId en la fecha actual */
      res.estado === "Activa" && /* Condición booleana: ignora reservaciones canceladas o inactivas */
    res.fechaLimite >= hoy && /* Condición booleana: considera ocupada mientras la fecha límite de salida sea hoy o posterior */
   Array.isArray(res.habitaciones) && /* Condición booleana: asegura que res.habitaciones sea un arreglo antes de usar .includes */
      res.habitaciones.includes(habId) /* Condición booleana: verifica si esta reserva incluye el ID de habitación consultado */
    );
  if (activa) { /* Si se encontró una reserva activa vigente para esta habitación */
      return {
        ocupada: true, /* Propiedad boolean: indica que la habitación no está disponible */
          huesped: activa.nombre, /* Propiedad string: nombre del huésped que ocupa la habitación */  
           hasta: activa.fechaLimite, /* Propiedad string: fecha en que se libera la habitación */
          folio: activa.folio /* Propiedad string: código de folio de la reservación activa */
      };
  }
    return { ocupada: false }; /* Objeto con boolean ocupada: false cuando ninguna reserva activa bloquea el cuarto */
}
document.addEventListener("DOMContentLoaded", () => { /* Listener del DOM: se ejecuta cuando el HTML inicial terminó de cargarse y parsearse */
    const btnMenu = document.getElementById("menu-toggle"); /* Variable local const (HTMLElement | null): botón hamburguesa para abrir el menú en móvil */
  const btnCerrarMenu = document.getElementById("menu-close"); /* Variable local const (HTMLElement | null): botón "✕" para cerrar el menú deslizante en móvil */
      const navLinks = document.getElementById("nav-links"); /* Variable local const (HTMLElement | null): lista/cajón de enlaces de navegación principal */
  if (btnMenu && navLinks) { /* Verifica que existan tanto el botón de abrir como el contenedor de enlaces */
      btnMenu.addEventListener("click", () => { /* Evento click en botón hamburguesa */
        navLinks.classList.add("abierto"); /* Agrega la clase CSS "abierto" para deslizar el menú a la vista */
          btnMenu.setAttribute("aria-expanded", "true"); /* Actualiza el atributo de accesibilidad indicando que el menú está expandido */
      });
  }
    if (btnCerrarMenu && navLinks) { /* Verifica que existan el botón de cerrar y el contenedor de enlaces */
      btnCerrarMenu.addEventListener("click", () => { /* Evento click en botón cerrar */
          navLinks.classList.remove("abierto"); /* Quita la clase CSS "abierto" para ocultar el menú lateral */
        btnMenu.setAttribute("aria-expanded", "false"); /* Actualiza el atributo de accesibilidad indicando que el menú está contraído */
      });
    }
  if (navLinks) { /* Si existe el menú de navegación */
       navLinks.querySelectorAll("a").forEach(enlace => { /* Recorre cada enlace <a> dentro del menú */
         enlace.addEventListener("click", () => { /* Evento click al elegir una sección */
            navLinks.classList.remove("abierto"); /* Cierra automáticamente el menú móvil al navegar */
          if (btnMenu) btnMenu.setAttribute("aria-expanded", "false"); /* Restablece aria-expanded a false en el botón hamburguesa */
        });
      });
  }
  inicializarFormularioReserva(); /* Función sin parámetros: enlaza eventos y validaciones del formulario de reservación en contacto.html */
    inicializarConsultaHuesped(); /* Función sin parámetros: enlaza la búsqueda, edición y cancelación de reservas para el huésped */
   inicializarPanelAdmin(); /* Función sin parámetros: configura el acceso y renderizado del tablero administrativo */
      inicializarFiltrosCatalogo(); /* Función sin parámetros: activa el selector de filtrado en el catálogo de habitaciones */
   inicializarModalesHabitaciones(); /* Función sin parámetros: crea y enlaza el modal (<dialog>) con las amenidades de cada habitación */
  onSnapshot(reservacionesRef, (snapshot) => { /* Suscripción en vivo a Firestore: se ejecuta al inicio y cada vez que cambia algún documento en "reservaciones" */
      reservacionesNube = snapshot.docs.map(documento => ({ /* Reasigna array de objetos: transforma cada QueryDocumentSnapshot en un objeto plano con su ID */
        docId: documento.id, /* Propiedad string: ID único del documento en Firestore, necesario para updateDoc */
          ...documento.data() /* Operador spread: copia todos los campos guardados del documento (folio, nombre, habitaciones, etc.) */
      }));
    actualizarIndicadoresInicio(); /* Refresca el contador y la barra de habitaciones disponibles en index.html */
      actualizarCatalogoServicios(); /* Refresca etiquetas y botones de disponibilidad en servicios.html */
    renderizarCheckboxesHabitaciones(); /* Actualiza las casillas de selección de habitaciones en el formulario */
        calcularCotizacion(); /* Recalcula el total estimado según habitaciones marcadas, noches y cupón */
    if (sessionStorage.getItem("flamingo_admin_sesion") === "true") { /* Lee sessionStorage (string | null): comprueba si hay sesión de administrador activa en la pestaña */
        renderizarDashboardAdmin(); /* Actualiza la tabla/panel del administrador con los datos más recientes */
    }
  }, (error) => { /* Callback de error de onSnapshot: recibe un FirestoreError si falla la lectura o los permisos */
      console.error("Error al sincronizar con Cloud Firestore:", error); /* Registra el error en la consola del navegador para diagnóstico */
  });
});
function actualizarIndicadoresInicio() { /* Función sin parámetros: calcula cuántas de las 20 habitaciones están libres hoy y actualiza la vista */
    const textoContador = document.getElementById("contador-libres-inicio"); /* Variable local const (HTMLElement | null): span donde se muestra "X / 20" */
  const barra = document.getElementById("barra-disponibilidad"); /* Variable local const (HTMLProgressElement | null): barra <progress> de disponibilidad */
   if (!textoContador || !barra) return; /* Sale si la página actual no contiene estos elementos (por ejemplo, contacto.html) */
  const totalHabs = HABITACIONES_CATALOGO.length; /* Variable local const (number): cantidad total de habitaciones en el catálogo (20) */
      let libres = 0; /* Variable local let (number): acumulador de habitaciones disponibles en el día actual */
  HABITACIONES_CATALOGO.forEach(hab => { /* Itera sobre cada objeto habitación del catálogo */
      if (!obtenerEstadoHabitacion(hab.id).ocupada) libres++; /* Incrementa libres si obtenerEstadoHabitacion devuelve ocupada: false */
  });
    textoContador.textContent = `${libres} / ${totalHabs}`; /* Actualiza el texto visible con el conteo de cuartos libres */
  barra.max = totalHabs; /* Establece el valor máximo de la barra de progreso en 20 */
      barra.value = libres; /* Establece el valor actual de la barra según las habitaciones libres */
}
function actualizarCatalogoServicios() { /* Función sin parámetros: actualiza el badge y botón de cada tarjeta en servicios.html según disponibilidad */
  const contenedor = document.getElementById("catalogo-habitaciones"); /* Variable local const (HTMLElement | null): contenedor del catálogo completo */
    if (!contenedor) return; /* Sale si no se está en la vista del catálogo */
  HABITACIONES_CATALOGO.forEach(hab => { /* Recorre todas las habitaciones del catálogo */
      const estado = obtenerEstadoHabitacion(hab.id); /* Variable local const (Object): obtiene si está ocupada y hasta qué fecha */
    const badge = document.querySelector(`[data-badge="${hab.id}"]`); /* Variable local const (HTMLElement | null): etiqueta de estado de la habitación */
        const btn = document.querySelector(`[data-btn="${hab.id}"]`); /* Variable local const (HTMLElement | null): botón de reserva de la habitación */
    if (badge && btn) { /* Verifica que existan ambos elementos en el DOM */
        if (estado.ocupada) { /* Si la habitación está ocupada hoy */
          badge.textContent = `Ocupada hasta el ${estado.hasta}`; /* Muestra la fecha en que se desocupa */
            badge.className = "estado-badge ocupada"; /* Aplica clase visual de estado ocupado */
          btn.textContent = `Se desocupa el ${estado.hasta}`; /* Informa la fecha de liberación en el botón */
              btn.classList.add("deshabilitado"); /* Agrega clase para deshabilitar/bloquear visualmente el botón */
        } else { /* Si la habitación está disponible */
          badge.textContent = "Disponible"; /* Muestra "Disponible" en la etiqueta */
            badge.className = "estado-badge libre"; /* Aplica clase visual de estado disponible */
          btn.textContent = `Reservar ${hab.nombre.split(". ")[1]}`; /* Extrae el nombre tras ". " y arma el texto del botón */
              btn.classList.remove("deshabilitado"); /* Quita la clase deshabilitado para permitir reservar */
        }
    }
  });
}
function inicializarFiltrosCatalogo() { /* Función sin parámetros: filtra las tarjetas del catálogo por disponibilidad, rango de precio o categoría */
    const selectFiltro = document.getElementById("filtro-catalogo-habitaciones"); /* Variable local const (HTMLSelectElement | null): menú desplegable de filtros */
   const contenedor = document.getElementById("catalogo-habitaciones"); /* Variable local const (HTMLElement | null): contenedor de tarjetas <article class="card"> */
      if (!selectFiltro || !contenedor) return; /* Sale si no existen el selector o el contenedor en la página */
  selectFiltro.addEventListener("change", () => { /* Evento change: se dispara al elegir otra opción en el filtro */
      const criterio = selectFiltro.value; /* Variable local const (string): valor del filtro seleccionado ("todos", "disponibles", "economicas", "suites") */
 contenedor.querySelectorAll("article.card").forEach(card => { /* Recorre cada tarjeta de habitación dentro del catálogo */
      const habId = card.dataset.habId; /* Variable local const (string | undefined): ID de habitación guardado en data-hab-id */
        const infoHab = HABITACIONES_CATALOGO.find(h => h.id === habId); /* Variable local const (Object | undefined): busca los datos completos de la habitación */
      const ocupada = obtenerEstadoHabitacion(habId).ocupada; /* Variable local const (boolean): consulta si la habitación está ocupada actualmente */
          if (!infoHab) return; /* Si no hay coincidencia en el catálogo, omite la tarjeta */
        let mostrar = true; /* Variable local let (boolean): determina si la tarjeta permanece visible */
          if (criterio === "disponibles" && ocupada) mostrar = false; /* Oculta cuartos ocupados si solo se piden disponibles */
        if (criterio === "economicas" && infoHab.precio >= 2500) mostrar = false; /* Oculta cuartos con tarifa igual o mayor a 2500 MXN */
          if (criterio === "suites" && infoHab.precio < 3000) mostrar = false; /* Oculta cuartos con tarifa menor a 3000 MXN */
        card.style.display = mostrar ? "" : "none"; /* Restaura el display por defecto si se muestra u oculta con "none" */
    });
  });
}
function inicializarModalesHabitaciones() { /* Función sin parámetros: añade botones "Ver amenidades" y un <dialog> para inspeccionar cada habitación */
  const enlacesReserva = document.querySelectorAll('article.card a[href*="contacto.html?hab="]'); /* NodeList de enlaces de reserva en tarjetas */
    if (enlacesReserva.length === 0) return; /* Sale si no hay tarjetas de habitación con enlace de reserva */
  const modal = document.createElement("dialog"); /* Variable local const (HTMLDialogElement): crea un modal nativo HTML5 */
      modal.id = "modal-detalle-habitacion"; /* Propiedad string: asigna ID al elemento <dialog> */
  modal.style.cssText = `
        border: none;border-radius: 16px;
        padding: 0;max-width: 500px; width: 92%;
        box-shadow: 0 20px 45px rgba(15, 23, 42, 0.3);  background: #ffffff; color: #1e293b;
    `; /* Propiedad string: define estilos de tarjeta, bordes redondeados y sombra del modal */
  document.body.appendChild(modal); /* Inserta el <dialog> en el DOM para poder abrirlo con .showModal() */
    enlacesReserva.forEach(enlace => { /* Recorre cada enlace de reserva en las tarjetas */
      const url = new URL(enlace.href, window.location.origin); /* Variable local const (URL): parsea el href para leer parámetros de consulta */
    const habId = url.searchParams.get("hab"); /* Variable local const (string | null): extrae el parámetro "hab" de la URL */
        const infoHab = HABITACIONES_CATALOGO.find(h => h.id === habId); /* Variable local const (Object | undefined): obtiene la información de la habitación */
    if (!infoHab || enlace.parentElement.querySelector(".btn-ver-detalles-hab")) return; /* Evita duplicar el botón si ya fue insertado */
      const btnDetalles = document.createElement("button"); /* Variable local const (HTMLButtonElement): botón para abrir el modal de amenidades */
    btnDetalles.type = "button"; /* Evita que el botón actúe como submit si estuviera dentro de un form */
        btnDetalles.className = "btn-secondary btn-ver-detalles-hab"; /* Aplica estilo secundario y clase identificadora */
    btnDetalles.textContent = "Ver amenidades"; /* Texto visible del botón */
      btnDetalles.style.cssText = "margin-top: 0.5rem; font-size: 0.9rem;"; /* Estilo en línea de margen superior y tamaño */
    btnDetalles.addEventListener("click", () => { /* Evento click: llena y abre el modal con los detalles de infoHab */
        const estado = obtenerEstadoHabitacion(infoHab.id); /* Variable local const (Object): revisa disponibilidad actual de la habitación */
      const listaAmenidades = infoHab.amenidades.map(item => `<li style="margin-bottom: 0.35rem;">✓ ${item}</li>`).join(""); /* Variable local const (string): genera los <li> de amenidades */
        modal.innerHTML = `
                <article style="padding: 1.5rem;">
                    <header style="display: flex; justify-content: space-between; align-items: start; gap: 1rem; border-bottom: 1px solid #fde68a; padding-bottom: 0.75rem;">
                        <div>
                            <h3 style="margin: 0; color: #c2410c;">${infoHab.nombre}</h3>
                            <small style="color: #57534e;">${infoHab.capacidad} • <strong>$${infoHab.precio.toLocaleString("es-MX")} MXN / noche</strong></small>
                        </div>
                        <button type="button" id="cerrar-modal-hab" aria-label="Cerrar detalles" style="background: none; border: none; font-size: 1.3rem; cursor: pointer; color: #57534e;">✕</button>
                    </header>
                    <div style="margin: 1rem 0;">
                     <p style="font-weight: 600; margin-bottom: 0.5rem;">Amenidades incluidas:</p>
                      <ul style="list-style: none; padding: 0; margin: 0; color: #292524;">
                            ${listaAmenidades}
                        </ul>
                    </div>
                    <footer style="display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.25rem;">
                      <button type="button" id="cerrar-modal-hab-btn" class="btn-secondary">Cerrar</button>
                      ${estado.ocupada
                            ? `<span style="padding: 0.6rem 1rem; background: #fee2e2; color: #991b1b; border-radius: 8px; font-weight: 600; font-size: 0.9rem;">Ocupada hasta ${estado.hasta}</span>`
                        : `<a href="contacto.html?hab=${infoHab.id}#formulario" class="btn-primary">Reservar ahora</a>`
                        }
                    </footer>
                </article>
            `; /* Inyecta el contenido dinámico del modal según la habitación seleccionada */
      modal.showModal(); /* Abre el <dialog> como ventana modal encima de la página */
          modal.querySelector("#cerrar-modal-hab").addEventListener("click", () => modal.close()); /* Cierra el modal al pulsar la "✕" superior */
      modal.querySelector("#cerrar-modal-hab-btn").addEventListener("click", () => modal.close()); /* Cierra el modal al pulsar el botón "Cerrar" */
    });
      enlace.insertAdjacentElement("afterend", btnDetalles); /* Inserta el botón "Ver amenidades" justo después del enlace de reserva */
    });
}
function marcarEstadoCampo(inputId, errId, esValido, mensajeError = "") { /* Función (string inputId, string errId, boolean esValido, string mensajeError): aplica retroalimentación visual a un campo */
    const campo = document.getElementById(inputId); /* Variable local const (HTMLElement | null): input, select o textarea a validar */
  const label = document.querySelector(`label[for="${inputId}"]`); /* Variable local const (HTMLLabelElement | null): etiqueta asociada al campo */
      const errEl = errId ? document.getElementById(errId) : null; /* Variable local const (HTMLElement | null): elemento donde se muestra el mensaje de error */
  if (campo) { /* Si el campo existe en el DOM */
      campo.classList.remove("campo-error", "campo-valido"); /* Elimina estados anteriores para evitar conflictos de clase */
    campo.classList.add(esValido ? "campo-valido" : "campo-error"); /* Añade borde verde si es válido o rojo si tiene error */
  }
    if (label) { /* Si existe la etiqueta <label> */
      label.classList.remove("label-error", "label-valido"); /* Limpia colores previos de la etiqueta */
        label.classList.add(esValido ? "label-valido" : "label-error"); /* Colorea la etiqueta en verde o rojo según validez */
    }
  if (errEl) errEl.textContent = esValido ? "" : mensajeError; /* Borra el error si es válido o muestra mensajeError si falló */
}
 function marcarEstadoHabitaciones(esValido, mensajeError = "") { /* Función (boolean esValido, string mensajeError): marca visualmente el grupo de casillas de habitaciones */
  const grid = document.getElementById("lista-checkbox-habitaciones"); /* Variable local const (HTMLElement | null): contenedor de checkboxes */
    const errEl = document.getElementById("err-habitaciones"); /* Variable local const (HTMLElement | null): mensaje de error de habitaciones */
  if (grid) { /* Si existe el contenedor de habitaciones */
      grid.classList.remove("campo-error", "campo-valido"); /* Quita clases de borde previas */
    grid.classList.add(esValido ? "campo-valido" : "campo-error"); /* Aplica borde verde o rojo al contenedor */
      grid.querySelectorAll("label.checkbox-item").forEach(lbl => { /* Recorre cada fila de habitación */
        lbl.classList.remove("label-error", "label-valido"); /* Limpia clases de estado de la fila */
          const cb = lbl.querySelector('input[type="checkbox"]'); /* Variable local const (HTMLInputElement | null): checkbox de la fila */
        if (cb && cb.checked) lbl.classList.add("label-valido"); /* Marca en verde las habitaciones seleccionadas */
          else if (!esValido) lbl.classList.add("label-error"); /* Resalta en rojo si la validación general falló */
      });
  }
    if (errEl) errEl.textContent = esValido ? "" : mensajeError; /* Muestra o limpia el texto de error debajo de las habitaciones */
}
function limpiarEstadosVisualesFormulario() { /* Función sin parámetros: restablece el formulario a su estado visual neutro */
    const form = document.getElementById("form-reservacion"); /* Variable local const (HTMLFormElement | null): formulario de reservación */
  if (!form) return; /* Sale si no existe el formulario */
    form.querySelectorAll(".error-msg").forEach(el => el.textContent = ""); /* Limpia todos los mensajes de error */
  form.querySelectorAll("label").forEach(lbl => lbl.classList.remove("label-error", "label-valido")); /* Quita colores de validación de etiquetas */
      form.querySelectorAll("input, textarea, .checkbox-grid").forEach(el => el.classList.remove("campo-error", "campo-valido")); /* Quita bordes de validación de campos */
}
  function renderizarCheckboxesHabitaciones() { /* Función sin parámetros: genera las 20 casillas de habitación respetando disponibilidad y edición */
  const listaCheckboxes = document.getElementById("lista-checkbox-habitaciones"); /* Variable local const (HTMLElement | null): contenedor de casillas */
    if (!listaCheckboxes) return; /* Sale si no se está en contacto.html */
  const params = new URLSearchParams(window.location.search); /* Variable local const (URLSearchParams): lee parámetros de la URL actual */
      const habPreseleccionada = params.get("hab"); /* Variable local const (string | null): ID de habitación enviado desde ?hab=... */
  const marcadasPrevias = new Set( /* Variable local const (Set<string>): conserva las habitaciones marcadas antes de re-renderizar */
      Array.from(listaCheckboxes.querySelectorAll('input[name="habitaciones"]:checked')).map(cb => cb.value) /* Convierte NodeList a Array y extrae sus values */
  );
    listaCheckboxes.innerHTML = ""; /* Vacía el contenedor antes de volver a dibujar las 20 opciones */
  HABITACIONES_CATALOGO.forEach(hab => { /* Crea una casilla para cada habitación del catálogo */
      const estado = obtenerEstadoHabitacion(hab.id); /* Variable local const (Object): verifica si está ocupada hoy */
    const esDeReservaEditada = reservaEnEdicion && Array.isArray(reservaEnEdicion.habitaciones) && reservaEnEdicion.habitaciones.includes(hab.id); /* Variable local const (boolean): true si el cuarto ya pertenece a la reserva en edición */
      const bloqueada = estado.ocupada && !esDeReservaEditada; /* Variable local const (boolean): bloquea el cuarto solo si lo ocupa otra reserva vigente */
    const label = document.createElement("label"); /* Variable local const (HTMLLabelElement): contenedor clickeable de la opción */
        label.className = bloqueada ? "checkbox-item ocupada-item" : "checkbox-item"; /* Aplica estilo de ocupada o disponible */
    const checkbox = document.createElement("input"); /* Variable local const (HTMLInputElement): casilla de verificación */
      checkbox.type = "checkbox"; /* Define el input como checkbox */
        checkbox.name = "habitaciones"; /* Agrupa todas las casillas bajo el nombre "habitaciones" */
    checkbox.value = hab.id; /* Guarda el ID de la habitación como valor */
      checkbox.dataset.precio = hab.precio; /* Guarda la tarifa por noche en data-precio para calcular cotización */

    if (bloqueada) checkbox.disabled = true; /* Deshabilita la casilla si está ocupada por otro huésped */
      else if (marcadasPrevias.has(hab.id) || (!listaCheckboxes.dataset.cargado && habPreseleccionada === hab.id)) checkbox.checked = true; /* Mantiene marcada o preselecciona si viene por URL en la primera carga */

    checkbox.addEventListener("change", () => { /* Evento change al marcar o desmarcar una habitación */
        calcularCotizacion(); /* Recalcula el total de la reservación */
      const seleccionadas = document.querySelectorAll('input[name="habitaciones"]:checked'); /* NodeList de casillas marcadas */
        if (seleccionadas.length > 0) marcarEstadoHabitaciones(true); /* Marca como válido si hay al menos una habitación elegida */
      else marcarEstadoHabitaciones(false, "Selecciona al menos una habitación disponible."); /* Marca error si no queda ninguna seleccionada */
    });
      const texto = document.createElement("span"); /* Variable local const (HTMLSpanElement): texto descriptivo de la habitación */
    texto.innerHTML = bloqueada /* Muestra hasta qué fecha está ocupada o su precio por noche */
        ? `<strong>${hab.nombre}</strong> — <em>Ocupada hasta ${estado.hasta}</em>`
          : `<strong>${hab.nombre}</strong> ($${hab.precio.toLocaleString("es-MX")} MXN/noche)`;
    label.appendChild(checkbox); /* Inserta el checkbox dentro del label */
        label.appendChild(texto); /* Inserta el texto descriptivo junto al checkbox */
    listaCheckboxes.appendChild(label); /* Añade la fila completa al contenedor */
  });
    listaCheckboxes.dataset.cargado = "true"; /* Marca en data-cargado que la primera renderización ya ocurrió */
}
function cargarReservaEnFormulario(reserva) { /* Función (Object reserva): rellena el formulario con los datos de una reserva existente para editar o reenviar */
  const form = document.getElementById("form-reservacion"); /* Variable local const (HTMLFormElement | null): formulario principal */
    if (!form || !reserva) return; /* Sale si faltan el formulario o el objeto reserva */
  reservaEnEdicion = reserva.estado === "Activa" ? reserva : null; /* Reasigna variable global: solo edita en sitio si la reserva está "Activa" */
    limpiarEstadosVisualesFormulario(); /* Limpia marcas visuales de validaciones anteriores */

  document.getElementById("nombre").value = reserva.nombre || ""; /* Asigna string: nombre completo del huésped */
    document.getElementById("correo").value = reserva.correo || ""; /* Asigna string: correo electrónico del huésped */
  document.getElementById("telefono").value = reserva.telefono || ""; /* Asigna string: teléfono de contacto */
    document.getElementById("usuario_huesped").value = reserva.usuario || ""; /* Asigna string: nombre de usuario para consultar */
  document.getElementById("password_huesped").value = reserva.password || ""; /* Asigna string: contraseña de acceso del huésped */
    document.getElementById("fecha_entrada").value = reserva.fechaEntrada || ""; /* Asigna string YYYY-MM-DD: fecha de llegada */
  document.getElementById("fecha_limite").value = reserva.fechaLimite || ""; /* Asigna string YYYY-MM-DD: fecha límite de salida */
    document.getElementById("adultos").value = reserva.adultos ?? 1; /* Asigna number (con fallback nullish ?? 1): cantidad de adultos */
  document.getElementById("infantes").value = reserva.infantes ?? 0; /* Asigna number (con fallback nullish ?? 0): cantidad de infantes */
    document.getElementById("comentarios").value = reserva.comentarios || ""; /* Asigna string: comentarios o peticiones especiales */

  const inputCupon = document.getElementById("codigo_cupon"); /* Variable local const (HTMLInputElement | null): input del cupón */
    const msgCupon = document.getElementById("msg-cupon"); /* Variable local const (HTMLElement | null): mensaje de estado del cupón */
  if (reserva.cupon && CUPONES_VALIDOS[reserva.cupon]) { /* Si la reserva tenía un cupón válido registrado */
      descuentoAplicado = CUPONES_VALIDOS[reserva.cupon]; /* Actualiza variable global number con el descuento del cupón */
    codigoCuponActivo = reserva.cupon; /* Actualiza variable global string con el código del cupón */
      if (inputCupon) inputCupon.value = reserva.cupon; /* Muestra el código en el campo de cupón */
    if (msgCupon) { msgCupon.style.color = "#15803d"; msgCupon.textContent = `✓ Cupón ${reserva.cupon} aplicado (${descuentoAplicado * 100}% de descuento).`; } /* Confirma visualmente el descuento */
  } else { /* Si la reserva no tenía cupón válido */
      descuentoAplicado = 0; /* Restablece descuento a 0 */
    codigoCuponActivo = ""; /* Limpia el código activo */
      if (inputCupon) inputCupon.value = ""; /* Vacía el input de cupón */
    if (msgCupon) msgCupon.textContent = ""; /* Limpia el mensaje del cupón */
  }

  renderizarCheckboxesHabitaciones(); /* Redibuja las casillas habilitando las habitaciones propias de reservaEnEdicion */
    document.querySelectorAll('input[name="habitaciones"]').forEach(cb => { /* Recorre todas las casillas de habitación */
      cb.checked = Array.isArray(reserva.habitaciones) && reserva.habitaciones.includes(cb.value); /* Marca las habitaciones incluidas en la reserva */
    });

  calcularCotizacion(); /* Actualiza el resumen de noches y total estimado */

    const btnSubmit = form.querySelector('button[type="submit"]'); /* Variable local const (HTMLButtonElement | null): botón de envío del formulario */
  if (btnSubmit) { /* Si existe el botón submit */
      if (!btnSubmit.dataset.textoOriginal) btnSubmit.dataset.textoOriginal = btnSubmit.textContent; /* Guarda el texto inicial del botón una sola vez */
    btnSubmit.textContent = reservaEnEdicion ? "Guardar Cambios de Reservación" : btnSubmit.dataset.textoOriginal; /* Cambia el texto si está en modo edición */
  }

  mostrarAlertaFormulario( /* Muestra un aviso al usuario indicando cómo proceder con los datos cargados */
      reservaEnEdicion
        ? `Datos de tu reservación ${reserva.folio} cargados en el formulario. Modifica lo que necesites y presiona "Guardar Cambios de Reservación".`
          : `Datos de la reservación ${reserva.folio} cargados. Como estaba cancelada, al enviarla se generará una nueva reservación.`,
    "exito"
  );
}

function inicializarFormularioReserva() { /* Función sin parámetros: inicializa fechas mínimas, validaciones, cálculo de cotización, cupones y envío a Firestore */
  const form = document.getElementById("form-reservacion"); /* Variable local const (HTMLFormElement | null): formulario de reservación */
    const listaCheckboxes = document.getElementById("lista-checkbox-habitaciones"); /* Variable local const (HTMLElement | null): lista de habitaciones */
  if (!form || !listaCheckboxes) return; /* Sale si no se está en la página del formulario */

  renderizarCheckboxesHabitaciones(); /* Dibuja las casillas de las 20 habitaciones */

    const hoy = new Date().toISOString().split("T")[0]; /* Variable local const (string YYYY-MM-DD): fecha actual como mínimo permitido */
  const inputEntrada = document.getElementById("fecha_entrada"); /* Variable local const (HTMLInputElement | null): campo de fecha de llegada */
      const inputLimite = document.getElementById("fecha_limite"); /* Variable local const (HTMLInputElement | null): campo de fecha límite/salida */
  inputEntrada.min = hoy; /* Impide seleccionar fechas de llegada anteriores a hoy */
    inputLimite.min = hoy; /* Impide seleccionar fechas de salida anteriores a hoy */
  const btnCupon = document.getElementById("btn-aplicar-cupon"); /* boton aplicar cupon */
    const inputCupon = document.getElementById("codigo_cupon"); /* input codigo cupon */
  const msgCupon = document.getElementById("msg-cupon"); /* mensaje estado cupon */

    if (btnCupon && inputCupon && msgCupon) { /* activa cupones descuento */
      btnCupon.addEventListener("click", () => { /* aplica descuento del cupon */
        const code = inputCupon.value.trim().toUpperCase(); /* pasa texto a mayusculas */
          if (CUPONES_VALIDOS[code]) { /* valida si existe codigo */
            descuentoAplicado = CUPONES_VALIDOS[code]; /* aplica porcentaje */
              codigoCuponActivo = code; /* guarda nombre cupon */
            msgCupon.style.color = "#15803d"; /* texto verde */
              msgCupon.textContent = `✓ Cupón ${code} aplicado (${descuentoAplicado * 100}% de descuento).`; /* muestra descuento */
          } else { /* maneja cupon no valido */
            descuentoAplicado = 0; /* quita descuento */
              codigoCuponActivo = ""; /* borra codigo */
            msgCupon.style.color = "#dc2626"; /* texto rojo */
              msgCupon.textContent = "Cupón no válido. Prueba con NAVIDAD25 o FLAMINGO50."; /* avisa error */
          }
        calcularCotizacion(); /* actualiza total */
      });
    }

  const validarCampos = () => { /* valida todos los datos del cliente */
      const nombre = document.getElementById("nombre").value.trim(); /* lee nombre */
    const correo = document.getElementById("correo").value.trim(); /* lee correo */
        const telefono = document.getElementById("telefono").value.trim(); /* lee telefono */
    const usuario = document.getElementById("usuario_huesped").value.trim(); /* lee usuario */
      const password = document.getElementById("password_huesped").value.trim(); /* lee contraseña */
    const fechaEntrada = inputEntrada.value; /* lee fecha llegada */
        const fechaLimite = inputLimite.value; /* lee fecha salida */
    const adultos = parseInt(document.getElementById("adultos").value, 10) || 0; /* lee adultos */
      const infantesVal = document.getElementById("infantes").value; /* lee texto infantes */
    const infantes = parseInt(infantesVal, 10); /* convierte infantes a numero */
        const comentarios = document.getElementById("comentarios").value.trim(); /* lee comentarios */
    const seleccionadas = Array.from(document.querySelectorAll('input[name="habitaciones"]:checked')).map(cb => cb.value); /* lee cuartos elegidos */

      let valido = true; /* bandera validacion */

    if (nombre.length < 3) { marcarEstadoCampo("nombre", "err-nombre", false, "Ingresa tu nombre completo elemplo Axel Bueno Vallejo."); valido = false; } /* valida nombre */
      else marcarEstadoCampo("nombre", "err-nombre", true); /* marca nombre valido */

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { marcarEstadoCampo("correo", "err-correo", false, "Ingresa un correo electrónico válido con el formato axel@gmail.com."); valido = false; } /* valida correo */
      else marcarEstadoCampo("correo", "err-correo", true); /* marca correo valido */

    if (!/^[0-9]{10}$/.test(telefono)) { marcarEstadoCampo("telefono", "err-telefono", false, "El teléfono debe tener exactamente 10 dígitos numéricos ejemplo 4778900989."); valido = false; } /* valida telefono */
      else marcarEstadoCampo("telefono", "err-telefono", true); /* marca telefono valido */

      if (usuario.length < 4) { marcarEstadoCampo("usuario_huesped", "err-usuario", false, "El usuario debe tener al menos 4 caracteres. EJEMPLO AXEL2026.LL"); valido = false; } /* valida usuario */
      else marcarEstadoCampo("usuario_huesped", "err-usuario", true); /* marca usuario valido */
      if (password.length < 4) { marcarEstadoCampo("password_huesped", "err-password", false, "La contraseña debe tener al menos 4 caracteres."); valido = false; } /* valida contraseña */
      else marcarEstadoCampo("password_huesped", "err-password", true); /* marca contraseña valida */
       if (seleccionadas.length === 0) { marcarEstadoHabitaciones(false, "Selecciona al menos una habitación disponible."); valido = false; } /* valida cuartos */
      else marcarEstadoHabitaciones(true); /* marca cuartos validos */
    if (!fechaEntrada) { marcarEstadoCampo("fecha_entrada", "err-entrada", false, "Selecciona la fecha de llegada."); valido = false; } /* valida llegada */
      else marcarEstadoCampo("fecha_entrada", "err-entrada", true); /* marca llegada valida */
    if (!fechaLimite || fechaLimite <= fechaEntrada) { marcarEstadoCampo("fecha_limite", "err-limite", false, "La fecha límite de salida debe ser posterior a la fecha de llegada."); valido = false; } /* valida salida */
      else marcarEstadoCampo("fecha_limite", "err-limite", true); /* marca salida valida */
    if (adultos < 1) { marcarEstadoCampo("adultos", "err-adultos", false, "Debe haber al menos 1 adulto en la reservación."); valido = false; } /* valida adultos */
      else marcarEstadoCampo("adultos", "err-adultos", true); /* marca adultos valido */
      if (infantesVal === "" || isNaN(infantes) || infantes < 0) { marcarEstadoCampo("infantes", null, false); valido = false; } /* valida infantes */
      else marcarEstadoCampo("infantes", null, true); /* marca infantes valido */
    if (comentarios.length < 10) { marcarEstadoCampo("comentarios", "err-comentarios", false, "Escribe un comentario o petición de al menos 10 caracteres."); valido = false; } /* valida comentarios */
      else marcarEstadoCampo("comentarios", "err-comentarios", true); /* marca comentarios valido */

    return { /* retorna resultado validacion */
        valido, /* booleano valido */
      datos: { /* datos limpios formulario */
          nombre, correo, telefono, usuario, password, /* datos personales */
        habitaciones: seleccionadas, fechaEntrada, fechaLimite, /* cuartos y fechas */
          adultos, infantes: isNaN(infantes) ? 0 : infantes, comentarios /* personas y notas */
      }
    };
  };

  ["nombre", "correo", "telefono", "usuario_huesped", "password_huesped", "adultos", "infantes", "comentarios"].forEach(id => { /* activa validacion en vivo */
      const el = document.getElementById(id); /* busca cada input */
    if (el) { /* si existe input */
        el.addEventListener("input", () => { /* escucha cambios */
          if (el.classList.contains("campo-error") || el.classList.contains("campo-valido")) validarCampos(); /* revalida al escribir */
        });
    }
  });
    inputEntrada.addEventListener("change", () => { /* actualiza al cambiar entrada */
      inputLimite.min = inputEntrada.value || hoy; /* ajusta minimo salida */
    calcularCotizacion(); /* recalcula total */
      if (inputEntrada.classList.contains("campo-error") || inputEntrada.classList.contains("campo-valido")) validarCampos(); /* revalida fechas */
    });
  inputLimite.addEventListener("change", () => { /* actualiza al cambiar salida */
      calcularCotizacion(); /* recalcula noches */
    if (inputLimite.classList.contains("campo-error") || inputLimite.classList.contains("campo-valido")) validarCampos(); /* revalida fechas */
  });
    calcularCotizacion(); /* muestra total inicial */
  form.addEventListener("submit", async (e) => { /* guarda o actualiza la reservacion en firestore */
      e.preventDefault(); /* evita recarga pagina */
    const { valido, datos } = validarCampos(); /* valida campos */
      if (!valido) { /* frena envio si hay errores */
        mostrarAlertaFormulario("Por favor corrige los campos marcados en rojo antes de continuar.", "error"); /* muestra alerta roja */
          return; /* detiene proceso */
      }
    const ocupadaReciente = datos.habitaciones.find(id => { /* evita reservar cuarto ganado por otro */
        const est = obtenerEstadoHabitacion(id); /* consulta estado actual */
      return est.ocupada && (!reservaEnEdicion || est.folio !== reservaEnEdicion.folio); /* ignora si es su misma reserva */
    });
      if (ocupadaReciente) { /* verifica conflicto tiempo real */
        marcarEstadoHabitaciones(false, "Una de las habitaciones elegidas acaba de ser reservada. Elige otra disponible."); /* marca error cuartos */
          mostrarAlertaFormulario("Una de las habitaciones elegidas acaba de ser reservada. Por favor selecciona otra.", "error"); /* avisa conflicto */
        return; /* detiene guardado */
      }
    const totalConfirmar = calcularCotizacion(); /* obtiene monto para confirmar */
      const mensajeConfirm = reservaEnEdicion /* elige texto confirmacion */
        ? `¿Estás seguro de guardar los cambios en la reservación ${reservaEnEdicion.folio} a nombre de ${datos.nombre} del ${datos.fechaEntrada} al ${datos.fechaLimite} por $${totalConfirmar.toLocaleString("es-MX")} MXN?`
          : `RECUERDA QUE EL PAGO ES EN EFECTIVO EL FOLIO ES UN COMPROBANTE¿Estás seguro de realizar esta reservación a nombre de ${datos.nombre} del ${datos.fechaEntrada} al ${datos.fechaLimite} por $${totalConfirmar.toLocaleString("es-MX")} MXN?`;
    if (!confirm(mensajeConfirm)) return; /* pide confirmacion antes de enviar */
    const btnSubmit = form.querySelector('button[type="submit"]'); /* boton enviar */
      if (!btnSubmit.dataset.textoOriginal) btnSubmit.dataset.textoOriginal = btnSubmit.textContent; /* guarda texto original */
    btnSubmit.disabled = true; /* bloquea doble clic */
        btnSubmit.textContent = reservaEnEdicion ? "Guardando cambios..." : "Registrando reservación..."; /* muestra mensaje carga */
    try { /* intenta subir a firestore */
        const total = calcularCotizacion(); /* saca monto final */
      const editando = Boolean(reservaEnEdicion && reservaEnEdicion.docId); /* verifica si es modificacion */
        const folio = editando ? reservaEnEdicion.folio : "FP-" + Math.floor(1000 + Math.random() * 9000); /* conserva o crea folio */
        const reservaFinal = { /* objeto reservacion nube */
          folio, /* codigo folio */
            ...datos, /* datos cliente */
          cupon: codigoCuponActivo || "Ninguno", /* cupon usado */
            total, /* precio pagado */
          estado: "Activa", /* estatus reserva */
            creadoEn: editando ? reservaEnEdicion.creadoEn : new Date().toISOString() /* fecha registro */
        };
      if (editando) { /* actualiza documento existente */
          await updateDoc(doc(db, "reservaciones", reservaEnEdicion.docId), reservaFinal); /* guarda cambios en nube */
      } else { /* crea documento nuevo */
          await addDoc(reservacionesRef, reservaFinal); /* sube los datos a la nube */
      }
      mostrarComprobanteTicket(reservaFinal); /* muestra ticket imprimible */
      reservaEnEdicion = null; /* sale de modo edicion */
        form.reset(); /* limpia campos */
      descuentoAplicado = 0; /* reinicia descuento */
        codigoCuponActivo = ""; /* borra cupon */
      if (msgCupon) msgCupon.textContent = ""; /* limpia texto cupon */
        limpiarEstadosVisualesFormulario(); /* quita bordes colores */
      renderizarCheckboxesHabitaciones(); /* reinicia casillas */
        calcularCotizacion(); /* reinicia cotizador */

      mostrarAlertaFormulario( /* muestra aviso exito */
          editando
            ? `¡Reservación ${folio} actualizada correctamente a nombre de ${datos.nombre}!`
              : `RECUERDA QUE EL PAGO ES EN FISICO ESTO ES UNA FORMA DE RESERVA DEL HOTEL PAGOS EN EFECTIVO!!!!!¡Reservación registrada a nombre de ${datos.nombre}! Folio: ${folio}. Guarda tu usuario (${datos.usuario}) para consultar o cancelar.`,
        "exito"
      );
    } catch (error) { /* captura fallo conexion */
        console.error("Error al guardar en Firebase:", error); /* muestra error consola */
      mostrarAlertaFormulario("Error al conectar con la base de datos Firebase. Verifica tu conexión.", "error"); /* avisa error red */
    } finally { /* se ejecuta al final */
        btnSubmit.disabled = false; /* reactiva boton */
      btnSubmit.textContent = btnSubmit.dataset.textoOriginal; /* restaura texto */
    }
  });
}
 function mostrarComprobanteTicket(reserva) { /* genera recibo con opcion a pdf */
    const contenedorTicket = document.getElementById("ticket-confirmacion"); /* caja ticket */
  if (!contenedorTicket) return; /* sale si no existe */
    const nombresHabs = reserva.habitaciones.map(id => { /* traduce ids cuartos */
      const h = HABITACIONES_CATALOGO.find(item => item.id === id); /* busca cuarto */
        return h ? h.nombre : id; /* devuelve nombre */
    }).join(", "); /* une con comas */
  contenedorTicket.hidden = false; /* muestra comprobante */
      contenedorTicket.innerHTML = `
        <article id="area-impresion-ticket" style="margin-bottom: 1.5rem; padding: 1.5rem; background: #fffbeb; border: 2px dashed #ea580c; border-radius: 12px;">
            <header style="display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid #fde68a; padding-bottom: 1rem; margin-bottom: 1rem;">
                <img src="${LOGO_HOTEL_URL}" alt="The Flamingo Palace" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid #ea580c;">
                <div>
                <h3 style="margin: 0; color: #c2410c;">Comprobante Oficial de Reservación</h3>
                  <small style="color: #57534e;">The Flamingo Palace • Bucerías, Nayarit</small>
                </div>
             </header>
             <p><strong>Folio:</strong> ${reserva.folio}</p>
             <p><strong>Huésped:</strong> ${reserva.nombre} (Usuario: ${reserva.usuario})</p>
             <p><strong>Habitaciones:</strong> ${nombresHabs}</p>
             <p><strong>Estancia:</strong> ${reserva.fechaEntrada} al ${reserva.fechaLimite} (${reserva.adultos} adultos, ${reserva.infantes} infantes)</p>
            <p><strong>Cupón aplicado:</strong> ${reserva.cupon}</p>
            <p style="font-size: 1.15rem; margin-top: 0.5rem;"><strong>Total Pagado: $${reserva.total.toLocaleString("es-MX")} MXN</strong></p>
            <button type="button" onclick="window.print()" class="btn-primary" style="margin-top: 1rem;">Imprimir / Guardar PDF</button>
        </article>
    `;
}
function calcularCotizacion() { /* calcula total segun cuartos, noches y cupon */
  const resumen = document.getElementById("resumen-cotizacion"); /* caja resumen total */
    if (!resumen) return 0; /* devuelve cero si no existe */
  const entrada = document.getElementById("fecha_entrada")?.value; /* lee fecha entrada */
      const limite = document.getElementById("fecha_limite")?.value; /* lee fecha salida */
  const seleccionadas = Array.from(document.querySelectorAll('input[name="habitaciones"]:checked')); /* lee cuartos marcados */
    let noches = 1; /* minimo 1 noche */
  if (entrada && limite && limite > entrada) { /* calcula noches estancia */
      const diff = new Date(limite) - new Date(entrada); /* resta fechas */
    noches = Math.ceil(diff / (1000 * 60 * 60 * 24)); /* convierte milisegundos a dias */
  }
    const subtotal = seleccionadas.reduce((acc, cb) => acc + Number(cb.dataset.precio), 0) * noches; /* suma tarifas por noches */
  const ahorro = Math.round(subtotal * descuentoAplicado); /* calcula descuento */
      const total = subtotal - ahorro; /* resta descuento */
  resumen.innerHTML = descuentoAplicado > 0 /* escribe resumen en pantalla */
      ? `Total (${seleccionadas.length} hab. × ${noches} noche${noches > 1 ? "s" : ""}) con cupón <strong>${codigoCuponActivo}</strong>: <strong>$${total.toLocaleString("es-MX")} MXN</strong>`
        : `Total estimado (${seleccionadas.length} hab. × ${noches} noche${noches > 1 ? "s" : ""}): <strong>$${total.toLocaleString("es-MX")} MXN</strong>`;
  return total; /* devuelve monto total */
}
function mostrarAlertaFormulario(mensaje, tipo) { /* muestra aviso verde o rojo */
    const alerta = document.getElementById("alerta-formulario"); /* busca caja alerta */
  if (!alerta) return; /* sale si no existe */
      alerta.textContent = mensaje; /* asigna texto mensaje */
  alerta.className = `alerta-box ${tipo}`; /* aplica clase color */
    alerta.hidden = false; /* muestra alerta */
  alerta.scrollIntoView({ behavior: "smooth", block: "nearest" }); /* desplaza pantalla al aviso */
}
window.editarMiReservacion = function(folio) { /* boton manual para cargar reserva en formulario */
  const reserva = obtenerReservaciones().find(r => r.folio === folio); /* busca reserva por folio */
    if (reserva) cargarReservaEnFormulario(reserva); /* llena todos los campos */
};
function inicializarConsultaHuesped() { /* busca reserva y llena formulario automaticamente */
  const formConsulta = document.getElementById("form-consulta-huesped"); /* formulario consulta */
    const contenedorResultado = document.getElementById("resultado-reserva-huesped"); /* caja resultados */
  if (!formConsulta || !contenedorResultado) return; /* sale si no existen */
    formConsulta.addEventListener("submit", (e) => { /* escucha envio consulta */
      e.preventDefault(); /* evita recarga pagina */
    const user = document.getElementById("login_usuario").value.trim(); /* lee usuario escrito */
        const pass = document.getElementById("login_password").value.trim(); /* lee clave escrita */
    const misReservas = obtenerReservaciones().filter(r => r.usuario === user && r.password === pass); /* filtra reservas del usuario */
      contenedorResultado.hidden = false; /* muestra caja de resultados */
    if (misReservas.length === 0) { /* valida si no hubo coincidencias */
        contenedorResultado.innerHTML = `<p style="color:#dc2626; font-weight:600;">Usuario o contraseña incorrectos, o no tienes reservaciones registradas.</p>`; /* avisa error acceso */
      return; /* termina busqueda */
    }
    const reservaParaLlenar = misReservas.find(r => r.estado === "Activa") || misReservas[0]; /* elige reserva activa */
      cargarReservaEnFormulario(reservaParaLlenar); /* llena automaticamente todos los campos de contacto */
      contenedorResultado.innerHTML = misReservas.map(res => { /* dibuja tarjetas de reservas */
        const nombresHabs = res.habitaciones.map(id => { /* traduce ids de cuartos */
          const h = HABITACIONES_CATALOGO.find(item => item.id === id); /* busca cuarto en catalogo */
            return h ? h.nombre : id; /* devuelve nombre legible */
        }).join(", "); /* une nombres con comas */
          return `
                <article style="border-bottom: 1px solid var(--color-border); padding-bottom: 0.85rem; margin-bottom: 0.85rem;">
                    <p><strong>Folio:</strong> ${res.folio} (${res.estado})</p>
                   <p><strong>Huésped:</strong> ${res.nombre}</p>
                 <p><strong>Personas:</strong> ${res.adultos ?? 1} Adulto(s), ${res.infantes ?? 0} Infante(s)</p>
                 <p><strong>Habitaciones:</strong> ${nombresHabs}</p>
                   <p><strong>Entrada:</strong> ${res.fechaEntrada} | <strong>Fecha Límite:</strong> ${res.fechaLimite}</p>
                       <p><strong>Total:</strong> $${Number(res.total).toLocaleString("es-MX")} MXN</p>
                    ${res.estado === "Activa"
                        ? `<div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.5rem;">
                            <button type="button" class="btn-secondary" onclick="editarMiReservacion('${res.folio}')">Cargar en formulario</button>
                            <button type="button" class="btn-danger" onclick="cancelarReservacion('${res.folio}')">Cancelar Reservación</button>
                           </div>`
                        : `<em style="color:#991b1b;">Reservación cancelada</em>`
                    }
                </article>
            `;
      }).join(""); /* inserta tarjetas en pantalla */
    }); /* cierra evento submit consulta */
} /* cierra funcion inicializarConsultaHuesped */
window.cancelarReservacion = async function(folio) { /* cancela reserva y libera cuartos */
    if (!confirm("¿Seguro que deseas cancelar esta reservación? Las habitaciones quedarán libres inmediatamente.")) return; /* pide confirmacion */
  const reserva = reservacionesNube.find(r => r.folio === folio); /* busca reserva por folio */
      if (!reserva || !reserva.docId) return; /* sale si no encuentra documento */
  try { /* intenta actualizar firestore */
      await updateDoc(doc(db, "reservaciones", reserva.docId), { estado: "Cancelada" }); /* marca como cancelada */
    if (reservaEnEdicion && reservaEnEdicion.folio === folio) { /* limpia formulario si estaba cargada */
        reservaEnEdicion = null; /* sale de edicion */
      const form = document.getElementById("form-reservacion"); /* busca formulario */
        if (form) form.reset(); /* vacia campos */
    }
    alert("Reservación cancelada correctamente en Firebase. Las habitaciones han sido liberadas."); /* confirma liberacion */
  } catch (error) { /* captura fallo conexion */
      console.error("Error al cancelar en Firebase:", error); /* muestra error consola */
    alert("No se pudo cancelar la reservación. Intenta de nuevo."); /* alerta fallo al usuario */
  }
}; /* cierra funcion cancelarReservacion */
function inicializarPanelAdmin() { /* controla acceso al panel interno */
  const formAdmin = document.getElementById("form-admin-login"); /* formulario login admin */
    const loginBox = document.getElementById("admin-login-box"); /* caja inicio sesion */
  const dashboard = document.getElementById("admin-dashboard"); /* tablero oculto */
      const btnCerrar = document.getElementById("btn-cerrar-admin"); /* boton cerrar sesion */
  if (!formAdmin || !dashboard) return; /* sale si no esta en admin */
    if (sessionStorage.getItem("flamingo_admin_sesion") === "true") { /* revisa sesion activa */
      loginBox.hidden = true; /* oculta login */
        dashboard.hidden = false; /* muestra panel */
      renderizarDashboardAdmin(); /* carga tablas */
    }
  formAdmin.addEventListener("submit", (e) => { /* valida credenciales empresa */
      e.preventDefault(); /* evita recarga pagina */
    const u = document.getElementById("admin_user").value.trim(); /* lee usuario admin */
        const p = document.getElementById("admin_pass").value.trim(); /* lee clave admin */
    if (u === "admin" && p === "flamingo2026") { /* comprueba usuario y clave */
        sessionStorage.setItem("flamingo_admin_sesion", "true"); /* guarda sesion en navegador */
      loginBox.hidden = true; /* esconde formulario login */
          dashboard.hidden = false; /* abre panel control */
        renderizarDashboardAdmin(); /* dibuja informacion */
    } else alert("Credenciales de empresa incorrectas. Usa admin / flamingo2026"); /* avisa datos incorrectos */
  });
    if (btnCerrar) { /* activa boton salir */
      btnCerrar.addEventListener("click", () => { /* cierra sesion admin */
        sessionStorage.removeItem("flamingo_admin_sesion"); /* borra sesion guardada */
          location.reload(); /* recarga pagina */
      });
    }
  const inputBuscador = document.getElementById("admin-buscador-reservas"); /* buscador historial */
    const selectEstatus = document.getElementById("admin-filtro-estatus"); /* filtro estatus */
  if (inputBuscador) inputBuscador.addEventListener("input", renderizarDashboardAdmin); /* filtra al escribir */
      if (selectEstatus) selectEstatus.addEventListener("change", renderizarDashboardAdmin); /* filtra al seleccionar */
} /* cierra funcion inicializarPanelAdmin */
function renderizarDashboardAdmin() { /* llena tablas e ingresos del administrador */
    const tbodyHabs = document.getElementById("tabla-estado-habitaciones"); /* tabla 20 cuartos */
  const tbodyRes = document.getElementById("tabla-reservaciones-admin"); /* tabla historial */
      const resumenOcupacion = document.getElementById("admin-resumen-ocupacion"); /* texto ocupacion */
  const barraOcupacion = document.getElementById("admin-barra-ocupacion"); /* barra progreso */
      const resumenIngresos = document.getElementById("admin-resumen-ingresos"); /* texto ingresos */
  if (!tbodyHabs || !tbodyRes) return; /* sale si no existen tablas */

    let ocupadasCount = 0; /* contador cuartos ocupados */

  tbodyHabs.innerHTML = HABITACIONES_CATALOGO.map(hab => { /* arma filas de 20 cuartos */
      const estado = obtenerEstadoHabitacion(hab.id); /* consulta estado actual */
    if (estado.ocupada) ocupadasCount++; /* suma si esta ocupada */
      return `
            <tr>
                <td><strong>${hab.nombre}</strong></td>
                <td>$${hab.precio.toLocaleString("es-MX")} MXN</td>
                <td>
                    <span class="estado-badge ${estado.ocupada ? "ocupada" : "libre"}">
                        ${estado.ocupada ? "Ocupada" : "Disponible"}
                    </span>
                </td>
                <td>${estado.ocupada ? estado.huesped : "—"}</td>
                <td>${estado.ocupada ? `<strong>${estado.hasta}</strong>` : "Disponible hoy"}</td>
                <td>
                    ${estado.ocupada
                        ? `<button type="button" class="btn-danger" onclick="cancelarReservacion('${estado.folio}')">Liberar (${estado.folio})</button>`
                        : "Sin acción"
                    }
                </td>
            </tr>
        `;
  }).join(""); /* inserta filas habitaciones */
    const totalHabs = HABITACIONES_CATALOGO.length; /* total habitaciones */
  const libresCount = totalHabs - ocupadasCount; /* calcula libres */
      const porcentaje = Math.round((ocupadasCount / totalHabs) * 100); /* calcula porcentaje */
  if (resumenOcupacion) resumenOcupacion.textContent = `${ocupadasCount} Ocupadas / ${libresCount} Libres (${porcentaje}%)`; /* escribe resumen */
    if (barraOcupacion) { barraOcupacion.max = totalHabs; barraOcupacion.value = ocupadasCount; } /* actualiza barra */
  const termino = (document.getElementById("admin-buscador-reservas")?.value || "").trim().toLowerCase(); /* lee busqueda */
      const filtroEstatus = document.getElementById("admin-filtro-estatus")?.value || "Todas"; /* lee filtro estatus */
  const todasOrdenadas = [...obtenerReservaciones()].sort((a, b) => /* ordena recientes primero */
      (b.creadoEn || "").localeCompare(a.creadoEn || "") /* compara fecha creacion */
  );
    let ingresosActivos = 0; /* acumulador dinero activo */
  todasOrdenadas.forEach(r => { /* recorre reservaciones */
      if (r.estado === "Activa") ingresosActivos += Number(r.total) || 0; /* suma ingresos vigentes */
  });
    const filtradas = todasOrdenadas.filter(res => { /* filtra historial */
      if (filtroEstatus !== "Todas" && res.estado !== filtroEstatus) return false; /* filtra por estatus */
        if (!termino) return true; /* muestra todas si esta vacio */
      const texto = `${res.folio} ${res.nombre} ${res.usuario} ${(res.habitaciones || []).join(" ")}`.toLowerCase(); /* une campos busqueda */
        return texto.includes(termino); /* busca coincidencia */
    });
  tbodyRes.innerHTML = filtradas.length === 0 /* arma filas historial */
      ? `<tr><td colspan="7" style="text-align:center;">No hay reservaciones que coincidan con el filtro.</td></tr>`
        : filtradas.map(res => { /* genera fila por reserva */
          const nombresHabs = res.habitaciones.map(id => { /* traduce ids cuartos */
              const h = HABITACIONES_CATALOGO.find(item => item.id === id); /* busca cuarto */
            return h ? h.nombre : id; /* devuelve nombre */
          }).join("<br>"); /* separa con salto linea */
            return `
                <tr>
                    <td><strong>${res.folio}</strong></td>
                    <td>${res.nombre}<br><small>Usuario: ${res.usuario} (${res.adultos ?? 1} Ad. / ${res.infantes ?? 0} Inf.)</small></td>
                    <td>${nombresHabs}</td>
                    <td>${res.fechaEntrada} &rarr; <strong>${res.fechaLimite}</strong></td>
                    <td>$${Number(res.total).toLocaleString("es-MX")} MXN</td>
                    <td>${res.estado}</td>
                    <td>
                        ${res.estado === "Activa"
                            ? `<button type="button" class="btn-danger" onclick="cancelarReservacion('${res.folio}')">Cancelar</button>`
                            : "Cancelada"
                        }
                    </td>
                </tr>
            `;
        }).join(""); /* inserta filas historial */
    if (resumenIngresos) resumenIngresos.textContent = `$${ingresosActivos.toLocaleString("es-MX")} MXN`; /* escribe total ingresos */
} /* cierra funcion renderizarDashboardAdmin */