import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Edit2, MapPin, Phone, Search, X, UserPlus, ShoppingBag, History, CheckCircle, Clock } from 'lucide-react';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { ConfirmModal } from '../components/ui/ConfirmModal';

// Tipado estricto alineado con tu esquema de Pydantic en minúsculas
interface Cliente {
  id_cliente: number;
  nombre: string;
  direccion?: string;
  telefono?: string;
}

// Interfaces adicionales para el tipado de pedidos y sus líneas de detalle
interface DetallePedido {
  id_producto: number;
  nombre?: string;
  cantidad: number;
  precio_unit: number;
}

interface Pedido {
  id_pedido: number;
  id_cliente: number;
  fecha_pedido?: string;
  total: number;
  estado: string;
  detalles: DetallePedido[];
}

// Sincronizado exactamente con la tabla Producto de tu base de datos
const MOCK_PRODUCTOS = [
  { id_producto: 1, nombre: "Pan hamburguesa 10U pequeña", precio_unit: 60.00 },
  { id_producto: 2, nombre: "Pan hamburguesa 4U mediana", precio_unit: 45.00 },
  { id_producto: 3, nombre: "Pan hamburguesa 4U mega", precio_unit: 60.00 },
  { id_producto: 4, nombre: "Pan hotdog 5U jumbo", precio_unit: 45.00 },
  { id_producto: 5, nombre: "Pan hotdog 10U mediano", precio_unit: 60.00 }
];

