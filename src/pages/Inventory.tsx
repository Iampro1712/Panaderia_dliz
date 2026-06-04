import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Truck, Search, X, PackagePlus } from 'lucide-react';
import { ToastContainer, useToast } from '../components/ui/Toast';

// Interfaces para el tipado de los datos reales de SQL Server
interface Insumo {
  id_insumos: number;
  nombre: string;
  cantidad: number;
  id_proveedor: number;
  proveedor_nombre?: string; 
}

interface Proveedor {
  id_proveedor: number;
  nombre: string;
}

export const Inventory = () => {
  const { toasts, show: showToast, remove: removeToast } = useToast();

  // Estados para almacenar los datos de la API
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  
  // Estados de control de la UI
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Estados para capturar los datos del formulario de reabastecimiento
  const [selectedProveedor, setSelectedProveedor] = useState(''); // <-- Nuevo estado para el proveedor
  const [selectedInsumo, setSelectedInsumo] = useState('');
  const [cantidadSugerida, setCantidadSugerida] = useState('');

  // Cargar datos reales automáticamente al abrir la pantalla
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      const [resInsumos, resProveedores] = await Promise.all([
        fetch('http://localhost:8000/insumos/').catch(() => null),
        fetch('http://localhost:8000/proveedores/').catch(() => null)
      ]);

      let dataProveedores: Proveedor[] = [];
      if (resProveedores && resProveedores.ok) {
        dataProveedores = await resProveedores.json();
        setProveedores(dataProveedores);
      }

      if (resInsumos && resInsumos.ok) {
        const dataInsumos = await resInsumos.json();
        const insumosMapeados = dataInsumos.map((ins: any) => {
          const prov = dataProveedores.find((p) => p.id_proveedor === ins.id_proveedor);
          return { ...ins, proveedor_nombre: prov ? prov.nombre : 'Desconocido' };
        });
        setInsumos(insumosMapeados);
      }
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSolicitar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInsumo || !cantidadSugerida) return;

    try {
      // 1. Buscamos el insumo actual para obtener sus datos previos
      const insumoActual = insumos.find(i => i.id_insumos === parseInt(selectedInsumo));
      if (!insumoActual) return;

      // 2. Sumamos la cantidad nueva al stock actual que ya existe en la base de datos
      const nuevaCantidad = parseFloat(insumoActual.cantidad.toString()) + parseFloat(cantidadSugerida);

      // 3. Preparamos el paquete de actualización
      const payload = {
        nombre: insumoActual.nombre,
        cantidad: nuevaCantidad,
        id_proveedor: parseInt(selectedProveedor || insumoActual.id_proveedor.toString())
      };

      const res = await fetch(`http://localhost:8000/insumos/${selectedInsumo}`, {
        method: 'PUT', // Suponiendo que usas PUT para actualizar
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Error al actualizar el insumo");

      showToast("Inventario de insumos actualizado exitosamente.");
      setIsModalOpen(false);
      setSelectedProveedor('');
      setSelectedInsumo('');
      setCantidadSugerida('');
      cargarDatos();
    } catch (error) {
      console.error("Error:", error);
      showToast("Hubo un error al procesar la solicitud.", "error");
    }
  };

  const filteredInsumos = insumos.filter(i => 
    i.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- LÓGICA CLAVE: Filtramos los insumos para mostrar solo los del proveedor seleccionado ---
  const insumosDelProveedor = selectedProveedor 
    ? insumos.filter(i => i.id_proveedor === parseInt(selectedProveedor))
    : insumos;

  return (
    <div className="p-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex justify-between mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            placeholder="Buscar insumo..."
            className="pl-10 p-2 border dark:border-dark-border dark:bg-dark-card dark:text-bakery-wheat dark:placeholder-dark-muted rounded-xl w-64 shadow-sm focus:ring-2 focus:ring-bakery-gold/20 outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-bakery-brown text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-opacity-90 transition-all shadow-md"
        >
          <PackagePlus size={18} /> Solicitar Insumos
        </button>
      </div>

      {loading ? (
        <div className="text-center text-stone-500 dark:text-dark-muted py-10 font-medium">Cargando inventario...</div>
      ) : (
        <div className="bg-white dark:bg-dark-card rounded-2xl border border-stone-100 dark:border-dark-border shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-stone-50 dark:bg-dark-surface text-stone-600 dark:text-dark-muted text-sm">
              <tr>
                <th className="p-4 font-semibold">ID</th>
                <th className="p-4 font-semibold">Insumo</th>
                <th className="p-4 font-semibold">Cantidad Disponible</th>
                <th className="p-4 font-semibold">Proveedor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-dark-border">
              {filteredInsumos.map((ins) => (
                <tr key={ins.id_insumos} className="hover:bg-stone-50/50 dark:hover:bg-dark-surface/50 transition-colors">
                  <td className="p-4 text-stone-500 dark:text-dark-muted">#{ins.id_insumos}</td>
                  <td className="p-4 font-medium text-stone-800 dark:text-bakery-wheat">{ins.nombre}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${ins.cantidad < 10 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {ins.cantidad} unid.
                    </span>
                  </td>
                  <td className="p-4 flex items-center gap-2 text-stone-600 dark:text-dark-muted">
                    <Truck size={16} className="text-stone-400" />
                    {ins.proveedor_nombre}
                  </td>
                </tr>
              ))}
              {filteredInsumos.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-stone-500 dark:text-dark-muted">
                    No se encontraron insumos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-card p-6 rounded-3xl w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-stone-800 dark:text-bakery-wheat flex items-center gap-2">
                  <PackagePlus className="text-bakery-gold" /> Solicitar Insumos
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600 dark:hover:text-bakery-wheat">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSolicitar} className="space-y-5">
                
                {/* 1. SELECCIONAR PROVEEDOR */}
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">1. Seleccionar Proveedor</label>
                  <select
                    value={selectedProveedor}
                    onChange={(e) => { setSelectedProveedor(e.target.value); setSelectedInsumo(''); }}
                    className="w-full px-4 py-3 border border-stone-200 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-bakery-gold/20 outline-none text-stone-700 dark:text-bakery-wheat bg-stone-50 dark:bg-dark-surface"
                    required
                  >
                    <option value="">Elige un proveedor...</option>
                    {proveedores.map(p => (
                      <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                {/* 2. SELECCIONAR INSUMO (Dinámico) */}
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">2. Producto / Insumo</label>
                  <select
                    value={selectedInsumo}
                    onChange={(e) => setSelectedInsumo(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-bakery-gold/20 outline-none text-stone-700 dark:text-bakery-wheat bg-stone-50 dark:bg-dark-surface disabled:bg-stone-100 dark:disabled:bg-dark-border disabled:text-stone-400 disabled:cursor-not-allowed"
                    required
                    disabled={!selectedProveedor}
                  >
                    <option value="">
                      {selectedProveedor ? "Elige el insumo a pedir..." : "Primero elija un proveedor arriba"}
                    </option>
                    {insumosDelProveedor.map(ins => (
                      <option key={ins.id_insumos} value={ins.id_insumos}>
                        {ins.nombre} (Stock actual: {ins.cantidad})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. CANTIDAD */}
                <div>
                  <label className="block text-sm font-bold text-stone-700 dark:text-dark-muted mb-1">3. Cantidad a Añadir</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cantidadSugerida}
                    onChange={(e) => setCantidadSugerida(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-bakery-gold/20 outline-none text-stone-700 dark:text-bakery-wheat bg-stone-50 dark:bg-dark-surface disabled:bg-stone-100 dark:disabled:bg-dark-border disabled:cursor-not-allowed"
                    placeholder="Ej. 50"
                    required
                    disabled={!selectedInsumo}
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-3 border border-stone-200 dark:border-dark-border text-stone-600 dark:text-dark-muted font-bold rounded-xl hover:bg-stone-50 dark:hover:bg-dark-surface transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 bg-bakery-gold text-white font-bold rounded-xl hover:bg-bakery-gold/90 shadow-lg shadow-bakery-gold/20 transition-all"
                  >
                    Enviar Solicitud
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};