// src/services/api.js o un archivo nuevo en src/services/pedidoService.js
import api from './api';

export const crearPedido = async (pedidoData) => {
  // Esta petición enviará el cliente, productos, cantidades, etc.
  const response = await api.post('/pedidos/', pedidoData);
  return response.data;
};