export const Clients = () => {
  const { toasts, show: showToast, remove: removeToast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState<{ id: number; nombre: string } | null>(null);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estado para capturar si estamos editando un cliente o creando uno nuevo
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);

  // Estados independientes para controlar cada input del formulario
  const [nombreForm, setNombreForm] = useState('');
  const [telefonoForm, setTelefonoForm] = useState('');
  const [direccionForm, setDireccionForm] = useState('');

  // --- NUEVOS ESTADOS NUEVOS PARA PASAR PEDIDOS E HISTORIAL ---
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [pedidoAEditarId, setPedidoAEditarId] = useState<number | null>(null);
  const [itemsPedido, setItemsPedido] = useState<DetallePedido[]>([]);

  // Simulación de persistencia relacional local para los pedidos
  const [pedidos, setPedidos] = useState<Pedido[]>([
    {
      id_pedido: 101,
      id_cliente: 1,
      fecha_pedido: new Date().toLocaleString(),
      total: 165.00,
      estado: "Pendiente",
      detalles: [
        { id_producto: 1, nombre: "Pan hamburguesa 10U pequeña", cantidad: 2, precio_unit: 60.00 },
        { id_producto: 2, nombre: "Pan hamburguesa 4U mediana", cantidad: 1, precio_unit: 45.00 }
      ]
    }
  ]);

  // 1. Cargar la lista de clientes desde la API al montar el componente
  const cargarClientes = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/clientes/');
      if (response.ok) {
        const data = await response.json();
        setClientes(data);
      }
    } catch (error) {
      console.error("Error al obtener los clientes de la API:", error);
    }
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  // 2. Preparar el formulario con los datos del cliente a modificar
  const handleEditClick = (cliente: Cliente) => {
    setEditingCliente(cliente);
    setNombreForm(cliente.nombre);
    setTelefonoForm(cliente.telefono || '');
    setDireccionForm(cliente.direccion || '');
    setIsModalOpen(true);
  };

  // 3. Limpiar los campos y resetear el modal
  const cerrarModal = () => {
    setIsModalOpen(false);
    setEditingCliente(null);
    setNombreForm('');
    setTelefonoForm('');
    setDireccionForm('');
  };

  // 4. Enviar los datos del formulario a la API (POST para agregar / PUT para modificar)
  const handleGuardarCliente = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = editingCliente 
      ? `http://127.0.0.1:8000/clientes/${editingCliente.id_cliente}`
      : 'http://127.0.0.1:8000/clientes/';

    const method = editingCliente ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        // Enviamos las claves exactamente en minúsculas como lo espera tu Pydantic
        body: JSON.stringify({
          nombre: nombreForm,
          telefono: telefonoForm || null,
          direccion: direccionForm || null
        })
      });

      if (response.ok) {
        cerrarModal();
        cargarClientes();
        showToast(editingCliente ? "Cliente actualizado correctamente." : "Cliente registrado exitosamente.");
      } else {
        const errorData = await response.json();
        console.error("Detalle del error de validación:", errorData);
        showToast("Ocurrió un error al procesar la solicitud.", "error");
      }
    } catch (error) {
      console.error("Error en la petición de red:", error);
    }
  };

  // 5. Eliminar un cliente mediante su id_cliente
  const handleEliminarCliente = (id_cliente: number, nombreCliente: string) => {
    setConfirmDelete({ id: id_cliente, nombre: nombreCliente });
  };

  const confirmarEliminarCliente = async () => {
    if (!confirmDelete) return;
    setConfirmDelete(null);
    try {
      const response = await fetch(`http://127.0.0.1:8000/clientes/${confirmDelete.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        cargarClientes();
        showToast("Cliente eliminado correctamente.");
      } else {
        showToast("No se pudo eliminar el cliente.", "error");
      }
    } catch (error) {
      console.error("Error al conectar con la ruta de eliminación:", error);
    }
  };

  // --- NUEVAS FUNCIONES DE LOGICA INTERACTIVA PARA EL PANEL DE COMPRAS ---
  const abrirNuevoPedido = (cliente: Cliente) => {
    setSelectedClient(cliente);
    setIsEditingOrder(false);
    setItemsPedido([{ id_producto: MOCK_PRODUCTOS[0].id_producto, cantidad: 1, precio_unit: MOCK_PRODUCTOS[0].precio_unit }]);
    setIsOrderOpen(true);
  };

  const abrirEditarPedido = (pedido: Pedido) => {
    setPedidoAEditarId(pedido.id_pedido);
    setIsEditingOrder(true);
    const detallesFormateados = pedido.detalles.map((d) => ({
      id_producto: d.id_producto,
      cantidad: d.cantidad,
      precio_unit: d.precio_unit
    }));
    setItemsPedido(detallesFormateados);
    setIsHistoryOpen(false); 
    setIsOrderOpen(true);
  };

  const agregarLineaProducto = () => {
    setItemsPedido([...itemsPedido, { id_producto: MOCK_PRODUCTOS[0].id_producto, cantidad: 1, precio_unit: MOCK_PRODUCTOS[0].precio_unit }]);
  };

  const eliminarLineaProducto = (index: number) => {
    setItemsPedido(itemsPedido.filter((_, i) => i !== index));
  };

  const manejarCambioProducto = (index: number, idProd: number) => {
    const prod = MOCK_PRODUCTOS.find(p => p.id_producto === idProd);
    const nuevosItems = [...itemsPedido];
    nuevosItems[index].id_producto = idProd;
    nuevosItems[index].precio_unit = prod ? prod.precio_unit : 0;
    setItemsPedido(nuevosItems);
  };

  const manejarCambioCantidad = (index: number, cant: number) => {
    const nuevosItems = [...itemsPedido];
    nuevosItems[index].cantidad = Math.max(1, cant);
    setItemsPedido(nuevosItems);
  };

  const calcularTotalPedido = () => {
    return itemsPedido.reduce((acc, item) => acc + (item.cantidad * item.precio_unit), 0);
  };

  const guardarPedido = (e: React.FormEvent) => {
    e.preventDefault();
    const totalCalculado = calcularTotalPedido();

    if (isEditingOrder) {
      setPedidos(pedidos.map(p => p.id_pedido === pedidoAEditarId ? {
        ...p,
        total: totalCalculado,
        detalles: itemsPedido.map(item => ({
          ...item,
          nombre: MOCK_PRODUCTOS.find(mp => mp.id_producto === item.id_producto)?.nombre
        }))
      } : p));
      showToast('Pedido modificado correctamente.');
    } else {
      const nuevoPedido: Pedido = {
        id_pedido: Math.floor(Math.random() * 9000) + 1000,
        id_cliente: selectedClient ? selectedClient.id_cliente : 0,
        fecha_pedido: new Date().toLocaleString(),
        total: totalCalculado,
        estado: "Pendiente",
        detalles: itemsPedido.map(item => ({
          ...item,
          nombre: MOCK_PRODUCTOS.find(mp => mp.id_producto === item.id_producto)?.nombre
        }))
      };
      setPedidos([nuevoPedido, ...pedidos]);
      showToast('Nuevo pedido guardado en la lista de Pendientes.');
    }
    setIsOrderOpen(false);
  };

  const cambiarAEntregado = (id: number) => {
    setPedidos(pedidos.map(p => p.id_pedido === id ? { ...p, estado: "Entregado" } : p));
  };

  // Filtrado reactivo en memoria sobre la propiedad "nombre" o "telefono" (en minúsculas)
  const filteredClients = clientes.filter(cliente =>
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (cliente.telefono && cliente.telefono.includes(searchTerm))
  );

  return (
    <div className="p-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <ConfirmModal
        open={!!confirmDelete}
        title="Eliminar Cliente"
        message={confirmDelete ? `¿Estás seguro de que deseas eliminar al cliente "${confirmDelete.nombre}"? Esta acción no se puede deshacer.` : ''}
        confirmLabel="Sí, eliminar"
        onConfirm={confirmarEliminarCliente}
        onCancel={() => setConfirmDelete(null)}
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold dark:text-bakery-wheat">Clientes Registrados</h1>
          <p className="text-stone-500 dark:text-dark-muted">Base de datos de fidelidad y contacto.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input
              type="text"
              placeholder="Buscar cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-dark-card dark:text-bakery-wheat dark:placeholder-dark-muted border border-bakery-wheat dark:border-dark-border rounded-xl focus:outline-none focus:ring-2 focus:ring-bakery-gold/20 w-full md:w-64"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all whitespace-nowrap cursor-pointer"
          >
            <Plus size={18} />
            Registrar Cliente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((cliente) => (
          <motion.div
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key={cliente.id_cliente}
            className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-bakery-wheat dark:bg-dark-border flex items-center justify-center text-bakery-gold text-lg font-bold">
                {cliente.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleEditClick(cliente)}
                  className="p-2 hover:bg-stone-100 dark:hover:bg-dark-surface rounded-lg text-amber-600 transition-colors cursor-pointer"
                  title="Editar Cliente"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleEliminarCliente(cliente.id_cliente, cliente.nombre)}
                  className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg text-rose-600 transition-colors cursor-pointer"
                  title="Eliminar Cliente"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3 className="font-bold text-lg mb-1 text-stone-800 dark:text-bakery-wheat">{cliente.nombre}</h3>
            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 text-stone-500 dark:text-dark-muted text-sm">
                <MapPin size={14} className="flex-shrink-0" />
                <span className="truncate">{cliente.direccion || "Sin dirección registrada"}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-500 dark:text-dark-muted text-sm">
                <Phone size={14} className="flex-shrink-0" />
                <span>{cliente.telefono || "Sin teléfono"}</span>
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <button
                onClick={() => { setSelectedClient(cliente); setIsHistoryOpen(true); }}
                className="flex-1 py-2 rounded-lg bg-stone-100 dark:bg-dark-surface text-stone-600 dark:text-dark-muted text-xs font-bold uppercase hover:bg-stone-200 dark:hover:bg-dark-border transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <History size={13} /> Historial
              </button>
              <button
                onClick={() => abrirNuevoPedido(cliente)}
                className="flex-1 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 text-xs font-bold uppercase hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <Plus size={13} /> Nuevo Pedido
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal para Registrar / Editar Cliente */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className={`p-6 border-b border-stone-100 dark:border-dark-border flex items-center justify-between text-white ${editingCliente ? 'bg-amber-600' : 'bg-emerald-600'}`}>
                <div className="flex items-center gap-2">
                  <UserPlus size={24} />
                  <h3 className="text-xl font-bold">
                    {editingCliente ? 'Modificar Cliente' : 'Registrar Nuevo Cliente'}
                  </h3>
                </div>
                <button onClick={cerrarModal} className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer">
                  <X size={24} />
                </button>
              </div>
              <form className="p-6 space-y-4" onSubmit={handleGuardarCliente}>
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    value={nombreForm}
                    onChange={(e) => setNombreForm(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    placeholder="Nombre del cliente"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">Teléfono</label>
                  <input
                    type="tel"
                    value={telefonoForm}
                    onChange={(e) => setTelefonoForm(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    placeholder="+57 300 000 0000"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">Dirección</label>
                  <input
                    type="text"
                    value={direccionForm}
                    onChange={(e) => setDireccionForm(e.target.value)}
                    className="w-full px-4 py-2 border border-stone-200 dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    placeholder="Dirección de entrega"
                    required
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={cerrarModal} className="flex-1 px-4 py-2 border border-stone-200 dark:border-dark-border text-stone-600 dark:text-dark-muted font-bold rounded-xl hover:bg-stone-50 dark:hover:bg-dark-surface transition-colors cursor-pointer">
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 px-4 py-2 text-white font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
                      editingCliente ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                    }`}
                  >
                    Guardar Cliente
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- NUEVO MODAL: HISTORIAL DE PEDIDOS --- */}
      <AnimatePresence>
        {isHistoryOpen && selectedClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-dark-card w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
              <div className="p-6 border-b bg-stone-900 dark:bg-dark-bg text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Historial de Pedidos</h3>
                  <p className="text-xs text-stone-400">Cliente: {selectedClient.nombre}</p>
                </div>
                <button onClick={() => setIsHistoryOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer">
                  <X size={24} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-stone-50 dark:bg-dark-surface">
                {pedidos.filter(p => p.id_cliente === selectedClient.id_cliente).length === 0 ? (
                  <p className="text-center text-stone-500 dark:text-dark-muted py-8">No se encontraron pedidos registrados.</p>
                ) : (
                  pedidos.filter(p => p.id_cliente === selectedClient.id_cliente).map((pedido) => (
                    <div key={pedido.id_pedido} className="bg-white dark:bg-dark-card border border-stone-200 dark:border-dark-border p-4 rounded-xl shadow-sm flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-stone-400">REF: #{pedido.id_pedido}</p>
                          <p className="text-xs text-stone-500">{pedido.fecha_pedido}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${pedido.estado === 'Pendiente' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {pedido.estado === 'Pendiente' ? <Clock size={12} /> : <CheckCircle size={12} />}
                          {pedido.estado}
                        </span>
                      </div>
                      <div className="border-t border-b border-stone-100 py-2 my-1">
                        {pedido.detalles.map((det, idx) => (
                          <div key={idx} className="flex justify-between text-sm text-stone-700">
                            <span>{det.cantidad}x {det.nombre}</span>
                            <span>C${(det.cantidad * det.precio_unit).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="font-bold text-stone-900">Total: C${pedido.total.toFixed(2)}</span>
                        <div className="flex gap-2">
                          {pedido.estado === "Pendiente" && (
                            <>
                              <button 
                                onClick={() => abrirEditarPedido(pedido)}
                                className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg font-bold text-xs flex items-center gap-1 hover:bg-blue-100 cursor-pointer"
                              >
                                <Edit2 size={12} /> Modificar
                              </button>
                              <button 
                                onClick={() => cambiarAEntregado(pedido.id_pedido)}
                                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
                              >
                                Marcar Entregado
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- NUEVO MODAL: FORMULARIO DINÁMICO DE COMPRA (NUEVO / RECTIFICACIÓN) --- */}
      <AnimatePresence>
        {isOrderOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-dark-card w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
              <div className="p-6 border-b bg-emerald-700 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag size={24} />
                  <h3 className="text-xl font-bold">{isEditingOrder ? "Corregir Pedido Mandado" : "Ingresar Nuevo Pedido"}</h3>
                </div>
                <button onClick={() => setIsOrderOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={guardarPedido} className="overflow-y-auto p-6 flex-1 space-y-4">
                {itemsPedido.map((item, index) => (
                  <div key={index} className="flex gap-2 items-end border-b border-stone-100 dark:border-dark-border pb-3">
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-stone-600 dark:text-dark-muted mb-1">Pan / Producto</label>
                      <select
                        value={item.id_producto}
                        onChange={(e) => manejarCambioProducto(index, parseInt(e.target.value))}
                        className="w-full p-2 border border-stone-200 dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat rounded-xl bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                      >
                        {MOCK_PRODUCTOS.map(p => (
                          <option key={p.id_producto} value={p.id_producto}>{p.nombre} (C${p.precio_unit.toFixed(2)})</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-20">
                      <label className="block text-xs font-bold text-stone-600 dark:text-dark-muted mb-1">Cant.</label>
                      <input
                        type="number"
                        min="1"
                        value={item.cantidad}
                        onChange={(e) => manejarCambioCantidad(index, parseInt(e.target.value))}
                        className="w-full p-2 border border-stone-200 dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat rounded-xl text-center text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                    {itemsPedido.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => eliminarLineaProducto(index)}
                        className="p-2 border border-rose-200 text-rose-500 rounded-xl hover:bg-rose-50 cursor-pointer"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                ))}

                <button 
                  type="button" 
                  onClick={agregarLineaProducto}
                  className="w-full py-2 border border-dashed border-emerald-300 text-emerald-600 font-bold rounded-xl text-xs hover:bg-emerald-50 cursor-pointer"
                >
                  + Añadir Pan al Listado
                </button>

                <div className="pt-4 border-t border-stone-200 dark:border-dark-border flex justify-between items-center">
                  <div>
                    <span className="block text-xs text-stone-400 dark:text-dark-muted font-bold uppercase">Total del Pedido</span>
                    <span className="text-2xl font-black text-stone-900 dark:text-bakery-wheat">C${calcularTotalPedido().toFixed(2)}</span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setIsOrderOpen(false)} className="px-4 py-2 border border-stone-200 dark:border-dark-border text-stone-600 dark:text-dark-muted font-bold rounded-xl text-sm cursor-pointer">
                      Cancelar
                    </button>
                    <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl text-sm cursor-pointer shadow-lg shadow-emerald-600/20">
                      {isEditingOrder ? "Guardar Modificación" : "Mandar a Pendiente"}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};