// ============================================================
// REFERENCIAS A ELEMENTOS DEL DOM
// ============================================================
const formularioTarea = document.querySelector('#form-tarea');
const contenedorTareas = document.querySelector('#lista-tareas');
const campoInput = document.querySelector('#nueva-tarea');

// ============================================================
// CONSTRUCCIÓN DE ELEMENTOS DINÁMICOS
// ============================================================

/**
 * Construye el HTML de una tarjeta de tarea
 * @param {string} contenidoTexto - El texto de la tarea
 * @returns {HTMLElement} Elemento div con la tarea
 */
function construirTarjetaTarea(contenidoTexto) {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'tarea';
    tarjeta.innerHTML = `
        <span>${contenidoTexto}</span>
        <div class="botones-tarea">
            <button class="completar">✔ Hecho</button>
            <button class="eliminar">🗑 Borrar</button>
        </div>
    `;
    return tarjeta;
}

// ============================================================
// OPERACIONES CON TAREAS
// ============================================================

/**
 * Agrega una nueva tarea al contenedor
 * @param {string} textoTarea - Contenido de la tarea
 */
function anadirNuevaTarea(textoTarea) {
    // Verificación de contenido válido
    if (!textoTarea.trim()) {
        mostrarAlerta('Debes escribir algo en la tarea', 'error');
        return;
    }

    const tarjeta = construirTarjetaTarea(textoTarea);
    contenedorTareas.appendChild(tarjeta);
    campoInput.value = '';
    campoInput.focus();

    actualizarContadores();
    mostrarAlerta('Nueva tarea agregada correctamente');
}

// ============================================================
// CONTROL DE ESTADOS
// ============================================================

/**
 * Cambia el estado de completado de una tarea
 * @param {HTMLElement} tarjeta - Elemento de la tarea
 */
function marcarComoCompletada(tarjeta) {
    tarjeta.classList.toggle('completada');
    efectoEscala(tarjeta);

    const contenido = tarjeta.querySelector('span').textContent;
    const esCompletada = tarjeta.classList.contains('completada');
    const estadoActual = esCompletada ? '✅ completada' : '⏳ pendiente';

    mostrarAlerta(`Tarea "${contenido}" marcada como ${estadoActual}`);
}

/**
 * Aplica un efecto de escala al elemento
 * @param {HTMLElement} elemento - Elemento a animar
 */
function efectoEscala(elemento) {
    elemento.style.transform = 'scale(0.95)';
    setTimeout(() => {
        elemento.style.transform = 'scale(1)';
    }, 150);
}

/**
 * Elimina una tarea con efecto de animación
 * @param {HTMLElement} tarjeta - Tarea a eliminar
 */
function removerTarea(tarjeta) {
    const contenido = tarjeta.querySelector('span').textContent;
    tarjeta.style.opacity = '0';
    tarjeta.style.transform = 'translateX(-100px)';

    setTimeout(() => {
        tarjeta.remove();
        actualizarContadores();
        mostrarAlerta(`La tarea "${contenido}" fue eliminada`);
    }, 300);
}

// ============================================================
// ALMACENAMIENTO LOCAL
// ============================================================

/**
 * Guarda todas las tareas en localStorage
 */
function guardarEnStorage() {
    const listaTareas = Array.from(contenedorTareas.children).map(item => ({
        texto: item.querySelector('span').textContent,
        completada: item.classList.contains('completada')
    }));

    localStorage.setItem('tareasGuardadas', JSON.stringify(listaTareas));
}

/**
 * Carga las tareas desde localStorage
 */
function cargarDesdeStorage() {
    const datos = localStorage.getItem('tareasGuardadas');

    if (datos) {
        try {
            const listaTareas = JSON.parse(datos);

            listaTareas.forEach(item => {
                const tarjeta = construirTarjetaTarea(item.texto);

                if (item.completada) {
                    tarjeta.classList.add('completada');
                }
                contenedorTareas.appendChild(tarjeta);
            });
            actualizarContadores();
            mostrarAlerta('📂 Tareas cargadas desde memoria local');
        } catch (err) {
            console.error('Error al cargar datos:', err);
            mostrarAlerta('❌ Hubo un problema cargando las tareas', 'error');
        }
    }
}

