import React from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { HabitRecord } from '../../../interfaces/habits';

interface HabitWeekRecordsProps {
    startDate: string;
    records: HabitRecord[];
    onShiftWeek: (deltaDays: number) => void;
    onToggleDate: (date: string, existing?: HabitRecord) => void;
}

/**
 * Grilla semanal de 7 días para registrar cumplimiento diario (YYYY-MM-DD).
 */
const HabitWeekRecords: React.FC<HabitWeekRecordsProps> = ({
    startDate,
    records,
    onShiftWeek,
    onToggleDate,
}) => {
    const start = parseISO(startDate);
    const days = Array.from({ length: 7 }, (_, index) => {
        const current = addDays(start, index);
        return {
            dateKey: format(current, 'yyyy-MM-dd'),
            dayLabel: format(current, 'EEE', { locale: es }),
            dayNumber: format(current, 'd'),
        };
    });

    const recordByDate = new Map(records.map((record) => [record.date, record]));

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Ventana de 7 días ({days[0].dateKey} — {days[6].dateKey})
                </span>
                <div className="flex gap-1">
                    <button
                        type="button"
                        aria-label="Semana anterior"
                        onClick={() => onShiftWeek(-7)}
                        className="rounded border border-[var(--border-default)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        aria-label="Semana siguiente"
                        onClick={() => onShiftWeek(7)}
                        className="rounded border border-[var(--border-default)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
                {days.map((day) => {
                    const existing = recordByDate.get(day.dateKey);
                    const isCompleted = Boolean(existing?.progress.completed);
                    return (
                        <button
                            key={day.dateKey}
                            type="button"
                            onClick={() => onToggleDate(day.dateKey, existing)}
                            aria-label={`Registrar ${day.dateKey}`}
                            className={`flex flex-col items-center justify-center rounded-[var(--radius-md)] border py-2.5 transition-colors cursor-pointer ${
                                isCompleted
                                    ? 'border-[var(--status-success)] bg-green-50 text-[var(--status-success)]'
                                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                            }`}
                        >
                            <span className="text-[11px] uppercase">{day.dayLabel}</span>
                            <span className="mt-0.5 text-sm font-semibold">{day.dayNumber}</span>
                            <span className="mt-1 flex h-4 w-4 items-center justify-center">
                                {isCompleted && <Check className="h-3.5 w-3.5" />}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default HabitWeekRecords;
