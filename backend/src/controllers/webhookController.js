const OrderModel = require('../models/orderModel');
const crypto = require('crypto');
const base64 = require('base-64');
const express = require('express');
require('dotenv').config();
const app = express();

// 🔁 Lógica reutilizable (sin Express)
const performPaymentUpdate = async (req, res) => {
    try {
        const { orderId, type } = req.body;

        const validStates = ['SALE_APPROVED', 'SALE_REJECTED', 'VOID_APPROVED', 'VOID_REJECTED'];
        if (!validStates.includes(type)) {
        return res.status(400).json({ success: false, message: 'Estado inválido' });
        }

        const updated = await OrderModel.updatePaymentState(orderId, type);
        if (!updated) {
        return res.status(404).json({ success: false, message: 'Orden no encontrada' });
        }

        return res.json({ success: true, message: 'Estado actualizado correctamente' });

    } catch (error) {
        console.error('Error en performPaymentUpdate:', error);
        return res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
};

// Función para actualizar el estado del pago
const updatePaymentStatus = async (orderId, type, res) => {
    try {
        const validStates = ['SALE_APPROVED', 'SALE_REJECTED', 'VOID_APPROVED', 'VOID_REJECTED'];
        console.log(`🔄 Validando estado: ${type}`);

        console.log(`🔄 Validando estado: ${type}`);

        if (!validStates.includes(type)) {
            console.log('🚫 Estado inválido recibido');
            console.log('🚫 Estado inválido recibido');
            return res.status(400).json({
                success: false,
                message: 'Estado inválido'
            });
        }

        const updated = await OrderModel.updatePaymentState(orderId, type);

        if (!updated) {
            console.log(`❌ Orden no encontrada con ID: ${orderId}`);
            return res.status(404).json({
                success: false,
                message: 'Orden no encontrada'
            });
        }

        console.log(`✅ Estado del pago actualizado para la orden ${orderId} a ${type}`);
        res.json({
            success: true,
            message: 'Estado del pago actualizado exitosamente'
        });
    } catch (error) {
        console.error('💥 Error actualizando el estado del pago:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const handleBoldWebhook = async (req, res) => {
    try {
        console.log('📬 Webhook recibido');
        const receivedSignature = req.headers['x-bold-signature'];

        if (!receivedSignature) {
            console.warn('⚠️ Falta la firma (x-bold-signature)');
            return res.status(400).json({ message: 'Falta la firma (x-bold-signature)' });
        }

        // Convierte el buffer raw a base64 usando método nativo Node
        const encoded = base64.encode(req.body.toString('utf8'));

        //Producción
        const secretKey = process.env.BOLD_SECRET_KEY;
        // Pruebas
        //const secretKey = '';

        const hashed = crypto
            .createHmac('sha256', secretKey)
            .update(encoded)
            .digest('hex');

        // timingSafeEqual solo si buffers tienen mismo tamaño
        const isValidRequest = crypto.timingSafeEqual(Buffer.from(hashed), Buffer.from(receivedSignature));
        console.log('encoded:', encoded);
        console.log('hashed:', hashed);
        console.log('receivedSignature:', receivedSignature);

        if (isValidRequest) {
            console.log('Firma válida');
            // Ahora parseamos el JSON (buffer -> utf8 string -> JSON)
            const parsedBody = JSON.parse(req.body.toString('utf8'));
            const { type, data } = parsedBody;

            if (!type || !data?.metadata?.reference) {
                console.warn('⚠️ Faltan datos requeridos (type o reference)');
                return res.status(400).json({ error: 'Faltan datos requeridos (type o reference)' });
            }

            const orderId = data.metadata.reference;
            console.log(`📦 Procesando orden ID: ${orderId}, tipo de evento: ${type}`);

            await updatePaymentStatus(orderId, type, res);
        } else {
            console.warn('❌ Firma inválida');
            return res.status(400).json({ message: 'Invalid signature' });
        }
    } catch (err) {
        console.error('💣 Error procesando webhook:', err);
    }
};

module.exports = {
    updatePaymentStatus,
    handleBoldWebhook,
    performPaymentUpdate
};
