import React, { useMemo } from 'react';
import { addDays, format, isAfter, startOfDay, startOfWeek, subWeeks } from 'date-fns';
import { HabitRecord } from '../../../interfaces/habits';

const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const HEATMAP_LEVEL_COLORS = ['#EBEDF0', '#9BE9A8', '#40C463', '#30A14E', '#216E39'] as const;
const TOTAL_WEEKS = 53;

interface HabitYearGridProps {
    records: HabitRecord[];
    goalTarget: number;
    onToggleDate: (date: string, existing?: HabitRecord) => void;
    endDate?: Date;
}

/**
 * Calcula la fecha inicial (domingo) de las 53 semanas cubiertas por la vista anual.
 */
export const getAnnualRangeStart = (endDate: Date = new Date()): string => {
    const start = startOfWeek(subWeeks(startOfDay(endDate), TOTAL_WEEKS - 1), { weekStartsOn: 0 });
    return format(start, 'yyyy-MM-dd');
};

const getIntensityLevel = (record: HabitRecord | undefined, goalTarget: number): number => {
    if (!record) return 0;

    const amount = record.progress.amount ?? 0;
    const completed = record.progress.completed;
    if (!completed && amount <= 0) return 0;

    if (goalTarget <= 1) {
        if (amount > 1) return 4;
        return completed ? 3 : 0;
    }

    const effectiveAmount = record.progress.amount ?? (completed ? goalTarget : 0);
    const ratio = effectiveAmount / goalTarget;
    if (ratio <= 0) return 0;
    if (ratio <= 0.25) return 1;
    if (ratio <= 0.5) return 2;
    if (ratio < 1) return 3;
    return 4;
};

/**
 * Grilla anual estilo GitHub de 53 semanas por 7 días para visualizar constancia diaria.
 */
const HabitYearGrid: React.FC<HabitYearGridProps> = ({ records, goalTarget, onToggleDate, endDate }) => {
    const today = useMemo(() => startOfDay(endDate ?? new Date()), [endDate]);

    const { weeks, monthLabels, completedDaysCount, recordByDate } = useMemo(() => {
        const map = new Map(records.map((record) => [record.date, record]));
        const gridStart = startOfWeek(subWeeks(today, TOTAL_WEEKS - 1), { weekStartsOn: 0 });

        const builtWeeks: Array<Array<{ date: Date; key: string; isFuture: boolean }>> = [];
        let firstMonthChangeCol = TOTAL_WEEKS;
        const rawMonthMarkers = new Map<number, string>();
        let completedCount = 0;

        for (let weekIdx = 0; weekIdx < TOTAL_WEEKS; weekIdx++) {
            const weekDays: Array<{ date: Date; key: string; isFuture: boolean }> = [];
            for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
                const currentDay = addDays(gridStart, weekIdx * 7 + dayIdx);
                const key = format(currentDay, 'yyyy-MM-dd');
                const isFuture = isAfter(currentDay, today);
                weekDays.push({ date: currentDay, key, isFuture });

                if (!isFuture) {
                    if (currentDay.getDate() === 1) {
                        rawMonthMarkers.set(weekIdx, MONTH_LABELS[currentDay.getMonth()]);
                        if (weekIdx > 0 && weekIdx < firstMonthChangeCol) {
                            firstMonthChangeCol = weekIdx;
                        }
                    }
                    if (map.get(key)?.progress.completed) {
                        completedCount += 1;
                    }
                }
            }
            builtWeeks.push(weekDays);
        }

        // Muestra el mes inicial en la columna 0 solo si no se solapa con el siguiente mes
        if (!rawMonthMarkers.has(0) && firstMonthChangeCol >= 3) {
            rawMonthMarkers.set(0, MONTH_LABELS[gridStart.getMonth()]);
        }

        return {
            weeks: builtWeeks,
            monthLabels: rawMonthMarkers,
            completedDaysCount: completedCount,
            recordByDate: map,
        };
    }, [records, today]);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                    {completedDaysCount} {completedDaysCount === 1 ? 'día completado' : 'días completados'} en el último año
                </p>
            </div>

            <div className="overflow-x-auto pb-1">
                <div className="inline-block min-w-max rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
                    {/* Etiquetas de meses alineadas con cada columna de semana */}
                    <div className="mb-1 flex items-center pl-8">
                        <div className="flex gap-[3px]">
                            {weeks.map((_, weekIdx) => (
                                <div key={`month-${weekIdx}`} className="relative h-4 w-3 overflow-visible">
                                    {monthLabels.has(weekIdx) && (
                                        <span className="absolute left-0 top-0 whitespace-nowrap text-[10px] font-medium text-[var(--text-muted)]">
                                            {monthLabels.get(weekIdx)}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-1.5">
                        {/* Etiquetas de días a la izquierda */}
                        <div className="flex w-6 flex-col justify-between py-[1px] text-[10px] leading-3 text-[var(--text-muted)]">
                            <span className="h-3" />
                            <span className="h-3">Lun</span>
                            <span className="h-3" />
                            <span className="h-3">Mié</span>
                            <span className="h-3" />
                            <span className="h-3">Vie</span>
                            <span className="h-3" />
                        </div>

                        {/* Matriz 53 semanas × 7 días */}
                        <div className="flex gap-[3px]">
                            {weeks.map((week, weekIdx) => (
                                <div key={`week-${weekIdx}`} className="flex flex-col gap-[3px]">
                                    {week.map((day) => {
                                        if (day.isFuture) {
                                            return (
                                                <span
                                                    key={day.key}
                                                    aria-hidden="true"
                                                    className="pointer-events-none h-3 w-3 rounded-[2px] opacity-0"
                                                />
                                            );
                                        }

                                        const existing = recordByDate.get(day.key);
                                        const completed = Boolean(existing?.progress.completed);
                                        const level = getIntensityLevel(existing, goalTarget);
                                        const bgColor = HEATMAP_LEVEL_COLORS[level];

                                        return (
                                            <button
                                                key={day.key}
                                                type="button"
                                                onClick={() => onToggleDate(day.key, existing)}
                                                aria-label={`Registrar anual ${day.key}`}
                                                title={`${day.key} · ${completed ? 'Completado' : 'Sin completar'}`}
                                                style={{ backgroundColor: bgColor }}
                                                className="h-3 w-3 cursor-pointer rounded-[2px] border border-black/5 transition-transform hover:scale-110 focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <span>Haz clic en cualquier día para registrar o desmarcar</span>
                        <div className="flex items-center gap-1">
                            <span>Menos</span>
                            {HEATMAP_LEVEL_COLORS.map((color, idx) => (
                                <span
                                    key={`legend-${idx}`}
                                    style={{ backgroundColor: color }}
                                    className="inline-block h-3 w-3 rounded-[2px] border border-black/5"
                                />
                            ))}
                            <span>Más</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HabitYearGrid;
