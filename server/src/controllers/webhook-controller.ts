export default ({ strapi }: { strapi: any }) => ({

  /**
   * Maneja los webhooks de Wompi
   */
  async handleWebhook(ctx: any) {
    try {
      const { body, headers } = ctx.request;
      const signature = headers['x-signature'];
      const timestamp = headers['x-timestamp'];

      // Verificar la firma del webhook si está configurada
      const wompiApi = strapi.plugin('wompi-plugin').service('wompi-api');
      
      if (signature && timestamp) {
        const isValidSignature = wompiApi.verifyWebhookSignature(body, signature, timestamp);
        
        if (!isValidSignature) {
          strapi.log.warn('Webhook signature inválida');
          return ctx.unauthorized('Firma del webhook inválida');
        }
      }

      // Log del evento recibido
      strapi.log.info('Webhook recibido de Wompi:', {
        event: body.event,
        data: body.data?.id
      });

      // Procesar el webhook según el tipo de evento
      const transactionService = strapi.plugin('wompi-plugin').service('transaction-service');
      
      switch (body.event) {
        case 'transaction.updated':
          await transactionService.updateTransactionFromWebhook(body);
          break;
        
        case 'payment.approved':
        case 'payment.declined':
        case 'payment.pending':
          await transactionService.updateTransactionFromWebhook(body);
          break;
        
        default:
          strapi.log.info(`Evento de webhook no manejado: ${body.event}`);
      }

      // Responder con éxito a Wompi
      ctx.send({ 
        success: true,
        message: 'Webhook procesado exitosamente' 
      });

    } catch (error: any) {
      strapi.log.error('Error procesando webhook de Wompi:', error);
      ctx.throw(500, 'Error procesando webhook', { details: error.message });
    }
  }

});