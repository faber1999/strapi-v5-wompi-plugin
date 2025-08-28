export default ({ strapi }: { strapi: any }) => ({

  /**
   * Procesa una transacción completa de Wompi
   */
  async processTransaction(orderData: any) {
    try {
      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      
      // Preparar datos de la transacción
      const transactionData = {
        amount_in_cents: wompiApi.convertToWompiAmount(orderData.amount),
        customer_email: orderData.customerEmail,
        reference: orderData.reference || `order_${Date.now()}`,
        payment_method: orderData.paymentMethod || {},
        redirect_url: orderData.redirectUrl,
        customer_data: orderData.customerData || {}
      };

      // Crear la transacción en Wompi
      const transaction = await wompiApi.createTransaction(transactionData);
      
      // Guardar la transacción en la base de datos local si existe el content type
      if (strapi.contentTypes['plugin::wompi-plugin.transaction']) {
        await strapi.entityService.create('plugin::wompi-plugin.transaction', {
          data: {
            wompiTransactionId: transaction.data.id,
            reference: transactionData.reference,
            amount: orderData.amount,
            currency: 'COP',
            status: transaction.data.status,
            customerEmail: orderData.customerEmail,
            rawWompiResponse: transaction.data
          }
        });
      }

      return transaction;
    } catch (error: any) {
      strapi.log.error('Error procesando transacción:', error);
      throw error;
    }
  },

  /**
   * Actualiza el estado de una transacción basado en un webhook
   */
  async updateTransactionFromWebhook(webhookData: any) {
    try {
      const transactionId = webhookData.data?.transaction?.id;
      if (!transactionId) {
        throw new Error('ID de transacción no encontrado en el webhook');
      }

      // Obtener datos actualizados de la transacción desde Wompi
      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      const updatedTransaction = await wompiApi.getTransaction(transactionId);

      // Actualizar en base de datos local si existe el content type
      if (strapi.contentTypes['plugin::wompi-plugin.transaction']) {
        const localTransaction = await strapi.entityService.findMany('plugin::wompi-plugin.transaction', {
          filters: {
            wompiTransactionId: transactionId
          }
        });

        if (localTransaction.length > 0) {
          await strapi.entityService.update('plugin::wompi-plugin.transaction', localTransaction[0].id, {
            data: {
              status: updatedTransaction.data.status,
              rawWompiResponse: updatedTransaction.data
            }
          });
        }
      }

      // Emitir evento para que otros plugins puedan reaccionar
      await strapi.plugin('wompi-plugin').service('transaction-service').emitTransactionEvent(
        'transaction.updated',
        {
          transactionId,
          status: updatedTransaction.data.status,
          transaction: updatedTransaction.data
        }
      );

      return updatedTransaction;
    } catch (error: any) {
      strapi.log.error('Error actualizando transacción desde webhook:', error);
      throw error;
    }
  },

  /**
   * Emite eventos de transacción para que otros servicios puedan reaccionar
   */
  async emitTransactionEvent(eventName: string, eventData: any) {
    try {
      // Usar el sistema de eventos de Strapi si está disponible
      if (strapi.eventHub) {
        strapi.eventHub.emit(`wompi-plugin.${eventName}`, eventData);
      }
      
      strapi.log.info(`Evento Wompi emitido: ${eventName}`, eventData);
    } catch (error: any) {
      strapi.log.error('Error emitiendo evento de transacción:', error);
    }
  },

  /**
   * Obtiene el historial de transacciones de un usuario
   */
  async getUserTransactions(customerEmail: string, options: any = {}) {
    try {
      if (!strapi.contentTypes['plugin::wompi-plugin.transaction']) {
        throw new Error('Content type de transacciones Wompi no está disponible');
      }

      const { page = 1, pageSize = 25, status } = options;
      
      const filters: any = {
        customerEmail
      };
      
      if (status) {
        filters.status = status;
      }

      const transactions = await strapi.entityService.findMany('plugin::wompi-plugin.transaction', {
        filters,
        sort: { createdAt: 'desc' },
        populate: '*',
        pagination: {
          page,
          pageSize
        }
      });

      return transactions;
    } catch (error: any) {
      strapi.log.error('Error obteniendo transacciones del usuario:', error);
      throw error;
    }
  }

});