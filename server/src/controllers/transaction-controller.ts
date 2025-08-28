export default ({ strapi }: { strapi: any }) => ({
  
  /**
   * Crea una nueva transacción
   */
  async create(ctx: any) {
    try {
      const { body } = ctx.request;
      
      // Validar datos requeridos
      if (!body.amount || !body.customerEmail) {
        return ctx.badRequest('Amount y customerEmail son requeridos');
      }

      const transactionService = strapi.plugin('wompi-plugin').service('transaction-service');
      const transaction = await transactionService.processTransaction(body);

      ctx.send({
        success: true,
        data: transaction.data,
        message: 'Transacción creada exitosamente'
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.create:', error);
      ctx.throw(500, 'Error interno del servidor', { details: error.message });
    }
  },

  /**
   * Obtiene una transacción por su ID de Wompi
   */
  async findOne(ctx: any) {
    try {
      const { id } = ctx.params;
      
      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      const transaction = await wompiApi.getTransaction(id);

      ctx.send({
        success: true,
        data: transaction.data
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.findOne:', error);
      
      if (error.response?.status === 404) {
        return ctx.notFound('Transacción no encontrada');
      }
      
      ctx.throw(500, 'Error interno del servidor', { details: error.message });
    }
  },

  /**
   * Obtiene transacciones de un usuario
   */
  async findByUser(ctx: any) {
    try {
      const { customerEmail } = ctx.params;
      const { page = 1, pageSize = 25, status } = ctx.query;

      const transactionService = strapi.plugin('wompi-plugin').service('transaction-service');
      const transactions = await transactionService.getUserTransactions(customerEmail, {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        status
      });

      ctx.send({
        success: true,
        data: transactions
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.findByUser:', error);
      ctx.throw(500, 'Error interno del servidor', { details: error.message });
    }
  },

  /**
   * Obtiene los tokens de aceptación del merchant
   */
  async getAcceptanceTokens(ctx: any) {
    try {
      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      const tokens = await wompiApi.getAcceptanceTokens();

      ctx.send({
        success: true,
        data: tokens
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.getAcceptanceTokens:', error);
      ctx.throw(500, 'Error obteniendo tokens de aceptación', { details: error.message });
    }
  },

  /**
   * Crea una fuente de pago
   */
  async createPaymentSource(ctx: any) {
    try {
      const { body } = ctx.request;

      // Validar datos requeridos según el tipo de fuente de pago
      if (!body.type) {
        return ctx.badRequest('Tipo de fuente de pago es requerido');
      }

      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      const paymentSource = await wompiApi.createPaymentSource(body);

      ctx.send({
        success: true,
        data: paymentSource.data,
        message: 'Fuente de pago creada exitosamente'
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.createPaymentSource:', error);
      ctx.throw(500, 'Error creando fuente de pago', { details: error.message });
    }
  },

  /**
   * Prepara los datos necesarios para el widget de Wompi
   */
  async prepareWidget(ctx: any) {
    try {
      const { body } = ctx.request;
      
      // Validar datos requeridos
      if (!body.reference || !body.amountInCents) {
        return ctx.badRequest('Reference y amountInCents son requeridos');
      }

      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      const widgetData = await wompiApi.prepareWidgetData(body);

      ctx.send({
        success: true,
        data: widgetData,
        message: 'Datos del widget preparados exitosamente'
      });

    } catch (error: any) {
      strapi.log.error('Error en transaction-controller.prepareWidget:', error);
      ctx.throw(500, 'Error preparando datos del widget', { details: error.message });
    }
  }

});