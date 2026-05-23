/**
 * cypress/integration/position.spec.js
 *
 * Tests E2E para la vista de detalle de una posición (Kanban de candidatos).
 *
 * Cobertura:
 *  - Carga de la página: título, columnas de fase, tarjetas de candidatos.
 *  - Cambio de fase: drag-and-drop y validación de PUT /candidates/:id.
 *
 * Todos los requests al backend se interceptan con cy.intercept() para
 * garantizar tests deterministas sin depender de la base de datos real.
 */

// ─── Datos de prueba ──────────────────────────────────────────────────────────

const POSITION_ID = 1;

/**
 * Respuesta mockeada de GET /positions/:id/interviewFlow
 *
 * Estructura esperada por PositionDetails.js:
 *   data.interviewFlow.positionName
 *   data.interviewFlow.interviewFlow.interviewSteps[].{ id, name }
 */
const interviewFlowMock = {
  interviewFlow: {
    positionName: 'Frontend Developer',
    interviewFlow: {
      interviewSteps: [
        { id: 1, name: 'Aplicado' },
        { id: 2, name: 'Entrevista Técnica' },
        { id: 3, name: 'Oferta' },
      ],
    },
  },
};

/**
 * Respuesta mockeada de GET /positions/:id/candidates
 *
 * El campo `currentInterviewStep` debe coincidir exactamente con el `name`
 * de una de las fases para que el candidato aparezca en la columna correcta.
 */
const candidatesMock = [
  {
    candidateId: 1,
    fullName: 'Ana García',
    currentInterviewStep: 'Aplicado',
    averageScore: 8.5,
    applicationId: 1,
  },
  {
    candidateId: 2,
    fullName: 'Luis Martínez',
    currentInterviewStep: 'Entrevista Técnica',
    averageScore: 7.8,
    applicationId: 2,
  },
];

// ─── Suite principal ──────────────────────────────────────────────────────────

