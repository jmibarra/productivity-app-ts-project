import React from 'react';
import { eachDayOfInterval, endOfMonth, format, startOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { HabitRecord } from '../../../interfaces/habits';

interface HabitMonthRecorsProps {
    records: HabitRecord[];
    onToggleDate: (date: string, existing?: HabitRecord) => void;
}

/**
 * Vista mensual de cumplimiento del hábito actual.
 */
const HabitMonthRecors: React.FC<HabitMonthRecorsProps> = ({ records, onToggleDate }) => {
    const now = new Date();
    const days = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
    const recordByDate = new Map(records.map((record) => [record.date, record]));

    return (
        <div className="space-y-2">
            <p className="text-xs font-medium capitalize text-[var(--text-secondary)]">
                {format(now, 'MMMM yyyy', { locale: es })}
            </p>
            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
                {days.map((day) => {
                    const key = format(day, 'yyyy-MM-dd');
                    const existing = recordByDate.get(key);
                    const completed = Boolean(existing?.progress.completed);
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onToggleDate(key, existing)}
                            title={key}
                            className={`h-8 rounded-[var(--radius-sm)] border text-xs font-medium transition-colors cursor-pointer ${
                                completed
                                    ? 'border-[var(--status-success)] bg-[var(--status-success)] text-white'
                                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                            }`}
                        >
                            {format(day, 'd')}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default HabitMonthRecors;
