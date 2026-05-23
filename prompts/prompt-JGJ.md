Actúa como senior frontend engineer y QA automation engineer experto en Cypress E2E.

Objetivo:
Configurar o completar Cypress y crear pruebas End-to-End para validar la interfaz `position` existente en el codebase.

IMPORTANTE:
Antes de modificar archivos, inspecciona el proyecto actual y respeta su arquitectura, librerías, rutas, estilo de código y convenciones existentes. No hagas una reescritura innecesaria de la aplicación. Limita los cambios a lo necesario para cumplir el ejercicio.

## Requisitos del ejercicio

Debes implementar lo necesario para cubrir estos puntos:

1. Configurar Cypress en el proyecto si todavía no está configurado.

Comando esperado por el ejercicio:

npm install cypress --save-dev

No ejecutes instalaciones innecesarias si Cypress ya existe correctamente en el proyecto.

2. Crear pruebas E2E para la interfaz `position`.

Debes crear el archivo:

/cypress/integration/position.spec.js

Las pruebas deben verificar:

### Carga de la página de Position

- Que el título de la posición se muestra correctamente.
- Que se muestran las columnas correspondientes a cada fase del proceso de contratación.
- Que las tarjetas de los candidatos se muestran en la columna correcta según su fase actual.

### Cambio de fase de un candidato

- Simular el arrastre de una tarjeta de candidato de una columna a otra.
- Verificar que la tarjeta del candidato se mueve a la nueva columna.
- Verificar que la fase del candidato se actualiza correctamente en el backend mediante el endpoint:

PUT /candidate/:id

Si la implementación actual del frontend usa una ruta diferente, analiza el código y decide la corrección mínima necesaria para alinear la solución con el enunciado. No rompas endpoints existentes sin necesidad. Si hay una discrepancia entre el enunciado y el código actual, documenta la decisión tomada en tu respuesta final.

## Instrucciones técnicas

### Paso 1: Inspección inicial

Antes de editar, revisa:

- package.json del proyecto raíz y/o del frontend.
- Si ya existe configuración de Cypress.
- Si ya existen carpetas `/cypress`, `/cypress/integration`, `/cypress/e2e` o equivalentes.
- Cómo está implementada la página `position`.
- Qué ruta del frontend carga la vista de una posición.
- Cómo se obtienen las posiciones, fases y candidatos.
- Cómo se realiza actualmente el cambio de fase.
- Si las tarjetas y columnas tienen selectores estables.

### Paso 2: Selectores estables

Si la interfaz no tiene selectores estables para E2E, añade atributos `data-testid` mínimos y semánticos, por ejemplo:

- `position-title`
- `kanban-column-{stageId}`
- `kanban-column-title-{stageId}`
- `candidate-card-{candidateId}`
- `candidate-name-{candidateId}`
- `candidate-score-{candidateId}`

No uses selectores frágiles basados exclusivamente en clases CSS generadas, posiciones del DOM o textos que puedan cambiar, salvo que sea razonable para el ejercicio.

### Paso 3: Datos de prueba

Las pruebas deben ser deterministas.

Preferiblemente usa `cy.intercept()` para mockear las respuestas necesarias del backend, por ejemplo:

- GET de la posición.
- GET de candidatos de la posición.
- PUT de actualización de fase del candidato.

Si el frontend consume un único endpoint combinado para posición, fases y candidatos, adapta los intercepts al código real.

Usa datos de prueba claros, por ejemplo:

- Posición: `Frontend Developer`
- Fases:
  - `Aplicado`
  - `Entrevista Técnica`
  - `Oferta`
- Candidatos:
  - `Ana García` en `Aplicado` con averageScore `8.5`
  - `Luis Martínez` en `Entrevista Técnica` con averageScore `7.8`

Asegúrate de que la prueba pueda comprobar que cada candidato aparece en su columna correcta.

### Paso 4: Prueba de carga de página

Crea un test que:

- Visite la ruta real de la página `position`.
- Espere las respuestas mockeadas necesarias.
- Compruebe que se muestra el título de la posición.
- Compruebe que se muestran todas las columnas.
- Compruebe que cada candidato está dentro de la columna correcta.
- Compruebe que se muestra el nombre completo y la puntuación media del candidato.

### Paso 5: Prueba de drag and drop

Crea un test que:

- Visite la página `position`.
- Localice una tarjeta de candidato en su columna inicial.
- Simule el drag and drop hacia otra columna.
- Intercepte y valide el request PUT `/candidate/:id`.
- Verifique que el body enviado contiene la nueva fase o identificador esperado.
- Devuelva una respuesta mockeada exitosa desde el backend.
- Compruebe que visualmente la tarjeta se movió a la nueva columna.

Si la implementación actual usa una librería específica de drag and drop, adapta la simulación a esa librería.

Preferencias:

- Evita añadir dependencias nuevas si puedes simular el drag and drop con eventos de Cypress.
- Si es realmente necesario añadir una dependencia como `@4tw/cypress-drag-drop`, justifica la decisión en tu respuesta final y actualiza la configuración de Cypress de forma mínima.

### Paso 6: Compatibilidad con el enunciado

El enunciado pide explícitamente:

/cypress/integration/position.spec.js

Aunque las versiones modernas de Cypress suelen usar otra estructura, para este ejercicio debes cumplir la ruta solicitada salvo que el proyecto ya tenga una configuración clara diferente. Si necesitas adaptar `cypress.config.js` para que Cypress detecte `cypress/integration/**/*.spec.js`, hazlo de forma mínima.

### Paso 7: Scripts

Revisa si `package.json` necesita scripts para Cypress.

Si no existen, puedes añadir scripts útiles como:

- `cy:open`
- `cy:run`

Pero el comando obligatorio debe seguir funcionando:

npx cypress open

No cambies scripts existentes de forma destructiva.

### Paso 8: Validación

Al final, ejecuta o deja preparados estos comandos según aplique:

npm install

npx cypress open

Si el entorno permite ejecución headless, también puedes validar con:

npx cypress run --spec "cypress/integration/position.spec.js"

Si no puedes ejecutar Cypress por limitaciones del entorno, indica claramente qué no se pudo ejecutar y por qué.

## Restricciones

- Trabaja únicamente dentro del alcance necesario para el ejercicio.
- No modifiques backend salvo que sea estrictamente necesario y esté justificado.
- No cambies el diseño visual más allá de añadir atributos `data-testid` o ajustes mínimos necesarios para que el drag and drop sea testeable.
- No introduzcas datos reales ni dependencias de servicios externos.
- No elimines funcionalidad existente.
- No hagas refactors grandes si no son necesarios para las pruebas.
- Mantén el código claro, legible y adecuado para una entrega académica.
- No crees archivos de documentación adicionales salvo que sean estrictamente necesarios para la configuración técnica de Cypress.

## Entregables esperados

Al finalizar, reporta:

1. Archivos creados.
2. Archivos modificados.
3. Resumen de la configuración Cypress realizada.
4. Resumen de las pruebas E2E creadas.
5. Cómo ejecutar las pruebas.
6. Cualquier supuesto técnico usado.
7. Cualquier limitación o discrepancia encontrada entre el enunciado y la implementación actual.

## Resultado esperado

Debe quedar una solución lista para pull request que incluya:

- Configuración Cypress funcional.
- Archivo `/cypress/integration/position.spec.js`.
- Pruebas E2E para carga de página `position`.
- Pruebas E2E para cambio de fase mediante drag and drop.
- Validación del endpoint PUT `/candidate/:id`.