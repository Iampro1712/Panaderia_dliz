import React, { useEffect, useState } from 'react';
import { Truck, MapPin, Phone, Loader2, Search, Plus, X, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { Proveedor } from '../types';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { ConfirmModal } from '../components/ui/ConfirmModal';

export const Suppliers = () => {
  const { toasts, show: showToast, remove: removeToast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formProv, setFormProv] = useState({
    nombre: '',
    telefono: '',
    direccion: ''
  });

  const fetchSuppliers = async () => {
    try {
      const response = await api.get('/proveedores/');
      setProveedores(response.data);
    } catch (err) {
      console.error("Error al cargar:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/proveedores/${editingId}`, formProv);
      } else {
        await api.post('/proveedores/', formProv);
      }
      closeModal();
      fetchSuppliers();
      showToast(editingId ? "Proveedor actualizado correctamente." : "Proveedor registrado exitosamente.");
    } catch (err) {
      showToast("Error al procesar la solicitud.", "error");
    }
  };

  const handleDelete = (id: number) => {
    setConfirmDelete(id);
  };

  const confirmarEliminar = async () => {
    if (confirmDelete === null) return;
    setConfirmDelete(null);
    try {
      await api.delete(`/proveedores/${confirmDelete}`);
      fetchSuppliers();
      showToast("Proveedor eliminado correctamente.");
    } catch (err) {
      showToast("No se pudo eliminar el proveedor.", "error");
    }
  };

  const openEditModal = (prov: Proveedor) => {
    setEditingId(prov.id_proveedor);
    setFormProv({
      nombre: prov.nombre,
      telefono: prov.telefono || '',
      direccion: prov.direccion || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormProv({ nombre: '', telefono: '', direccion: '' });
  };

  const filtered = proveedores.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-10 text-center"><Loader2 className="animate-spin inline" /></div>;

  return (
    <div className="p-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar Proveedor"
        message="¿Estás seguro de que deseas eliminar este proveedor? Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        onConfirm={confirmarEliminar}
        onCancel={() => setConfirmDelete(null)}
      />
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-bakery-brown dark:text-bakery-wheat">Gestión de Proveedores</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input
              type="text" placeholder="Buscar..."
              className="pl-10 pr-4 py-2 border dark:border-dark-border dark:bg-dark-card dark:text-bakery-wheat dark:placeholder-dark-muted rounded-xl outline-none"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-bakery-gold text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold">
            <Plus size={20}/> Nuevo
          </button>
        </div>
      </div>

      {/* GRILLA */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((prov) => (
          <div key={prov.id_proveedor} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-stone-100 dark:border-dark-border shadow-sm relative group">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={() => openEditModal(prov)}
                className="p-2 text-stone-400 hover:text-bakery-gold hover:bg-bakery-gold/10 rounded-lg transition-colors"
                title="Editar"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={() => handleDelete(prov.id_proveedor)}
                className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg transition-colors"
                title="Eliminar"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-stone-50 dark:bg-dark-surface rounded-xl text-bakery-brown dark:text-bakery-wheat"><Truck size={24} /></div>
              <h3 className="font-bold text-lg pr-16 dark:text-bakery-wheat">{prov.nombre}</h3>
            </div>

            <div className="space-y-2 text-sm text-stone-600 dark:text-dark-muted border-t dark:border-dark-border pt-4">
              <div className="flex items-center gap-2"><MapPin size={14} className="text-stone-400"/> {prov.direccion || 'Sin dirección'}</div>
              <div className="flex items-center gap-2"><Phone size={14} className="text-stone-400"/> {prov.telefono || 'Sin teléfono'}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL ÚNICO PARA CREAR/EDITAR */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark-card rounded-3xl w-full max-w-md p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold dark:text-bakery-wheat">{editingId ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
              <button onClick={closeModal} className="dark:text-bakery-wheat"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                placeholder="Nombre" required className="w-full border dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat dark:placeholder-dark-muted p-2 rounded-lg"
                value={formProv.nombre} onChange={e => setFormProv({...formProv, nombre: e.target.value})}
              />
              <input
                placeholder="Teléfono" className="w-full border dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat dark:placeholder-dark-muted p-2 rounded-lg"
                value={formProv.telefono} onChange={e => setFormProv({...formProv, telefono: e.target.value})}
              />
              <textarea
                placeholder="Dirección" className="w-full border dark:border-dark-border dark:bg-dark-surface dark:text-bakery-wheat dark:placeholder-dark-muted p-2 rounded-lg"
                value={formProv.direccion} onChange={e => setFormProv({...formProv, direccion: e.target.value})}
              />
              <button type="submit" className="w-full bg-bakery-gold text-white font-bold py-3 rounded-xl hover:opacity-90">
                {editingId ? 'Actualizar Cambios' : 'Guardar Proveedor'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};