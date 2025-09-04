const crypto = require('crypto');

class HashService {
  constructor() {
    // Validar que las variables de entorno existan
    if (!process.env.BOLD_SECRET_KEY) {
      throw new Error('BOLD_SECRET_KEY no está configurada en las variables de entorno');
    }
    if (!process.env.BOLD_API_KEY) {
      throw new Error('BOLD_API_KEY no está configurada en las variables de entorno');
    }
    
    this.secretKey = process.env.BOLD_SECRET_KEY;
    this.apiKey = process.env.BOLD_API_KEY;
  }

  /**
   * Genera el hash de integridad para Bold
   * @param {string} orderId - Identificador único de la orden
   * @param {number} amount - Monto de la transacción (sin decimales)
   * @param {string} currency - Divisa (COP o USD)
   * @returns {string} Hash SHA256
   */
  generateIntegrityHash(orderId, amount, currency = 'COP') {
    try {
      // Validar parámetros
      if (!orderId || !amount) {
        throw new Error('orderId y amount son requeridos');
      }

      // Concatenar según documentación Bold: {Identificador}{Monto}{Divisa}{LlaveSecreta}
      const concatenatedString = `${orderId}${amount}${currency}${this.secretKey}`;
      
      console.log('Generando hash para:', { orderId, amount, currency });
      console.log('Cadena concatenada (sin llave secreta):', `${orderId}${amount}${currency}[SECRET_KEY]`);
      
      // Generar hash SHA256
      const hash = crypto.createHash('sha256').update(concatenatedString).digest('hex');
      
      return hash;
    } catch (error) {
      console.error('Error generando hash de integridad:', error);
      throw error;
    }
  }

  /**
   * Genera un ID único para la orden
   * @param {string} prefix - Prefijo para el ID (opcional)
   * @returns {string} ID único
   */
  generateUniqueOrderId(prefix = 'ORD') {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`;
  }

  /**
   * Valida los parámetros de pago
   * @param {object} paymentData - Datos del pago
   * @returns {object} Datos validados
   */
  validatePaymentData(paymentData) {
    const { orderId, amount, currency = 'COP', description } = paymentData;
    
    // Validaciones
    if (!orderId) {
      throw new Error('orderId es requerido');
    }
    
    if (!amount || amount <= 0) {
      throw new Error('amount debe ser mayor a 0');
    }
    
    if (currency !== 'COP' && currency !== 'USD') {
      throw new Error('currency debe ser COP o USD');
    }
    
    // Validar monto mínimo para COP
    if (currency === 'COP' && amount < 1000) {
      throw new Error('El monto mínimo para COP es 1000');
    }
    
    // Validar longitud del orderId
    if (orderId.length > 60) {
      throw new Error('orderId no puede tener más de 60 caracteres');
    }
    
    // Validar caracteres permitidos en orderId
    const validOrderIdRegex = /^[a-zA-Z0-9_-]+$/;
    if (!validOrderIdRegex.test(orderId)) {
      throw new Error('orderId solo puede contener letras, números, guiones y guiones bajos');
    }
    
    return {
      orderId,
      amount: parseInt(amount),
      currency,
      description: description || `Pago orden ${orderId}`
    };
  }

  /**
   * Obtiene la llave pública (API Key)
   * @returns {string} API Key
   */
  getApiKey() {
    return this.apiKey;
  }
}

module.exports = new HashService();