export default {
  kind: 'collectionType',
  collectionName: 'wompi_transactions',
  info: {
    singularName: 'transaction',
    pluralName: 'transactions',
    displayName: 'Wompi Transaction',
    description: 'Transacciones de Wompi'
  },
  options: {
    draftAndPublish: false,
    comment: ''
  },
  pluginOptions: {
    'content-manager': {
      visible: true
    },
    'content-type-builder': {
      visible: false
    }
  },
  attributes: {
    wompiTransactionId: {
      type: 'string',
      required: true,
      unique: true,
      configurable: false
    },
    reference: {
      type: 'string',
      required: true,
      configurable: false
    },
    amount: {
      type: 'decimal',
      required: true,
      configurable: false
    },
    currency: {
      type: 'string',
      default: 'COP',
      required: true,
      configurable: false
    },
    status: {
      type: 'enumeration',
      enum: [
        'PENDING',
        'APPROVED',
        'DECLINED',
        'VOIDED',
        'ERROR'
      ],
      default: 'PENDING',
      required: true,
      configurable: false
    },
    customerEmail: {
      type: 'email',
      required: true,
      configurable: false
    },
    customerData: {
      type: 'json',
      configurable: false
    },
    paymentMethod: {
      type: 'json',
      configurable: false
    },
    rawWompiResponse: {
      type: 'json',
      configurable: false
    },
    webhookEvents: {
      type: 'json',
      configurable: false
    },
    metadata: {
      type: 'json',
      configurable: false
    }
  }
};