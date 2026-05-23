const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // URL base del frontend en desarrollo
    baseUrl: 'http://localhost:3000',

    // Ruta requerida por el ejercicio: cypress/integration/**/*.spec.js
    // (Cypress 10+ usa cypress/e2e por defecto; se sobreescribe aquí para cumplir el enunciado)
    specPattern: 'cypress/integration/**/*.spec.js',

    // Archivo de soporte E2E
    supportFile: 'cypress/support/e2e.js',

    // Viewport amplio para que las columnas Kanban quepan en pantalla
    viewportWidth: 1280,
    viewportHeight: 800,

    setupNodeEvents(on, config) {
      // Aquí se pueden registrar plugins de Node si se necesitan en el futuro
    },
  },
});
