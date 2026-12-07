import React from 'react';
import { format, subDays } from 'date-fns';
import { HabitRecord } from '../../interfaces/habits';

interface HabitStatsProps {
    records: HabitRecord[];
    windowDays?: number;
}

/**
 * Calcula la racha actual y el porcentaje de cumplimiento en base a los registros reales.
 */
export const calculateHabitMetrics = (records: HabitRecord[], windowDays = 7) => {
    const completedDates = new Set(
        records.filter((record) => record.progress.completed).map((record) => record.date)
    );

    let streak = 0;
    const today = new Date();
    for (let offset = 0; offset < 365; offset++) {
        const key = format(subDays(today, offset), 'yyyy-MM-dd');
        if (completedDates.has(key)) {
            streak += 1;
        } else if (offset === 0) {
            // Si hoy aún no se marca, permite continuar contando desde ayer
            continue;
        } else {
            break;
        }
    }

    let completedInWindow = 0;
    for (let offset = 0; offset < windowDays; offset++) {
        const key = format(subDays(today, offset), 'yyyy-MM-dd');
        if (completedDates.has(key)) {
            completedInWindow += 1;
        }
    }

    const rate = windowDays > 0 ? Math.round((completedInWindow / windowDays) * 100) : 0;

    return {
        streak,
        completedInWindow,
        rate,
    };
};

const HabitStats: React.FC<HabitStatsProps> = ({ records, windowDays = 7 }) => {
    const { streak, completedInWindow, rate } = calculateHabitMetrics(records, windowDays);

    return (
        <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Racha actual</p>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">{streak} días</p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Últimos {windowDays} días</p>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                    {completedInWindow} / {windowDays}
                </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
                <p className="text-xs text-[var(--text-muted)]">Cumplimiento</p>
                <p className="mt-1 text-lg font-bold text-[var(--status-success)]">{rate}%</p>
            </div>
        </div>
    );
};

export default HabitStats;