// ============================================================
// PANEL DE MÉTRICAS
// ============================================================

/**
 * Actualiza las estadísticas mostradas
 */
function actualizarContadores() {
    const cantidadTotal = contenedorTareas.children.length;
    const cantidadCompletas = document.querySelectorAll('.tarea.completada').length;
    const cantidadPendientes = cantidadTotal - cantidadCompletas;

    const panelStats = document.querySelector('#estadisticas');

    if (cantidadTotal === 0) {
        panelStats.innerHTML = `
            <div class="estadisticas-vacio">
                📝 Aún no hay tareas. ¡Empieza agregando una!
            </div>
        `;
    } else {
        const porcentajeProgreso = Math.round((cantidadCompletas / cantidadTotal) * 100);
        panelStats.innerHTML = `
            <div class="estadisticas">
                <h3>📈 Métricas de Productividad</h3>
                <div class="stats-grid">
                    <div class="stat total">📋 Total: ${cantidadTotal}</div>
                    <div class="stat completadas">✅ Listas: ${cantidadCompletas}</div>
                    <div class="stat pendientes">⏳ Por hacer: ${cantidadPendientes}</div>
                    <div class="stat progreso">🎯 Avance: ${porcentajeProgreso}%</div>
                </div>
            </div>
        `;
    }

    guardarEnStorage();
}

// ============================================================
// SISTEMA DE ALERTAS
// ============================================================

/**
 * Muestra una notificación temporal
 * @param {string} mensaje - Texto a mostrar
 * @param {string} tipo - Tipo de alerta (info, error, success)
 */
function mostrarAlerta(mensaje, tipo = 'info') {
    // Remueve alertas anteriores
    const alertaPrevia = document.querySelector('.mensaje-temporal');
    if (alertaPrevia) {
        alertaPrevia.remove();
    }

    const alerta = document.createElement('div');
    alerta.className = `mensaje-temporal mensaje-${tipo}`;
    alerta.textContent = mensaje;

    // Paleta de colores para alertas
    const paleta = {
        error: '#c0392b',
        success: '#16a085',
        info: '#2980b9'
    };

    alerta.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${paleta[tipo] || paleta.info};
        color: white;
        border-radius: 8px;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        font-weight: 500;
    `;

    document.body.appendChild(alerta);

    // Remover después de 3 segundos
    setTimeout(() => {
        if (alerta.parentNode) {
            alerta.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => alerta.remove(), 300);
        }
    }, 3000);
}

// ============================================================
// MANEJO DE EVENTOS
// ============================================================

/**
 * Configura todos los event listeners
 */
function inicializarEventos() {
    // Evento de envío del formulario
    formularioTarea.addEventListener('submit', (e) => {
        e.preventDefault();
        anadirNuevaTarea(campoInput.value);
    });

    // Delegación de eventos para botones de tareas
    contenedorTareas.addEventListener('click', (e) => {
        const botonClickeado = e.target;
        const tarjetaPadre = botonClickeado.closest('.tarea');

        if (!tarjetaPadre) return;

        if (botonClickeado.classList.contains('eliminar')) {
            removerTarea(tarjetaPadre);
        } else if (botonClickeado.classList.contains('completar')) {
            marcarComoCompletada(tarjetaPadre);
        }
    });

    // Combinación de teclas para limpiar todo
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Delete') {
            const hayTareas = contenedorTareas.children.length > 0;
            const confirmacion = confirm('⚠️ ¿Estás seguro de eliminar todas las tareas?');
            
            if (hayTareas && confirmacion) {
                contenedorTareas.innerHTML = '';
                actualizarContadores();
                mostrarAlerta('🗑️ Todas las tareas fueron eliminadas');
            }
        }
    });
}

// ============================================================
// PUNTO DE ENTRADA
// ============================================================

/**
 * Función principal que inicia la aplicación
 */
function iniciar() {
    console.log('🚀 Cargando aplicación de gestión de tareas...');

    inicializarEventos();
    cargarDesdeStorage();

    campoInput.focus();

    mostrarAlerta('✨ Aplicación lista para usarse');
}

// Arranque automático cuando el DOM esté disponible
document.addEventListener('DOMContentLoaded', iniciar);