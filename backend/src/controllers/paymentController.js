const hashService = require('../services/hashService');

/**
 * Genera los datos necesarios para el botón de pago Bold
 * Incluye el hash de integridad generado de forma segura
 */
const generatePaymentData = async (req, res) => {
  try {
    const { orderId, amount, currency, description, redirectionUrl, customerData, billingAddress } = req.body;
    
    console.log('Solicitud de datos de pago recibida:', { orderId, amount, currency });
    
    // Validar datos de entrada
    const validatedData = hashService.validatePaymentData({
      orderId,
      amount,
      currency,
      description
    });
    
    // Generar hash de integridad
    const integritySignature = hashService.generateIntegrityHash(
      validatedData.orderId,
      validatedData.amount,
      validatedData.currency
    );
    
    // Preparar respuesta con todos los datos necesarios
    const paymentData = {
      orderId: validatedData.orderId,
      amount: validatedData.amount,
      currency: validatedData.currency,
      integritySignature,
      apiKey: hashService.getApiKey(),
      description: validatedData.description,
      redirectionUrl: redirectionUrl || `${req.protocol}://${req.get('host')}/payment/result`,
      customerData: customerData || null,
      billingAddress: billingAddress || null
    };
    
    console.log('Datos de pago generados exitosamente para orden:', validatedData.orderId);
    
    res.json({
      success: true,
      data: paymentData,
      message: 'Datos de pago generados correctamente'
    });
    
  } catch (error) {
    console.error('Error generando datos de pago:', error);
    
    res.status(400).json({
      success: false,
      error: error.message,
      message: 'Error al generar los datos de pago'
    });
  }
};

/**
 * Genera un ID único para una nueva orden
 */
const generateOrderId = async (req, res) => {
  try {
    const { prefix } = req.body;
    
    const orderId = hashService.generateUniqueOrderId(prefix);
    
    res.json({
      success: true,
      data: { orderId },
      message: 'ID de orden generado correctamente'
    });
    
  } catch (error) {
    console.error('Error generando ID de orden:', error);
    
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Error al generar el ID de orden'
    });
  }
};

/**
 * Endpoint para manejar el resultado del pago (redirect URL)
 */
const handlePaymentResult = async (req, res) => {
  try {
    const { 'bold-order-id': orderId, 'bold-tx-status': txStatus } = req.query;
    
    console.log('Resultado de pago recibido:', { orderId, txStatus });
    
    // Aquí puedes implementar la lógica para actualizar el estado de la orden
    // Por ejemplo, consultar la API de Bold para obtener el estado definitivo
    
    res.json({
      success: true,
      data: {
        orderId,
        status: txStatus,
        message: `Pago ${txStatus === 'approved' ? 'aprobado' : 'procesado'} para la orden ${orderId}`
      }
    });
    
  } catch (error) {
    console.error('Error procesando resultado de pago:', error);
    
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Error al procesar el resultado del pago'
    });
  }
};

/**
 * Valida los datos de pago sin generar el hash (para testing)
 */
const validatePaymentData = async (req, res) => {
  try {
    const validatedData = hashService.validatePaymentData(req.body);
    
    res.json({
      success: true,
      data: validatedData,
      message: 'Datos de pago válidos'
    });
    
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
      message: 'Datos de pago inválidos'
    });
  }
};

module.exports = {
  generatePaymentData,
  generateOrderId,
  handlePaymentResult,
  validatePaymentData
};