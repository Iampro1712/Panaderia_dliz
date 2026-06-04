import { Router } from 'express';

import { getProducts } from '../controllers/product.controller'; 
import { getPedidos, createPedido } from '../controllers/pedido.controller';
import { getClientes } from '../controllers/cliente.controller'; 

export const apiRouter = Router();

// El /? hace que la barra diagonal del final sea opcional
apiRouter.get('/productos/?', getProducts); 
apiRouter.get('/products/?', getProducts); 

apiRouter.get('/pedidos/?', getPedidos);
apiRouter.post('/pedidos/?', createPedido);

apiRouter.get('/clientes/?', getClientes);