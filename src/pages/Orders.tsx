import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ShoppingBasket, ChevronRight, Search, X, ReceiptText, AlertTriangle, Loader2 } from 'lucide-react';
import { ToastContainer, useToast } from '../components/ui/Toast';

export const Orders = () => {
  const { toasts, show: showToast, remove: removeToast } = useToast();

  // --- ESTADOS DE DATOS REALES DE LA API ---
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  
  // Estados de control de UI
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingScreen, setLoadingScreen] = useState(true);
  const [errorPedido, setErrorPedido] = useState<string | null>(null);
  
  // Estados para el formulario de venta
  const [selectedCliente, setSelectedCliente] = useState('');
  const [selectedProducto, setSelectedProducto] = useState('');
  const [cantidad, setCantidad] = useState(1);

  // --- PETICIÓN DE DATOS EN PARALELO ---
  const cargarDatosPagina = async () => {
    try {
      setLoadingScreen(true);
      // Apuntamos al puerto 3001 e incluimos /api/
      const [resPedidos, resClientes, resProductos] = await Promise.all([
        fetch('http://localhost:3000/api/pedidos'),
        fetch('http://localhost:3000/api/clientes'),
        fetch('http://localhost:3000/api/productos')
      ]);

      if (!resPedidos.ok || !resClientes.ok || !resProductos.ok) {
        throw new Error("Error al conectar con una o más fuentes de datos.");
      }

      setPedidos(await resPedidos.json());
      setClientes(await resClientes.json());
      setProductos(await resProductos.json());
    } catch (error) {
      console.error("Error de conexión:", error);
    } finally {
      setLoadingScreen(false);
    }
  };

  useEffect(() => {
    cargarDatosPagina();
  }, []);

  // --- FUNCIÓN PARA PROCESAR LA CREACIÓN ---
  // --- FUNCIÓN PARA PROCESAR LA CREACIÓN ---
  const handleGuardarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const idClienteFinal = parseInt(selectedCliente, 10);
    const idProductoFinal = parseInt(selectedProducto, 10);
    const cantidadFinal = parseInt(cantidad.toString(), 10);

    if (isNaN(idClienteFinal) || isNaN(idProductoFinal) || isNaN(cantidadFinal) || cantidadFinal <= 0) {
      setErrorPedido("Por favor, selecciona un cliente, un producto y una cantidad válida.");
      return;
    }

    setLoading(true);
    setErrorPedido(null);

    // Buscamos el producto seleccionado para obtener su precio real para el detalle
    const prodSeleccionado: any = productos.find((p: any) => (p.id_producto ?? p.IdProducto ?? p.id) === idProductoFinal);
    const precioUnitario = prodSeleccionado ? (prodSeleccionado.precio_unit ?? prodSeleccionado.precio ?? prodSeleccionado.Precio ?? 0) : 0;
    const totalCalculado = precioUnitario * cantidadFinal;

    try {
      // Estructuramos el JSON exactamente como lo pide schemas.PedidoCreate
      const pedidoPayload = {
        id_cliente: idClienteFinal,
        total: totalCalculado,
        detalles: [
          {
            id_producto: idProductoFinal,
            cantidad: cantidadFinal,
            precio_unit: precioUnitario
          }
        ]
      };

      // Cambia el puerto aquí al de tu backend (3000 o 3001 según corresponda)
      const response = await fetch('http://localhost:3000/api/pedidos/', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(pedidoPayload),
      });

      const resText = await response.text();
      const data = resText ? JSON.parse(resText) : {};

      if (!response.ok) {
        // Al lanzar el Error aquí, capturamos el detail provisto por FastAPI
        throw new Error(data.detail || data.message || `Error del servidor (${response.status})`);
      }

      setIsCreateModalOpen(false);
      setSelectedCliente('');
      setSelectedProducto('');
      setCantidad(1);

      await cargarDatosPagina();
      showToast("¡Pedido registrado exitosamente!");

    } catch (error: any) {
      console.error("Error capturado por el Frontend:", error);
      // Aquí se inyectará el mensaje del TRIGGER mapeado por Python
      setErrorPedido(error.message); 
    } finally {
      setLoading(false);
    }
  };

  // Filtrado reactivo en base a los datos de la DB con soporte a múltiples nomenclaturas
  const filteredOrders = pedidos.filter((pedido: any) => {
    const idPedidoStr = (pedido.id_pedido ?? pedido.IdFactura ?? '').toString();
    const idClienteActual = pedido.id_cliente ?? pedido.IdCliente;
    
    const cliente = clientes.find((c: any) => (c.id_cliente ?? c.IdCliente) === idClienteActual);
    const nombreCliente = cliente?.nombre || 'Venta General';
    
    return (
      idPedidoStr.includes(searchTerm) ||
      nombreCliente.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  if (loadingScreen) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="animate-spin text-bakery-gold" size={48} />
      </div>
    );
  }

  return (
    <div className="p-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold dark:text-bakery-wheat">Historial de Pedidos</h1>
          <p className="text-stone-500 dark:text-dark-muted">Seguimiento de ventas y facturación en tiempo real.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por ID o cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-dark-card dark:text-bakery-wheat dark:placeholder-dark-muted border border-bakery-wheat dark:border-dark-border rounded-xl focus:outline-none w-full md:w-64"
            />
          </div>
          <button onClick={() => setIsCreateModalOpen(true)} className="bg-bakery-brown text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-bakery-brown/90 shadow-lg shadow-bakery-brown/20 transition-all whitespace-nowrap">
            <ShoppingBasket size={18} /> Nuevo Pedido
          </button>
        </div>
      </div>

      {/* Tabla Dinámica */}
      <div className="bg-white dark:bg-dark-card rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 dark:bg-dark-surface border-b border-stone-100 dark:border-dark-border">
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider">ID Factura</th>
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider">Fecha</th>
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider">Total</th>
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider">Estado</th>
                <th className="px-6 py-4 text-xs uppercase font-bold text-stone-400 tracking-wider text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50 dark:divide-dark-border">
              {filteredOrders.map((pedido: any) => {
                const idPedidoActual = pedido.id_pedido ?? pedido.IdFactura;
                const idClienteActual = pedido.id_cliente ?? pedido.IdCliente;
                const fechaActual = pedido.fecha_pedido ?? pedido.Fecha;
                const totalActual = pedido.total ?? pedido.Total;

                const cliente: any = clientes.find((c: any) => (c.id_cliente ?? c.IdCliente) === idClienteActual);

                return (
                  <tr key={idPedidoActual} className="hover:bg-bakery-cream/50 dark:hover:bg-dark-surface/50 transition-colors">
                    <td className="px-6 py-4"><span className="font-bold text-bakery-gold">#{idPedidoActual}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-dark-border flex items-center justify-center text-xs font-bold dark:text-bakery-wheat">
                          {cliente?.nombre?.charAt(0) || 'G'}
                        </div>
                        <span className="font-medium text-sm dark:text-bakery-wheat">{cliente?.nombre || 'Venta General'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-stone-500 dark:text-dark-muted">
                        {fechaActual ? new Date(fechaActual).toLocaleString() : '---'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-bakery-brown dark:text-bakery-wheat">
                        ${Number(totalActual ?? 0).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-600">Completado</span></td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setSelectedOrder(pedido)} className="text-stone-400 hover:text-bakery-brown dark:hover:text-bakery-gold flex items-center gap-1 text-xs font-bold uppercase ml-auto transition-colors">
                        Detalle <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE NUEVO PEDIDO */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-dark-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-stone-100 dark:border-dark-border flex items-center justify-between bg-bakery-brown text-white">
                <div className="flex items-center gap-2">
                  <ShoppingBasket size={22} />
                  <h3 className="text-lg font-bold">Registrar Nueva Venta</h3>
                </div>
                <X size={22} className="cursor-pointer" onClick={() => { setIsCreateModalOpen(false); setErrorPedido(null); }} />
              </div>

              <form onSubmit={handleGuardarPedido} className="p-6 space-y-4">
                {errorPedido && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-xl text-xs font-semibold flex items-start gap-2.5">
                    <AlertTriangle size={18} className="shrink-0 text-rose-500 mt-0.5" />
                    <span>{errorPedido}</span>
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-dark-muted mb-1.5">Cliente</label>
                  <select value={selectedCliente} onChange={(e) => setSelectedCliente(e.target.value)} className="w-full border dark:border-dark-border p-2.5 rounded-xl bg-stone-50 dark:bg-dark-surface dark:text-bakery-wheat text-sm focus:outline-none">
                    <option value="">Seleccione un cliente...</option>
                    {clientes.map((c: any) => {
                      const idCl = c.id_cliente ?? c.IdCliente ?? c.id;
                      return (
                        <option key={idCl} value={idCl}>{c.nombre ?? c.Nombre}</option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-dark-muted mb-1.5">Producto a Vender</label>
                  <select value={selectedProducto} onChange={(e) => setSelectedProducto(e.target.value)} className="w-full border dark:border-dark-border p-2.5 rounded-xl bg-stone-50 dark:bg-dark-surface dark:text-bakery-wheat text-sm focus:outline-none">
                    <option value="">Seleccione un producto...</option>
                    {productos.map((p: any) => {
                      const idProd = p.id_producto ?? p.IdProducto ?? p.id;
                      const precioProd = p.precio_unit ?? p.precio ?? p.Precio ?? 0;
                      return (
                        <option key={idProd} value={idProd}>
                          {(p.nombre ?? p.Nombre)} (${Number(precioProd).toFixed(2)})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-dark-muted mb-1.5">Cantidad</label>
                  <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} className="w-full border dark:border-dark-border p-2.5 rounded-xl bg-stone-50 dark:bg-dark-surface dark:text-bakery-wheat text-sm focus:outline-none" />
                </div>

                <div className="flex gap-3 pt-4 border-t border-stone-100 dark:border-dark-border">
                  <button type="button" onClick={() => { setIsCreateModalOpen(false); setErrorPedido(null); }} className="flex-1 border dark:border-dark-border p-3 rounded-xl text-stone-600 dark:text-dark-muted font-bold hover:bg-stone-50 dark:hover:bg-dark-surface text-sm">Cancelar</button>
                  <button type="submit" disabled={loading} className="flex-1 bg-bakery-brown text-white p-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : "Confirmar Venta"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DETALLE */}
      <AnimatePresence>
        {selectedOrder && (() => {
          const idPedSel = selectedOrder.id_pedido ?? selectedOrder.IdFactura;
          const idClSel = selectedOrder.id_cliente ?? selectedOrder.IdCliente;
          const fechaSel = selectedOrder.fecha_pedido ?? selectedOrder.Fecha;
          const totalSel = selectedOrder.total ?? selectedOrder.Total;
          const detallesSel: any[] = selectedOrder.detalles ?? [];
          const clienteEncontrado: any = clientes.find((c: any) => (c.id_cliente ?? c.IdCliente) === idClSel);
          const fechaObj = fechaSel ? new Date(fechaSel) : null;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-dark-card w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
              >
                {/* Header */}
                <div className="p-5 flex items-center justify-between bg-bakery-brown text-white shrink-0">
                  <div className="flex items-center gap-2">
                    <ReceiptText size={22} />
                    <h3 className="text-lg font-bold">Pedido #{idPedSel}</h3>
                  </div>
                  <X size={22} className="cursor-pointer opacity-80 hover:opacity-100" onClick={() => setSelectedOrder(null)} />
                </div>

                {/* Info cliente + fecha */}
                <div className="px-6 py-4 grid grid-cols-2 gap-4 border-b border-stone-100 dark:border-dark-border bg-stone-50 dark:bg-dark-surface shrink-0">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-0.5">Cliente</p>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-bakery-brown/10 dark:bg-dark-border flex items-center justify-center text-xs font-bold text-bakery-brown dark:text-bakery-wheat">
                        {clienteEncontrado?.nombre?.charAt(0) ?? 'G'}
                      </div>
                      <span className="font-semibold text-sm text-stone-800 dark:text-bakery-wheat">{clienteEncontrado?.nombre ?? 'Venta General'}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-0.5">Fecha y hora</p>
                    {fechaObj ? (
                      <>
                        <p className="font-semibold text-sm text-stone-800 dark:text-bakery-wheat">{fechaObj.toLocaleDateString('es-VE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                        <p className="text-xs text-stone-400 dark:text-dark-muted">{fechaObj.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}</p>
                      </>
                    ) : <p className="text-sm text-stone-400">---</p>}
                  </div>
                </div>

                {/* Tabla de productos */}
                <div className="overflow-y-auto flex-1">
                  {detallesSel.length === 0 ? (
                    <p className="text-center text-stone-400 dark:text-dark-muted text-sm py-8">Sin detalles registrados</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-stone-50 dark:bg-dark-surface border-b border-stone-100 dark:border-dark-border">
                          <th className="px-6 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-stone-400">Producto</th>
                          <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-stone-400">Cant.</th>
                          <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-stone-400">Precio u.</th>
                          <th className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-stone-400">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-50 dark:divide-dark-border">
                        {detallesSel.map((det: any, idx: number) => {
                          const nombre = det.nombre_producto ?? productos.find((p: any) => p.id_producto === det.id_producto)?.nombre ?? `Producto #${det.id_producto}`;
                          const precioU = Number(det.precio_unit ?? 0);
                          const cant = Number(det.cantidad ?? 0);
                          const subtotal = Number(det.subtotal ?? precioU * cant);
                          return (
                            <tr key={idx} className="hover:bg-bakery-cream/40 dark:hover:bg-dark-surface/50 transition-colors">
                              <td className="px-6 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-7 h-7 rounded-lg bg-bakery-gold/10 flex items-center justify-center shrink-0">
                                    <ShoppingBasket size={13} className="text-bakery-gold" />
                                  </div>
                                  <span className="font-medium text-stone-800 dark:text-bakery-wheat">{nombre}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-center">
                                <span className="inline-block bg-stone-100 dark:bg-dark-border text-stone-600 dark:text-bakery-wheat rounded-lg px-2.5 py-0.5 font-bold text-xs">{cant}</span>
                              </td>
                              <td className="px-4 py-3.5 text-right text-stone-500 dark:text-dark-muted">${precioU.toFixed(2)}</td>
                              <td className="px-6 py-3.5 text-right font-bold text-bakery-brown dark:text-bakery-wheat">${subtotal.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Footer total + botón */}
                <div className="px-6 py-4 border-t border-bakery-wheat dark:border-dark-border bg-stone-50 dark:bg-dark-surface shrink-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Productos</p>
                      <p className="text-sm text-stone-600 dark:text-dark-muted font-medium">{detallesSel.length} línea{detallesSel.length !== 1 ? 's' : ''} · {detallesSel.reduce((a: number, d: any) => a + Number(d.cantidad ?? 0), 0)} unidades</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">Total pagado</p>
                      <p className="text-2xl font-bold text-bakery-gold">${Number(totalSel ?? 0).toFixed(2)}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} className="w-full py-2.5 bg-bakery-brown text-white font-bold rounded-xl text-sm hover:bg-bakery-brown/90 transition-colors">
                    Cerrar
                  </button>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};