describe('Página de detalle de posición — Position Details', () => {

  /**
   * Antes de cada test:
   *   1. Interceptar los dos GETs necesarios para renderizar la página.
   *   2. Visitar la ruta /positions/:id.
   *   3. Esperar a que ambas respuestas hayan llegado al frontend.
   *
   * Se añade un pequeño delay (100 ms) al mock de candidatos para evitar
   * la condición de carrera existente en PositionDetails.js, donde ambas
   * llamadas se lanzan en paralelo y la asignación de candidatos a fases
   * depende de que las fases estén ya cargadas en el estado.
   */
  beforeEach(() => {
    cy.intercept(
      'GET',
      `**/positions/${POSITION_ID}/interviewFlow`,
      interviewFlowMock
    ).as('getInterviewFlow');

    cy.intercept('GET', `**/positions/${POSITION_ID}/candidates`, (req) => {
      req.reply({
        delay: 100,         // garantiza que interviewFlow se resuelve primero
        body: candidatesMock,
      });
    }).as('getCandidates');

    cy.visit(`/positions/${POSITION_ID}`);

    cy.wait('@getInterviewFlow');
    cy.wait('@getCandidates');
  });

  // ─── Bloque 1: Carga de la página ──────────────────────────────────────────

  describe('Carga de la página de Position', () => {

    it('muestra el título de la posición correctamente', () => {
      cy.get('[data-testid="position-title"]')
        .should('be.visible')
        .and('contain.text', 'Frontend Developer');
    });

    it('muestra todas las columnas correspondientes a cada fase', () => {
      // Columna 1 — Aplicado
      cy.get('[data-testid="kanban-column-1"]').should('be.visible');
      cy.get('[data-testid="kanban-column-title-1"]')
        .should('be.visible')
        .and('contain.text', 'Aplicado');

      // Columna 2 — Entrevista Técnica
      cy.get('[data-testid="kanban-column-2"]').should('be.visible');
      cy.get('[data-testid="kanban-column-title-2"]')
        .should('be.visible')
        .and('contain.text', 'Entrevista Técnica');

      // Columna 3 — Oferta
      cy.get('[data-testid="kanban-column-3"]').should('be.visible');
      cy.get('[data-testid="kanban-column-title-3"]')
        .should('be.visible')
        .and('contain.text', 'Oferta');
    });

    it('muestra cada tarjeta de candidato en la columna correcta según su fase', () => {
      // Ana García debe aparecer en "Aplicado" (columna id=1)
      cy.get('[data-testid="kanban-column-1"]')
        .find('[data-testid="candidate-card-1"]')
        .should('be.visible');

      // Ana García NO debe aparecer en "Entrevista Técnica"
      cy.get('[data-testid="kanban-column-2"]')
        .find('[data-testid="candidate-card-1"]')
        .should('not.exist');

      // Luis Martínez debe aparecer en "Entrevista Técnica" (columna id=2)
      cy.get('[data-testid="kanban-column-2"]')
        .find('[data-testid="candidate-card-2"]')
        .should('be.visible');

      // Luis Martínez NO debe aparecer en "Aplicado"
      cy.get('[data-testid="kanban-column-1"]')
        .find('[data-testid="candidate-card-2"]')
        .should('not.exist');

      // La columna "Oferta" no tiene candidatos
      cy.get('[data-testid="kanban-column-3"]')
        .find('[data-testid^="candidate-card-"]')
        .should('not.exist');
    });

    it('muestra el nombre completo y la puntuación media de cada candidato', () => {
      // Ana García — nombre
      cy.get('[data-testid="candidate-name-1"]')
        .should('be.visible')
        .and('contain.text', 'Ana García');

      // Ana García — puntuación (8.5)
      cy.get('[data-testid="candidate-score-1"]')
        .should('be.visible')
        .and('have.attr', 'data-score', '8.5');

      // Luis Martínez — nombre
      cy.get('[data-testid="candidate-name-2"]')
        .should('be.visible')
        .and('contain.text', 'Luis Martínez');

      // Luis Martínez — puntuación (7.8)
      cy.get('[data-testid="candidate-score-2"]')
        .should('be.visible')
        .and('have.attr', 'data-score', '7.8');
    });

  });

  // ─── Bloque 2: Cambio de fase (drag and drop) ──────────────────────────────

  describe('Cambio de fase de un candidato', () => {

    /**
     * Mueve a Ana García (candidateId=1, applicationId=1) desde
     * "Aplicado" (stageId=1) hacia "Entrevista Técnica" (stageId=2).
     *
     * Validaciones:
     *   - Se realiza una llamada PUT /candidates/1.
     *   - El body contiene { applicationId: 1, currentInterviewStep: 2 }.
     *   - La tarjeta desaparece de la columna de origen.
     *   - La tarjeta aparece en la columna de destino.
     *
     * Nota sobre el endpoint:
     *   El enunciado indica PUT /candidate/:id (singular).
     *   El backend real expone PUT /candidates/:id (plural), en línea
     *   con las convenciones REST y con el código del frontend. Se usa
     *   la ruta real del proyecto sin modificar el backend.
     *   Ver sección "Decisiones técnicas" en el README del PR.
     */
    it('simula drag and drop, llama a PUT /candidates/:id y mueve la tarjeta a la nueva columna', () => {

      // Interceptar la actualización de fase
      cy.intercept('PUT', `**/candidates/1`, {
        statusCode: 200,
        body: { message: 'Candidate stage updated successfully' },
      }).as('updateCandidateStage');

      // Verificar estado inicial: Ana García está en "Aplicado"
      cy.get('[data-testid="kanban-column-1"]')
        .find('[data-testid="candidate-card-1"]')
        .should('be.visible');

      // ── Drag and drop ──────────────────────────────────────────────────────
      // Arrastra la tarjeta de Ana García desde la columna "Aplicado"
      // hasta la columna "Entrevista Técnica".
      // El comando cy.dragToColumn está definido en cypress/support/commands.js.
      // Usa simulación de teclado (Space → ArrowRight → Space) porque el
      // KeyboardSensor de react-beautiful-dnd acepta eventos sintéticos,
      // mientras que el MouseSensor los rechaza (comprueba isTrusted).
      cy.dragToColumn('candidate-card-1', 'kanban-column-2');

      // ── Verificar la llamada al backend ────────────────────────────────────
      cy.wait('@updateCandidateStage').then(({ request }) => {
        // applicationId debe ser el id de la aplicación de Ana García
        expect(request.body.applicationId).to.equal(1);
        // currentInterviewStep debe ser el id de la fase destino (Entrevista Técnica = 2)
        expect(request.body.currentInterviewStep).to.equal(2);
      });

      // ── Verificar el movimiento visual ─────────────────────────────────────
      // La tarjeta debe haberse movido a la columna "Entrevista Técnica"
      cy.get('[data-testid="kanban-column-2"]')
        .find('[data-testid="candidate-card-1"]')
        .should('be.visible');

      // La tarjeta ya no debe estar en "Aplicado"
      cy.get('[data-testid="kanban-column-1"]')
        .find('[data-testid="candidate-card-1"]')
        .should('not.exist');
    });

    it('verifica que el body del PUT contiene la fase e identificadores correctos', () => {
      // Test complementario: valida en detalle la estructura del request
      cy.intercept('PUT', `**/candidates/1`, (req) => {
        // Validar el body antes de que llegue al mock de respuesta
        expect(req.body).to.have.property('applicationId', 1);
        expect(req.body).to.have.property('currentInterviewStep', 2);
        req.reply({
          statusCode: 200,
          body: { message: 'OK' },
        });
      }).as('updateStageBody');

      cy.dragToColumn('candidate-card-1', 'kanban-column-2');
      cy.wait('@updateStageBody');
    });

  });

});
