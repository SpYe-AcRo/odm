import { useCallback, useEffect, useState } from 'react';
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  UserCheck,
  UserX,
  Palmtree,
  RotateCcw,
} from 'lucide-react';
import { api, type ActiveLeave, type Employee, type EmployeeInput, type LeaveType } from '@/lib/api';
import { useLang } from '@/lib/LanguageContext';
import { formatDateShort } from '@/lib/i18n';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';

function roundDays(val: number): number {
  return Math.round(val * 10) / 10;
}

function formatDays(days: number): string {
  return Number.isInteger(days) ? String(days) : String(roundDays(days));
}

function addDaysToDateStr(startDate: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return startDate;
  const span = Math.max(1, Math.ceil(days)) - 1;
  const dt = new Date(`${startDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + span);
  return dt.toISOString().slice(0, 10);
}

function diffDaysInclusive(startDate: string, endDate: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return 1;
  const diff =
    new Date(`${endDate}T00:00:00Z`).getTime() - new Date(`${startDate}T00:00:00Z`).getTime();
  return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)) + 1);
}

function initials(emp: Employee) {
  return `${emp.first_name[0] ?? ''}${emp.last_name[0] ?? ''}`.toUpperCase();
}

const avatarColors = [
  'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400',
  'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400',
  'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-400',
  'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400',
  'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-400',
];

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

type EmployeeModalProps = {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSaved: () => void;
};

function EmployeeFormModal({ open, onClose, employee, onSaved }: EmployeeModalProps) {
  const { t } = useLang();
  const [form, setForm] = useState<EmployeeInput>({
    first_name: '',
    last_name: '',
    position: '',
    conge_days: 0,
    recuperation_days: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(
        employee
          ? {
              first_name: employee.first_name,
              last_name: employee.last_name,
              position: employee.position,
              conge_days: employee.conge_days,
              recuperation_days: employee.recuperation_days,
            }
          : {
              first_name: '',
              last_name: '',
              position: '',
              conge_days: 0,
              recuperation_days: 0,
            }
      );
      setError(null);
    }
  }, [open, employee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (employee) {
        await api.employees.update(employee.id, form);
      } else {
        await api.employees.create(form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('employees.failSave'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={employee ? t('employees.edit') : t('employees.add')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">{t('employees.firstName')}</label>
          <input
            className="input"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            required
            autoFocus
          />
        </div>
        <div>
          <label className="label">{t('employees.lastName')}</label>
          <input
            className="input"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">{t('employees.position')}</label>
          <input
            className="input"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">{t('employees.congeBalance')}</label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="input"
              value={form.conge_days ?? 0}
              onChange={(e) =>
                setForm({
                  ...form,
                  conge_days: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
          </div>
          <div>
            <label className="label">{t('employees.recupBalance')}</label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="input"
              value={form.recuperation_days ?? 0}
              onChange={(e) =>
                setForm({
                  ...form,
                  recuperation_days: Math.max(0, Number(e.target.value) || 0),
                })
              }
            />
          </div>
        </div>
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800">
            {error}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? t('common.saving') : employee ? t('common.save') : t('employees.add')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

type EmployeeProfileModalProps = {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  onUpdated: (updated: Employee) => void;
};

function EmployeeProfileModal({ open, onClose, employee, onUpdated }: EmployeeProfileModalProps) {
  const { t, lang } = useLang();
  const today = new Date().toISOString().slice(0, 10);

  const [editingIdentity, setEditingIdentity] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [position, setPosition] = useState('');
  const [congeDays, setCongeDays] = useState<string>('0');
  const [recupDays, setRecupDays] = useState<string>('0');

  const [leaveMode, setLeaveMode] = useState<'none' | LeaveType>('none');
  const [leaveDays, setLeaveDays] = useState<string>('1');
  const [leaveStart, setLeaveStart] = useState<string>(today);
  const [leaveEnd, setLeaveEnd] = useState<string>(today);
  const [leaveNotes, setLeaveNotes] = useState<string>('');

  const [hasQuit, setHasQuit] = useState(false);
  const [quitDate, setQuitDate] = useState<string>(today);
  const [quitReason, setQuitReason] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [acting, setActing] = useState<'complete' | 'cancel' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const syncFromEmployee = useCallback(
    (emp: Employee) => {
      setFirstName(emp.first_name);
      setLastName(emp.last_name);
      setPosition(emp.position);
      setCongeDays(String(emp.conge_days));
      setRecupDays(String(emp.recuperation_days));
      if (emp.active_leave) {
        setLeaveMode(emp.active_leave.type);
        setLeaveDays(String(emp.active_leave.days));
        setLeaveStart(emp.active_leave.start_date);
        setLeaveEnd(emp.active_leave.end_date);
        setLeaveNotes(emp.active_leave.notes ?? '');
      } else {
        setLeaveMode('none');
        setLeaveDays('1');
        setLeaveStart(today);
        setLeaveEnd(today);
        setLeaveNotes('');
      }
      if (emp.departure) {
        setHasQuit(true);
        setQuitDate(emp.departure.date);
        setQuitReason(emp.departure.reason);
      } else {
        setHasQuit(false);
        setQuitDate(today);
        setQuitReason('');
      }
    },
    [today]
  );

  useEffect(() => {
    if (open && employee) {
      syncFromEmployee(employee);
      setEditingIdentity(false);
      setError(null);
      setNotice(null);
    }
  }, [open, employee, syncFromEmployee]);

  if (!employee) return null;

  const parsedConge = Math.max(0, roundDays(Number(congeDays) || 0));
  const parsedRecup = Math.max(0, roundDays(Number(recupDays) || 0));
  const parsedLeaveDays = Math.max(0, roundDays(Number(leaveDays) || 0));

  const congeTaken = leaveMode === 'conge' ? parsedLeaveDays : 0;
  const recupTaken = leaveMode === 'recuperation' ? parsedLeaveDays : 0;

  const remainingConge = roundDays(parsedConge - congeTaken);
  const remainingRecup = roundDays(parsedRecup - recupTaken);

  const activeBalance = leaveMode === 'conge' ? parsedConge : parsedRecup;
  const activeRemaining = leaveMode === 'conge' ? remainingConge : remainingRecup;
  const isInsufficient = leaveMode !== 'none' && parsedLeaveDays > activeBalance;

  const dayUnit = (n: number) => (Math.abs(n) === 1 ? t('common.day') : t('common.days'));

  const handleLeaveModeChange = (mode: 'none' | LeaveType) => {
    setLeaveMode(mode);
    setNotice(null);
    setError(null);
    if (mode !== 'none' && (!leaveDays || Number(leaveDays) <= 0)) {
      const d = 1;
      setLeaveDays(String(d));
      setLeaveEnd(addDaysToDateStr(leaveStart, d));
    }
  };

  const handleLeaveDaysChange = (val: string) => {
    setLeaveDays(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setLeaveEnd(addDaysToDateStr(leaveStart, num));
    }
  };

  const handleLeaveStartChange = (val: string) => {
    setLeaveStart(val);
    const num = Number(leaveDays);
    if (Number.isFinite(num) && num > 0 && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      setLeaveEnd(addDaysToDateStr(val, num));
    }
  };

  const handleLeaveEndChange = (val: string) => {
    setLeaveEnd(val);
    if (/^\d{4}-\d{2}-\d{2}$/.test(leaveStart) && /^\d{4}-\d{2}-\d{2}$/.test(val) && val >= leaveStart) {
      setLeaveDays(String(diffDaysInclusive(leaveStart, val)));
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!firstName.trim() || !lastName.trim() || !position.trim()) {
      setError(t('employees.failSave'));
      return;
    }

    if (hasQuit && (!quitDate || !quitReason.trim())) {
      setError(t('employees.quitReasonRequired'));
      return;
    }

    let nextActiveLeave: ActiveLeave | null = null;
    if (!hasQuit && leaveMode !== 'none') {
      if (!Number.isFinite(parsedLeaveDays) || parsedLeaveDays <= 0) {
        setError('Leave days must be greater than 0');
        return;
      }
      if (!leaveStart || !leaveEnd || leaveEnd < leaveStart) {
        setError(t('orders.dateError'));
        return;
      }
      nextActiveLeave = {
        type: leaveMode,
        days: parsedLeaveDays,
        start_date: leaveStart,
        end_date: leaveEnd,
        notes: leaveNotes.trim() || null,
      };
    }

    setSaving(true);
    try {
      const updated = await api.employees.update(employee.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        position: position.trim(),
        conge_days: parsedConge,
        recuperation_days: parsedRecup,
        active_leave: nextActiveLeave,
        departure: hasQuit
          ? {
              date: quitDate,
              reason: quitReason.trim(),
            }
          : null,
      });
      onUpdated(updated);
      syncFromEmployee(updated);
      setEditingIdentity(false);
      setNotice(t('employees.profileSaved'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('employees.failSave'));
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteLeave = async () => {
    setActing('complete');
    setError(null);
    setNotice(null);
    try {
      const updated = await api.employees.completeLeave(employee.id);
      onUpdated(updated);
      syncFromEmployee(updated);
      setNotice(t('employees.leaveCompleted'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('employees.failSave'));
    } finally {
      setActing(null);
    }
  };

  const handleCancelLeave = async () => {
    setActing('cancel');
    setError(null);
    setNotice(null);
    try {
      const updated = await api.employees.cancelLeave(employee.id);
      onUpdated(updated);
      syncFromEmployee(updated);
      setNotice(t('employees.leaveCanceled'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('employees.failSave'));
    } finally {
      setActing(null);
    }
  };

  const handleDeleteHistory = async (entryId: string) => {
    setError(null);
    try {
      const updated = await api.employees.deleteLeaveHistory(employee.id, entryId);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('employees.failSave'));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('employees.profileTitle')} size="lg">
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Identity Header */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${colorFor(
                  employee.first_name + employee.last_name
                )}`}
              >
                {initials(employee)}
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {firstName} {lastName}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{position}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {hasQuit ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800">
                  <UserX className="h-3.5 w-3.5" />
                  {t('employees.quitSummary', {
                    date: quitDate ? formatDateShort(quitDate, lang) : '—',
                  })}
                </span>
              ) : leaveMode === 'none' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                  <UserCheck className="h-3.5 w-3.5" />
                  {t('employees.statusAvailable')}
                </span>
              ) : leaveMode === 'conge' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
                  <Palmtree className="h-3.5 w-3.5" />
                  {t('employees.statusInConge')} · {formatDays(parsedLeaveDays)} {dayUnit(parsedLeaveDays)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800">
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('employees.statusInRecup')} · {formatDays(parsedLeaveDays)} {dayUnit(parsedLeaveDays)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditingIdentity((v) => !v)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                title={t('employees.editIdentity')}
                aria-label={t('employees.editIdentity')}
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          </div>

          {editingIdentity && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:grid-cols-3">
              <div>
                <label className="label">{t('employees.firstName')}</label>
                <input
                  className="input bg-white dark:bg-slate-800"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">{t('employees.lastName')}</label>
                <input
                  className="input bg-white dark:bg-slate-800"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">{t('employees.position')}</label>
                <input
                  className="input bg-white dark:bg-slate-800"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  required
                />
              </div>
            </div>
          )}
        </div>

        {/* Leave Balances */}
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{t('employees.leaveBalances')}</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Congés Card */}
            <div
              className={`rounded-xl border p-4 transition-colors ${
                leaveMode === 'conge'
                  ? 'border-amber-300 bg-amber-50/40 dark:border-amber-700/60 dark:bg-amber-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400">
                    <Palmtree className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t('employees.conge')}</span>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('employees.currentBalance')}: <strong className="text-slate-900 dark:text-slate-100">{formatDays(parsedConge)}</strong> {dayUnit(parsedConge)}
                </span>
              </div>

              <div className="mt-3">
                <label className="label text-xs">{t('employees.congeBalance')}</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="input bg-white dark:bg-slate-800"
                  value={congeDays}
                  onChange={(e) => setCongeDays(e.target.value)}
                />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70">
                <span className="text-slate-600 dark:text-slate-400">{t('employees.remainingAfter')}</span>
                <span
                  className={`font-bold ${
                    remainingConge < 0
                      ? 'text-red-600 dark:text-red-400'
                      : leaveMode === 'conge'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {formatDays(remainingConge)} {dayUnit(remainingConge)}
                </span>
              </div>
            </div>

            {/* Récupération Card */}
            <div
              className={`rounded-xl border p-4 transition-colors ${
                leaveMode === 'recuperation'
                  ? 'border-violet-300 bg-violet-50/40 dark:border-violet-700/60 dark:bg-violet-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400">
                    <RotateCcw className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t('employees.recuperation')}</span>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('employees.currentBalance')}: <strong className="text-slate-900 dark:text-slate-100">{formatDays(parsedRecup)}</strong> {dayUnit(parsedRecup)}
                </span>
              </div>

              <div className="mt-3">
                <label className="label text-xs">{t('employees.recupBalance')}</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="input bg-white dark:bg-slate-800"
                  value={recupDays}
                  onChange={(e) => setRecupDays(e.target.value)}
                />
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70">
                <span className="text-slate-600 dark:text-slate-400">{t('employees.remainingAfter')}</span>
                <span
                  className={`font-bold ${
                    remainingRecup < 0
                      ? 'text-red-600 dark:text-red-400'
                      : leaveMode === 'recuperation'
                        ? 'text-violet-700 dark:text-violet-400'
                        : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {formatDays(remainingRecup)} {dayUnit(remainingRecup)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Active Leave Status (only when employee is active) */}
        {!hasQuit && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{t('employees.leaveStatus')}</h4>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleLeaveModeChange('none')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                  leaveMode === 'none'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <UserCheck className="h-4 w-4" />
                {t('employees.statusAvailable')}
              </button>
              <button
                type="button"
                onClick={() => handleLeaveModeChange('conge')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                  leaveMode === 'conge'
                    ? 'border-amber-500 bg-amber-50 text-amber-800 ring-1 ring-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Palmtree className="h-4 w-4" />
                {t('employees.statusInConge')}
              </button>
              <button
                type="button"
                onClick={() => handleLeaveModeChange('recuperation')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                  leaveMode === 'recuperation'
                    ? 'border-violet-500 bg-violet-50 text-violet-800 ring-1 ring-violet-500/30 dark:bg-violet-950/60 dark:text-violet-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                {t('employees.statusInRecup')}
              </button>
            </div>

            {leaveMode !== 'none' && (
              <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="label">{t('employees.leaveDays')}</label>
                    <div className="relative">
                      <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        className="input pl-9"
                        value={leaveDays}
                        onChange={(e) => handleLeaveDaysChange(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">{t('employees.leaveStartDate')}</label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="date"
                        className="input pl-9"
                        value={leaveStart}
                        onChange={(e) => handleLeaveStartChange(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">{t('employees.leaveEndDate')}</label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="date"
                        className="input pl-9"
                        value={leaveEnd}
                        min={leaveStart}
                        onChange={(e) => handleLeaveEndChange(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">{t('employees.leaveNotes')}</label>
                  <input
                    type="text"
                    className="input"
                    placeholder={t('employees.leaveNotesPlaceholder')}
                    value={leaveNotes}
                    onChange={(e) => setLeaveNotes(e.target.value)}
                  />
                </div>

                {/* Impact preview */}
                <div
                  className={`flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-sm ring-1 ring-inset ${
                    isInsufficient
                      ? 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800'
                      : leaveMode === 'conge'
                        ? 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
                        : 'bg-violet-50 text-violet-900 ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800'
                  }`}
                >
                  {isInsufficient ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  )}
                  <span>
                    {isInsufficient
                      ? t('employees.leaveInsufficient', {
                          days: formatDays(parsedLeaveDays),
                          current: formatDays(activeBalance),
                          deficit: formatDays(roundDays(parsedLeaveDays - activeBalance)),
                          unit: dayUnit(parsedLeaveDays),
                        })
                      : t('employees.leaveImpact', {
                          days: formatDays(parsedLeaveDays),
                          type: leaveMode === 'conge' ? t('employees.conge') : t('employees.recuperation'),
                          current: formatDays(activeBalance),
                          remaining: formatDays(activeRemaining),
                          unit: dayUnit(activeRemaining),
                        })}
                  </span>
                </div>

                {/* Quick complete / cancel if already saved on server */}
                {employee.active_leave && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCompleteLeave}
                      disabled={acting !== null || saving}
                      className="btn bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus:ring-emerald-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {acting === 'complete' ? t('employees.completingLeave') : t('employees.completeLeave')}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelLeave}
                      disabled={acting !== null || saving}
                      className="btn-secondary"
                    >
                      <XCircle className="h-4 w-4" />
                      {acting === 'cancel' ? t('employees.cancelingLeave') : t('employees.cancelLeave')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Employment Status / Quit Job */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            hasQuit
              ? 'border-rose-300 bg-rose-50/40 dark:border-rose-800/70 dark:bg-rose-950/20'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('employees.employmentStatus')}
          </h4>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setHasQuit(false);
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                !hasQuit
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              {t('employees.employmentActive')}
            </button>
            <button
              type="button"
              onClick={() => {
                setHasQuit(true);
                if (!quitDate) setQuitDate(today);
                setError(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                hasQuit
                  ? 'border-rose-500 bg-rose-50 text-rose-800 ring-1 ring-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <UserX className="h-4 w-4" />
              {t('employees.employmentQuit')}
            </button>
          </div>

          {hasQuit && (
            <div className="mt-4 space-y-4 border-t border-rose-200/70 pt-4 dark:border-rose-800/50">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">{t('employees.quitDate')}</label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                    <input
                      type="date"
                      className="input bg-white pl-9 dark:bg-slate-800"
                      value={quitDate}
                      onChange={(e) => setQuitDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">{t('employees.quitReason')}</label>
                  <input
                    type="text"
                    className="input bg-white dark:bg-slate-800"
                    placeholder={t('employees.quitReasonPlaceholder')}
                    value={quitReason}
                    onChange={(e) => setQuitReason(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{t('employees.quitNotice')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Leave History */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t('employees.leaveHistory')}</h4>
          </div>
          {employee.leave_history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('employees.noLeaveHistory')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {employee.leave_history.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                          entry.type === 'conge'
                            ? 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800'
                            : 'bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800'
                        }`}
                      >
                        {entry.type === 'conge' ? t('employees.conge') : t('employees.recuperation')}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {formatDays(entry.days)} {dayUnit(entry.days)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDateShort(entry.start_date, lang)} — {formatDateShort(entry.end_date, lang)}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{entry.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteHistory(entry.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-inset ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
            {notice}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            {t('common.close')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving || acting !== null}>
            {saving ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function EmployeesPage() {
  const { t, lang } = useLang();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'available' | LeaveType | 'departed'
  >('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<Employee | null>(null);
  const [toDelete, setToDelete] = useState<Employee | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.employees.list();
      setEmployees(data);
    } catch (error) {
      console.error(t('employees.failLoad'), error);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const filtered = employees
    .filter((e) => {
      const q = search.toLowerCase();
      const matchesSearch =
        `${e.first_name} ${e.last_name}`.toLowerCase().includes(q) ||
        e.position.toLowerCase().includes(q) ||
        (e.departure?.reason.toLowerCase().includes(q) ?? false);
      if (!matchesSearch) return false;
      if (statusFilter === 'active') return !e.departure;
      if (statusFilter === 'available') return !e.departure && !e.active_leave;
      if (statusFilter === 'conge') return !e.departure && e.active_leave?.type === 'conge';
      if (statusFilter === 'recuperation')
        return !e.departure && e.active_leave?.type === 'recuperation';
      if (statusFilter === 'departed') return Boolean(e.departure);
      return true;
    })
    .sort((a, b) => Number(Boolean(a.departure)) - Number(Boolean(b.departure)));

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleteError(null);
    try {
      await api.employees.delete(toDelete.id);
      if (selectedProfile?.id === toDelete.id) {
        setSelectedProfile(null);
      }
      fetchEmployees();
    } catch {
      setDeleteError(t('employees.delete.fail'));
    }
  };

  const handleProfileUpdated = (updated: Employee) => {
    setSelectedProfile(updated);
    setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const dayUnit = (n: number) => (Math.abs(n) === 1 ? t('common.day') : t('common.days'));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t('employees.title')}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('employees.subtitleProfile')}</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <UserPlus className="h-4 w-4" />
          {t('employees.add')}
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            className="input pl-10"
            placeholder={t('employees.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input sm:w-56"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as 'all' | 'active' | 'available' | LeaveType | 'departed'
            )
          }
        >
          <option value="all">{t('employees.filterAll')}</option>
          <option value="active">{t('employees.filterActive')}</option>
          <option value="available">{t('employees.statusAvailable')}</option>
          <option value="conge">{t('employees.statusInConge')}</option>
          <option value="recuperation">{t('employees.statusInRecup')}</option>
          <option value="departed">{t('employees.filterDeparted')}</option>
        </select>
      </div>

      {deleteError && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800">
          <span>{deleteError}</span>
          <button onClick={() => setDeleteError(null)} className="ml-4 text-xs font-medium underline">
            {t('common.close')}
          </button>
        </div>
      )}

      {loading ? (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
            <Users className="h-7 w-7 text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {search || statusFilter !== 'all' ? t('employees.empty.search') : t('employees.empty.default')}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {search || statusFilter !== 'all'
              ? t('employees.empty.searchDesc')
              : t('employees.empty.defaultDesc')}
          </p>
          {!search && statusFilter === 'all' && (
            <button
              className="btn-primary mt-4"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <UserPlus className="h-4 w-4" />
              {t('employees.add')}
            </button>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('common.employee')}
                </th>
                <th className="hidden md:table-cell px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('employees.position')}
                </th>
                <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('employees.conge')}
                </th>
                <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('employees.recuperation')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('common.status')}
                </th>
                <th className="w-24 px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((emp) => {
                const congeRemaining =
                  emp.active_leave?.type === 'conge'
                    ? roundDays(emp.conge_days - emp.active_leave.days)
                    : null;
                const recupRemaining =
                  emp.active_leave?.type === 'recuperation'
                    ? roundDays(emp.recuperation_days - emp.active_leave.days)
                    : null;

                return (
                  <tr
                    key={emp.id}
                    onClick={() => setSelectedProfile(emp)}
                    className={`group cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      emp.departure ? 'opacity-75' : ''
                    }`}
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            emp.departure
                              ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              : colorFor(emp.first_name + emp.last_name)
                          }`}
                        >
                          {initials(emp)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {emp.first_name} {emp.last_name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 md:hidden">{emp.position}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell px-6 py-3.5">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{emp.position}</span>
                    </td>
                    <td className="hidden sm:table-cell px-6 py-3.5">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {formatDays(emp.conge_days)} {dayUnit(emp.conge_days)}
                      </div>
                      {congeRemaining !== null && !emp.departure && (
                        <div
                          className={`text-xs ${
                            congeRemaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          → {formatDays(congeRemaining)} {dayUnit(congeRemaining)}
                        </div>
                      )}
                    </td>
                    <td className="hidden sm:table-cell px-6 py-3.5">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {formatDays(emp.recuperation_days)} {dayUnit(emp.recuperation_days)}
                      </div>
                      {recupRemaining !== null && !emp.departure && (
                        <div
                          className={`text-xs ${
                            recupRemaining < 0 ? 'text-red-600 dark:text-red-400' : 'text-violet-700 dark:text-violet-400'
                          }`}
                        >
                          → {formatDays(recupRemaining)} {dayUnit(recupRemaining)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      {emp.departure ? (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800">
                            <UserX className="h-3 w-3" />
                            {t('employees.statusQuit')} · {formatDateShort(emp.departure.date, lang)}
                          </span>
                          <p
                            className="mt-1 max-w-[220px] truncate text-xs text-slate-500 dark:text-slate-400"
                            title={emp.departure.reason}
                          >
                            {emp.departure.reason}
                          </p>
                        </div>
                      ) : !emp.active_leave ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                          {t('employees.statusAvailable')}
                        </span>
                      ) : emp.active_leave.type === 'conge' ? (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
                          {t('employees.statusInConge')} · {formatDays(emp.active_leave.days)} {dayUnit(emp.active_leave.days)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800">
                          {t('employees.statusInRecup')} · {formatDays(emp.active_leave.days)} {dayUnit(emp.active_leave.days)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          onClick={() => {
                            setEditing(emp);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          aria-label={t('common.edit')}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setToDelete(emp)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                          aria-label={t('common.delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <EmployeeFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        employee={editing}
        onSaved={fetchEmployees}
      />
      <EmployeeProfileModal
        open={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
        employee={selectedProfile}
        onUpdated={handleProfileUpdated}
      />
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title={t('employees.delete.title')}
        message={t('employees.delete.msg', {
          name: toDelete ? `${toDelete.first_name} ${toDelete.last_name}` : '',
        })}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
      />
    </div>
  );
}
