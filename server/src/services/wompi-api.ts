import axios from 'axios';
import * as crypto from 'crypto';

export default ({ strapi }: { strapi: any }) => ({
  
  /**
   * Obtiene la configuración del plugin Wompi
   */
  getConfig() {
    return strapi.plugin('wompi-plugin').config;
  },

  /**
   * Obtiene la URL base configurada
   */
  getBaseUrl() {
    const config = this.getConfig();
    return config.baseUrl;
  },

  /**
   * Crea headers de autenticación para las peticiones
   */
  getAuthHeaders(usePrivateKey = false) {
    const config = this.getConfig();
    const key = usePrivateKey ? config.privateKey : config.publicKey;
    
    return {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
    };
  },

  /**
   * Obtiene los tokens de aceptación del merchant
   */
  async getAcceptanceTokens() {
    try {
      const config = this.getConfig();
      const baseUrl = this.getBaseUrl();
      
      const response = await axios.get(
        `${baseUrl}/v1/merchants/${config.publicKey}`,
        {
          headers: this.getAuthHeaders()
        }
      );

      return {
        acceptanceToken: response.data.data.presigned_acceptance.acceptance_token,
        acceptPersonalAuth: response.data.data.presigned_personal_data_auth.acceptance_token,
        permalink: response.data.data.presigned_acceptance.permalink
      };
    } catch (error: any) {
      strapi.log.error('Error obteniendo tokens de aceptación:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Crea una transacción en Wompi
   */
  async createTransaction(transactionData: any) {
    try {
      const config = this.getConfig();
      const baseUrl = this.getBaseUrl();
      const tokens = await this.getAcceptanceTokens();

      const payload = {
        amount_in_cents: transactionData.amount_in_cents,
        currency: config.currency || 'COP',
        customer_email: transactionData.customer_email,
        reference: transactionData.reference,
        acceptance_token: tokens.acceptanceToken,
        accept_personal_auth: tokens.acceptPersonalAuth,
        ...transactionData
      };

      const response = await axios.post(
        `${baseUrl}/v1/transactions`,
        payload,
        {
          headers: this.getAuthHeaders(true) // Usar clave privada
        }
      );

      return response.data;
    } catch (error: any) {
      strapi.log.error('Error creando transacción:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Obtiene el detalle de una transacción
   */
  async getTransaction(transactionId: string) {
    try {
      const baseUrl = this.getBaseUrl();
      
      const response = await axios.get(
        `${baseUrl}/v1/transactions/${transactionId}`,
        {
          headers: this.getAuthHeaders(true)
        }
      );

      return response.data;
    } catch (error: any) {
      strapi.log.error('Error obteniendo transacción:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Crea una fuente de pago (payment source)
   */
  async createPaymentSource(paymentSourceData: any) {
    try {
      const baseUrl = this.getBaseUrl();
      const tokens = await this.getAcceptanceTokens();

      const payload = {
        ...paymentSourceData,
        acceptance_token: tokens.acceptanceToken,
        accept_personal_auth: tokens.acceptPersonalAuth
      };

      const response = await axios.post(
        `${baseUrl}/v1/payment_sources`,
        payload,
        {
          headers: this.getAuthHeaders(true)
        }
      );

      return response.data;
    } catch (error: any) {
      strapi.log.error('Error creando fuente de pago:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Verifica la firma de un webhook
   */
  verifyWebhookSignature(payload: any, signature: string, timestamp: string) {
    const config = this.getConfig();
    if (!config.webhookSecret) {
      strapi.log.warn('Webhook secret no configurado, saltando verificación');
      return true;
    }

    // Crear el string a firmar: timestamp.payload
    const signedPayload = timestamp + '.' + JSON.stringify(payload);
    
    // Crear la firma esperada
    const expectedSignature = crypto
      .createHmac('sha256', config.webhookSecret)
      .update(signedPayload, 'utf8')
      .digest('hex');

    // Comparar firmas
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  },

  /**
   * Convierte pesos colombianos a centavos
   */
  convertToWompiAmount(amount: number) {
    return Math.round(amount * 100);
  },

  /**
   * Convierte centavos de Wompi a pesos colombianos
   */
  convertFromWompiAmount(amountInCents: number) {
    return amountInCents / 100;
  },

  /**
   * Genera la firma de integridad para transacciones
   * @param {string} reference - Referencia única de la transacción
   * @param {number} amountInCents - Monto en centavos
   * @param {string} currency - Moneda (COP)
   * @param {string} expirationTime - Tiempo de expiración (opcional)
   * @returns {string} Firma SHA256
   */
  generateIntegritySignature(reference: string, amountInCents: number, currency = 'COP', expirationTime: string | null = null) {
    const config = this.getConfig();

    if (!config.integritySecret) {
      throw new Error('integritySecret no configurado');
    }

    // Concatenar valores en el orden requerido por Wompi
    let concatenatedText = `${reference}${amountInCents}${currency}`;
    
    // Si hay tiempo de expiración, agregarlo antes del secret
    if (expirationTime) {
      concatenatedText += expirationTime;
    }
    
    concatenatedText += config.integritySecret;

    // Generar hash SHA256
    const signature = crypto
      .createHash('sha256')
      .update(concatenatedText, 'utf8')
      .digest('hex');

    strapi.log.debug('Signature generated for:', { reference, amountInCents, currency, expirationTime });
    
    return signature;
  },

  /**
   * Prepara los datos completos para el widget de Wompi
   * @param {Object} transactionData - Datos de la transacción
   * @returns {Object} Datos listos para el widget
   */
  async prepareWidgetData(transactionData: any) {
    try {
      const config = this.getConfig();
      const tokens = await this.getAcceptanceTokens();
      
      const {
        reference,
        amountInCents,
        currency = 'COP',
        redirectUrl,
        expirationTime,
        customerData,
        shippingAddress,
        taxInCents
      } = transactionData;

      // Generar firma de integridad
      const signature = this.generateIntegritySignature(
        reference,
        amountInCents,
        currency,
        expirationTime
      );

      // Preparar datos del widget
      const widgetData: any = {
        publicKey: config.publicKey,
        currency,
        amountInCents,
        reference,
        signature,
        acceptanceToken: tokens.acceptanceToken,
        acceptPersonalAuth: tokens.acceptPersonalAuth
      };

      // Agregar datos opcionales si están presentes
      if (redirectUrl) widgetData.redirectUrl = redirectUrl;
      if (expirationTime) widgetData.expirationTime = expirationTime;
      if (customerData) widgetData.customerData = customerData;
      if (shippingAddress) widgetData.shippingAddress = shippingAddress;
      if (taxInCents) widgetData.taxInCents = taxInCents;

      return widgetData;
    } catch (error: any) {
      strapi.log.error('Error preparando datos del widget:', error.message);
      throw error;
    }
  }

});