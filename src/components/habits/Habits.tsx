import React, { useEffect, useState } from 'react';
import { addDays, endOfMonth, format, startOfMonth, subDays } from 'date-fns';
import { Plus } from 'lucide-react';
import { Habit, HabitRecord } from '../../interfaces/habits';
import {
    useCreateHabit,
    useCreateHabitRecord,
    useDeleteHabit,
    useHabitRecordsRange,
    useHabits,
    useUpdateHabit,
    useUpdateHabitRecord,
} from '../../hooks/useHabits';
import HabitsList from './HabitsList';
import HabitStats from './HabitStats';
import HabitWeekRecords from './records/HabitWeekRecords';
import HabitMonthRecors from './records/HabitMonthRecors';
import HabitYearGrid, { getAnnualRangeStart } from './records/HabitYearGrid';
import CreateHabitModal, { HabitFormValues } from './modal/CreateHabitModal';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { useToast } from '../ui/Toast';

const Habits: React.FC = () => {
    const { toast } = useToast();
    const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
    const [weekStart, setWeekStart] = useState(() => format(subDays(new Date(), 6), 'yyyy-MM-dd'));
    const [modalOpen, setModalOpen] = useState(false);
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

    const habitsQuery = useHabits(1, 50);
    const habits = habitsQuery.data?.habits ?? [];

    useEffect(() => {
        if (!selectedHabitId && habits.length > 0) {
            setSelectedHabitId(habits[0]._id);
        } else if (selectedHabitId && habits.length > 0 && !habits.some((h) => h._id === selectedHabitId)) {
            setSelectedHabitId(habits[0]._id);
        }
    }, [habits, selectedHabitId]);

    const activeHabit = habits.find((item) => item._id === selectedHabitId) ?? null;

    const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(new Date()), 'yyyy-MM-dd');
    const weekEnd = format(addDays(new Date(weekStart), 6), 'yyyy-MM-dd');
    const yearStart = getAnnualRangeStart();
    const todayKey = format(new Date(), 'yyyy-MM-dd');
    const rangeStart = [weekStart, monthStart, yearStart].sort()[0];
    const rangeEnd = [weekEnd, monthEnd, todayKey].sort().slice(-1)[0];

    const recordsQuery = useHabitRecordsRange(activeHabit?._id ?? '', rangeStart, rangeEnd);
    const records = recordsQuery.data ?? [];

    const createHabit = useCreateHabit();
    const updateHabit = useUpdateHabit();
    const deleteHabit = useDeleteHabit();
    const createRecord = useCreateHabitRecord();
    const updateRecord = useUpdateHabitRecord();

    const handleSaveHabit = async (values: HabitFormValues) => {
        const payload = {
            name: values.name,
            description: values.description || undefined,
            icon: values.icon,
            goal: { type: values.goalType, target: values.goalTarget },
            frequency: { type: values.frequencyType },
        };

        try {
            if (editingHabit) {
                await updateHabit.mutateAsync({ id: editingHabit._id, payload });
                toast({ title: 'Hábito actualizado', variant: 'success' });
            } else {
                const created = await createHabit.mutateAsync(payload);
                setSelectedHabitId(created._id);
                toast({ title: 'Hábito creado', variant: 'success' });
            }
            setModalOpen(false);
            setEditingHabit(null);
        } catch {
            toast({ title: 'No se pudo guardar el hábito', variant: 'error' });
        }
    };

    const handleDeleteHabit = async (habitId: string) => {
        try {
            await deleteHabit.mutateAsync(habitId);
            if (selectedHabitId === habitId) setSelectedHabitId(null);
            toast({ title: 'Hábito eliminado', variant: 'success' });
            setModalOpen(false);
            setEditingHabit(null);
        } catch {
            toast({ title: 'No se pudo eliminar el hábito', variant: 'error' });
        }
    };

    const handleToggleDate = async (date: string, existing?: HabitRecord) => {
        if (!activeHabit) return;
        try {
            if (existing) {
                await updateRecord.mutateAsync({
                    habitId: activeHabit._id,
                    habitRecordId: existing._id,
                    payload: {
                        progress: {
                            completed: !existing.progress.completed,
                            amount: !existing.progress.completed ? activeHabit.goal.target : 0,
                        },
                    },
                });
            } else {
                await createRecord.mutateAsync({
                    habitId: activeHabit._id,
                    payload: {
                        date,
                        progress: {
                            completed: true,
                            amount: activeHabit.goal.target,
                        },
                    },
                });
            }
        } catch {
            toast({ title: 'No se pudo actualizar el registro', variant: 'error' });
        }
    };

    const handleShiftWeek = (deltaDays: number) => {
        setWeekStart((prev) => format(addDays(new Date(prev), deltaDays), 'yyyy-MM-dd'));
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Hábitos</h1>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Registra tu constancia diaria y revisa tus rachas reales.
                    </p>
                </div>
                <Button
                    onClick={() => {
                        setEditingHabit(null);
                        setModalOpen(true);
                    }}
                >
                    <Plus className="h-4 w-4" />
                    <span>Nuevo hábito</span>
                </Button>
            </div>

            {habitsQuery.isLoading ? (
                <div className="space-y-3">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-40 w-full" />
                </div>
            ) : habitsQuery.isError ? (
                <div
                    role="alert"
                    className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-4 text-sm text-[var(--status-danger)]"
                >
                    No se pudieron cargar los hábitos. Intenta nuevamente.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <HabitsList
                            habits={habits}
                            selectedHabitId={activeHabit?._id ?? null}
                            onSelectHabit={(habit) => setSelectedHabitId(habit._id)}
                            onEditHabit={(habit) => {
                                setEditingHabit(habit);
                                setModalOpen(true);
                            }}
                            onDeleteHabit={handleDeleteHabit}
                        />
                    </div>

                    <div className="lg:col-span-7">
                        {activeHabit ? (
                            <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
                                <div>
                                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                                        {activeHabit.name}
                                    </h2>
                                    {activeHabit.description && (
                                        <p className="text-sm text-[var(--text-secondary)]">
                                            {activeHabit.description}
                                        </p>
                                    )}
                                </div>

                                <HabitStats records={records} windowDays={7} />

                                <Tabs defaultValue="week">
                                    <TabsList>
                                        <TabsTrigger value="week">Semana</TabsTrigger>
                                        <TabsTrigger value="month">Mes</TabsTrigger>
                                        <TabsTrigger value="year">Año</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="week">
                                        <HabitWeekRecords
                                            startDate={weekStart}
                                            records={records}
                                            onShiftWeek={handleShiftWeek}
                                            onToggleDate={handleToggleDate}
                                        />
                                    </TabsContent>

                                    <TabsContent value="month">
                                        <HabitMonthRecors records={records} onToggleDate={handleToggleDate} />
                                    </TabsContent>

                                    <TabsContent value="year">
                                        <HabitYearGrid
                                            records={records}
                                            goalTarget={activeHabit.goal.target}
                                            onToggleDate={handleToggleDate}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </div>
                        ) : (
                            <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                                Selecciona un hábito para ver y registrar su progreso.
                            </div>
                        )}
                    </div>
                </div>
            )}

            <CreateHabitModal
                open={modalOpen}
                habit={editingHabit}
                isSubmitting={createHabit.isPending || updateHabit.isPending}
                onClose={() => {
                    setModalOpen(false);
                    setEditingHabit(null);
                }}
                onSubmit={handleSaveHabit}
                onDelete={editingHabit ? () => handleDeleteHabit(editingHabit._id) : undefined}
            />
        </div>
    );
};

export default Habits;
