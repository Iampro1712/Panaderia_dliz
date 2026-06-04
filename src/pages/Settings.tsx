import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Store,
  Bell,
  Palette,
  Database,
  Shield,
  ChevronRight,
  Save,
  RotateCcw,
  Sun,
  Moon,
  Monitor,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { useTheme, ThemeMode } from '../context/ThemeContext';

// ─── Types ───────────────────────────────────────────────────────────────────

interface StoreConfig {
  nombre: string;
  telefono: string;
  direccion: string;
  moneda: string;
  horario: string;
}

interface NotifConfig {
  stockBajo: boolean;
  umbralStock: number;
  ventaDiaria: boolean;
  vencimiento: boolean;
  diasAnticipacion: number;
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

const Section = ({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white dark:bg-dark-card rounded-2xl border border-bakery-wheat dark:border-dark-border shadow-sm overflow-hidden"
  >
    <div className="px-6 py-5 border-b border-stone-100 dark:border-dark-border flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-bakery-gold/10 flex items-center justify-center text-bakery-gold">
        <Icon size={18} />
      </div>
      <div>
        <h2 className="font-bold text-stone-800 dark:text-bakery-wheat text-sm">{title}</h2>
        <p className="text-xs text-stone-400 dark:text-dark-muted">{description}</p>
      </div>
    </div>
    <div className="p-6 space-y-4">{children}</div>
  </motion.div>
);

// ─── Field helpers ────────────────────────────────────────────────────────────

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-dark-muted">{label}</label>
    {children}
  </div>
);

const inputCls =
  'w-full px-3.5 py-2.5 border border-stone-200 dark:border-dark-border rounded-xl text-sm text-stone-800 dark:text-bakery-wheat focus:outline-none focus:ring-2 focus:ring-bakery-gold/30 bg-stone-50 dark:bg-dark-surface';

// ─── Toggle ──────────────────────────────────────────────────────────────────

const Toggle = ({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) => (
  <div className="flex items-center justify-between gap-4 py-1">
    <div>
      <p className="text-sm font-semibold text-stone-700 dark:text-bakery-wheat">{label}</p>
      {description && <p className="text-xs text-stone-400 dark:text-dark-muted mt-0.5">{description}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-bakery-gold' : 'bg-stone-200'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

export const Settings = () => {
  const { toasts, show: showToast, remove: removeToast } = useToast();
  const { theme, setTheme } = useTheme();

  // Tienda
  const [store, setStore] = useState<StoreConfig>({
    nombre: "Panadería D'Liz",
    telefono: '',
    direccion: '',
    moneda: 'USD',
    horario: '06:00 - 18:00',
  });

  // Notificaciones
  const [notif, setNotif] = useState<NotifConfig>({
    stockBajo: true,
    umbralStock: 10,
    ventaDiaria: false,
    vencimiento: true,
    diasAnticipacion: 3,
  });

  // Apariencia (controlado por ThemeContext global)

  // DB status (simulado)
  const [dbStatus] = useState<'ok' | 'error'>('ok');

  const handleSaveStore = () => {
    if (!store.nombre.trim()) {
      showToast('El nombre de la tienda es obligatorio.', 'error');
      return;
    }
    showToast('Configuración de tienda guardada correctamente.');
  };

  const handleSaveNotif = () => {
    showToast('Preferencias de notificaciones actualizadas.');
  };

  const handleResetAll = () => {
    setStore({ nombre: "Panadería D'Liz", telefono: '', direccion: '', moneda: 'USD', horario: '06:00 - 18:00' });
    setNotif({ stockBajo: true, umbralStock: 10, ventaDiaria: false, vencimiento: true, diasAnticipacion: 3 });
    setTheme('system' as ThemeMode);
    showToast('Configuración restablecida a valores predeterminados.');
  };

  const themeOptions: { id: ThemeMode; label: string; icon: React.ElementType }[] = [
    { id: 'light', label: 'Claro', icon: Sun },
    { id: 'dark', label: 'Oscuro', icon: Moon },
    { id: 'system', label: 'Sistema', icon: Monitor },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-800 dark:text-bakery-wheat">Configuración</h1>
        <p className="text-stone-500 dark:text-dark-muted text-sm mt-0.5">Ajusta el comportamiento y la apariencia del sistema.</p>
      </div>

      <div className="space-y-6">

        {/* ── Información de la Tienda ── */}
        <Section icon={Store} title="Información de la Tienda" description="Datos generales del negocio">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nombre del negocio">
              <input
                className={inputCls}
                value={store.nombre}
                onChange={(e) => setStore({ ...store, nombre: e.target.value })}
                placeholder="Ej: Panadería D'Liz"
              />
            </Field>
            <Field label="Teléfono de contacto">
              <input
                className={inputCls}
                value={store.telefono}
                onChange={(e) => setStore({ ...store, telefono: e.target.value })}
                placeholder="+58 412 000 0000"
              />
            </Field>
            <Field label="Dirección">
              <input
                className={inputCls}
                value={store.direccion}
                onChange={(e) => setStore({ ...store, direccion: e.target.value })}
                placeholder="Calle, sector, ciudad"
              />
            </Field>
            <Field label="Horario de atención">
              <input
                className={inputCls}
                value={store.horario}
                onChange={(e) => setStore({ ...store, horario: e.target.value })}
                placeholder="06:00 - 18:00"
              />
            </Field>
            <Field label="Moneda">
              <select
                className={inputCls}
                value={store.moneda}
                onChange={(e) => setStore({ ...store, moneda: e.target.value })}
              >
                <option value="USD">USD — Dólar estadounidense</option>
                <option value="NIO">NIO — Córdoba nicaragüense</option>
              </select>
            </Field>
          </div>
          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveStore}
              className="flex items-center gap-2 bg-bakery-brown text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-bakery-brown/90 transition-colors shadow-lg shadow-bakery-brown/20"
            >
              <Save size={15} /> Guardar
            </button>
          </div>
        </Section>

        {/* ── Notificaciones ── */}
        <Section icon={Bell} title="Notificaciones" description="Controla qué alertas quieres recibir">
          <div className="divide-y divide-stone-100 space-y-1">
            <Toggle
              checked={notif.stockBajo}
              onChange={(v) => setNotif({ ...notif, stockBajo: v })}
              label="Alerta de stock bajo"
              description="Avisa cuando un producto alcanza el umbral mínimo"
            />
            {notif.stockBajo && (
              <div className="pt-4 pb-1">
                <Field label="Umbral mínimo de stock">
                  <input
                    type="number"
                    min={1}
                    className={inputCls + ' max-w-[160px]'}
                    value={notif.umbralStock}
                    onChange={(e) => setNotif({ ...notif, umbralStock: Number(e.target.value) })}
                  />
                </Field>
              </div>
            )}
            <div className="pt-3">
              <Toggle
                checked={notif.vencimiento}
                onChange={(v) => setNotif({ ...notif, vencimiento: v })}
                label="Alerta de vencimiento"
                description="Avisa días antes de que un producto expire"
              />
            </div>
            {notif.vencimiento && (
              <div className="pt-4 pb-1">
                <Field label="Días de anticipación">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    className={inputCls + ' max-w-[160px]'}
                    value={notif.diasAnticipacion}
                    onChange={(e) => setNotif({ ...notif, diasAnticipacion: Number(e.target.value) })}
                  />
                </Field>
              </div>
            )}
            <div className="pt-3">
              <Toggle
                checked={notif.ventaDiaria}
                onChange={(v) => setNotif({ ...notif, ventaDiaria: v })}
                label="Resumen diario de ventas"
                description="Muestra un resumen al final del día"
              />
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveNotif}
              className="flex items-center gap-2 bg-bakery-brown text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-bakery-brown/90 transition-colors shadow-lg shadow-bakery-brown/20"
            >
              <Save size={15} /> Guardar
            </button>
          </div>
        </Section>

        {/* ── Apariencia ── */}
        <Section icon={Palette} title="Apariencia" description="Personaliza el tema visual del sistema">
          <div className="flex gap-3 flex-wrap">
            {themeOptions.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setTheme(id as ThemeMode);
                  showToast(`Tema "${label}" activado.`);
                }}
                className={`flex items-center gap-2.5 px-5 py-3 rounded-xl border text-sm font-semibold transition-all ${
                  theme === id
                    ? 'bg-bakery-gold text-white border-bakery-gold shadow-lg shadow-bakery-gold/25'
                    : 'bg-stone-50 dark:bg-dark-surface text-stone-600 dark:text-dark-muted border-stone-200 dark:border-dark-border hover:border-bakery-gold/40 hover:text-bakery-brown dark:hover:text-bakery-wheat'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </Section>

        {/* ── Base de datos ── */}
        <Section icon={Database} title="Conexión a Base de Datos" description="Estado de la conexión activa con MySQL">
          <div className={`flex items-center gap-3 p-4 rounded-xl border ${
            dbStatus === 'ok'
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}>
            {dbStatus === 'ok'
              ? <CheckCircle size={20} className="text-emerald-500 shrink-0" />
              : <AlertTriangle size={20} className="text-rose-500 shrink-0" />}
            <div>
              <p className={`text-sm font-bold ${dbStatus === 'ok' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {dbStatus === 'ok' ? 'Conexión activa' : 'Sin conexión'}
              </p>
              <p className="text-xs text-stone-500 font-mono mt-0.5">
                mysql://mysql@node1.eclipze.dev:3310/johny
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            {[
              { label: 'Host', value: 'node1.eclipze.dev' },
              { label: 'Puerto', value: '3310' },
              { label: 'Base de datos', value: 'johny' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-stone-50 dark:bg-dark-surface rounded-xl p-3 border border-stone-100 dark:border-dark-border">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-dark-muted mb-1">{label}</p>
                <p className="text-sm font-bold text-stone-700 dark:text-bakery-wheat font-mono truncate">{value}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Seguridad / Zona peligrosa ── */}
        <Section icon={Shield} title="Zona de Administración" description="Acciones avanzadas del sistema">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-dark-surface rounded-xl border border-stone-100 dark:border-dark-border">
              <div>
                <p className="text-sm font-semibold text-stone-700 dark:text-bakery-wheat">Versión del sistema</p>
                <p className="text-xs text-stone-400 dark:text-dark-muted">Panadería D'Liz Dashboard v1.0.0</p>
              </div>
              <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-full">Actualizado</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-dark-surface rounded-xl border border-stone-100 dark:border-dark-border">
              <div>
                <p className="text-sm font-semibold text-stone-700 dark:text-bakery-wheat">Exportar datos</p>
                <p className="text-xs text-stone-400 dark:text-dark-muted">Descarga un respaldo de todos los registros</p>
              </div>
              <button
                onClick={() => showToast('Función de exportación próximamente disponible.', 'error')}
                className="flex items-center gap-1.5 text-xs font-bold text-bakery-brown dark:text-bakery-wheat hover:underline"
              >
                Exportar <ChevronRight size={13} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-rose-50 rounded-xl border border-rose-100">
              <div>
                <p className="text-sm font-semibold text-rose-700">Restablecer configuración</p>
                <p className="text-xs text-rose-400">Vuelve todos los ajustes a sus valores originales</p>
              </div>
              <button
                onClick={handleResetAll}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:underline"
              >
                <RotateCcw size={13} /> Restablecer
              </button>
            </div>
          </div>
        </Section>

      </div>
    </div>
  );
};
