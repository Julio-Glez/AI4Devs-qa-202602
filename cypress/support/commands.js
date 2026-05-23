// ***********************************************************
// cypress/support/commands.js
//
// Comandos personalizados de Cypress para el proyecto LTI.
// ***********************************************************

/**
 * cy.dragToColumn(sourceTestId, targetTestId)
 *
 * Simula drag-and-drop entre columnas Kanban para react-beautiful-dnd v13.
 *
 * ¿Por qué teclado y no ratón?
 * ─────────────────────────────
 * react-beautiful-dnd v13 aplica una guarda en su MouseSensor que rechaza
 * eventos sintéticos (event.isTrusted === false). Los eventos creados con
 * `new MouseEvent(...)` o `cy.trigger('mousedown')` tienen isTrusted=false,
 * por lo que el sensor los descarta y `onDragEnd` nunca se ejecuta.
 *
 * El KeyboardSensor de react-beautiful-dnd NO comprueba isTrusted y acepta
 * eventos de teclado sintéticos. Además, su API de teclado es la forma
 * oficial de testing que recomienda la librería.
 *
 * Secuencia:
 *   1. `.focus()` + `keydown(Space)`  →  el drag handle levanta el elemento.
 *   2. `window.dispatchEvent(keydown(ArrowRight))`  →  mueve a la columna de destino.
 *      (N veces si el destino está más de una columna a la derecha)
 *   3. `window.dispatchEvent(keydown(Space))`  →  suelta (drop).
 *
 * El número de pulsaciones de ArrowRight se calcula comparando el stageId
 * de la columna origen (extraído del data-testid del ancestor) con el
 * stageId de la columna destino (extraído del parámetro targetTestId).
 * Esto asume que los stageIds se corresponden con el orden visual
 * izquierda→derecha, que es el caso del mock de datos utilizado en los tests.
 *
 * @param {string} sourceTestId  - data-testid del elemento a arrastrar
 *                                 (ej. "candidate-card-1")
 * @param {string} targetTestId  - data-testid de la columna destino
 *                                 (ej. "kanban-column-2")
 */
Cypress.Commands.add('dragToColumn', (sourceTestId, targetTestId) => {
  cy.get(`[data-testid="${sourceTestId}"]`).then(($source) => {

    // ── Paso 0: calcular cuántas teclas ArrowRight/Left hay que pulsar ──────
    // Subir por el árbol DOM hasta encontrar la columna Kanban que contiene
    // al elemento fuente (data-testid="kanban-column-<N>").
    const $parents = Cypress.$($source).parentsUntil('body');
    const $sourceColumn = $parents.filter((_, el) => {
      return /^kanban-column-\d+$/.test(el.getAttribute('data-testid') || '');
    });

    if (!$sourceColumn.length) {
      throw new Error(
        `[dragToColumn] No se encontró una columna Kanban padre para [data-testid="${sourceTestId}"]`
      );
    }

    const sourceStageId = parseInt(
      ($sourceColumn.first().attr('data-testid') || '').replace('kanban-column-', ''),
      10
    );
    const targetStageId = parseInt(
      targetTestId.replace('kanban-column-', ''),
      10
    );

    if (isNaN(sourceStageId) || isNaN(targetStageId)) {
      throw new Error(
        `[dragToColumn] No se pudo extraer el stageId de "${$sourceColumn.first().attr('data-testid')}" o "${targetTestId}"`
      );
    }

    const diff      = targetStageId - sourceStageId;
    const arrowKey  = diff > 0 ? 'ArrowRight' : 'ArrowLeft';
    const arrowCode = diff > 0 ? 39 : 37;
    const absSteps  = Math.abs(diff);

    // ── Paso 1: enfocar el drag handle y levantar el elemento con Space ─────
    // CandidateCard propaga `dragHandleProps` al elemento Card, lo que le
    // añade tabIndex=0 y data-rbd-drag-handle-draggable-id.
    // El KeyboardSensor de react-beautiful-dnd escucha 'keydown' en window con
    // { capture: true } y verifica que el target tenga ese atributo.
    cy.get(`[data-testid="${sourceTestId}"]`)
      .focus()
      .trigger('keydown', {
        key:     ' ',
        keyCode: 32,
        which:   32,
        code:    'Space',
        force:   true,
      });

    cy.wait(300);

    // ── Paso 2: mover hacia la columna destino con ArrowRight/Left ──────────
    // Después del lift, react-beautiful-dnd registra un nuevo listener en
    // window para los eventos de movimiento. Dispatchar sobre window garantiza
    // que el listener capture los eventos (usa { capture: true }).
    for (let i = 0; i < absSteps; i++) {
      cy.window().then((win) => {
        win.dispatchEvent(
          new win.KeyboardEvent('keydown', {
            bubbles:   true,
            cancelable: true,
            key:     arrowKey,
            keyCode: arrowCode,
            which:   arrowCode,
            code:    arrowKey,    // 'ArrowRight' | 'ArrowLeft'
          })
        );
      });
      cy.wait(250);
    }

    // ── Paso 3: soltar con Space ─────────────────────────────────────────────
    cy.window().then((win) => {
      win.dispatchEvent(
        new win.KeyboardEvent('keydown', {
          bubbles:    true,
          cancelable: true,
          key:     ' ',
          keyCode: 32,
          which:   32,
          code:    'Space',
        })
      );
    });

    cy.wait(300);
  });
});
