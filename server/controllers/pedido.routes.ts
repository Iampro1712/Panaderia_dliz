import { Router } from 'express';
import { getPedidos, createPedido } from './pedido.controller';

const router = Router();

router.get('/', getPedidos);     // GET http://localhost:8000/pedidos/
router.post('/', createPedido);   // POST http://localhost:8000/pedidos/

export default router;