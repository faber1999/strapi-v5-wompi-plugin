export default [
  {
    method: 'GET',
    path: '/',
    handler: 'controller.index',
    config: {
      policies: [],
    },
  },
  // Rutas de transacciones
  {
    method: 'POST',
    path: '/transactions',
    handler: 'transaction-controller.create',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/transactions/:id',
    handler: 'transaction-controller.findOne',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/transactions/user/:customerEmail',
    handler: 'transaction-controller.findByUser',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/acceptance-tokens',
    handler: 'transaction-controller.getAcceptanceTokens',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/payment-sources',
    handler: 'transaction-controller.createPaymentSource',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/widget/prepare',
    handler: 'transaction-controller.prepareWidget',
    config: {
      policies: [],
    },
  },
  // Webhook de Wompi
  {
    method: 'POST',
    path: '/webhooks',
    handler: 'webhook-controller.handleWebhook',
    config: {
      policies: [],
      auth: false, // Los webhooks no requieren autenticación
    },
  },
];
