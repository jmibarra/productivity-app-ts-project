import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog';
import { useToast } from '../ui/Toast';

const profileSchema = z.object({
    fullName: z.string().trim().min(2, 'El nombre completo es obligatorio'),
    username: z.string().trim().min(2, 'El usuario es obligatorio'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

/**
 * Pantalla unificada de Cuenta y Configuración conectada a los endpoints reales de usuario y sesión.
 */
export const AccountSettingsPage: React.FC = () => {
    const { user, updateProfile, logout, deleteAccount } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            fullName: user?.fullName ?? '',
            username: user?.username ?? '',
        },
    });

    useEffect(() => {
        if (user) {
            reset({ fullName: user.fullName, username: user.username });
        }
    }, [user, reset]);

    const onSubmit = async (values: ProfileFormValues) => {
        try {
            await updateProfile(values);
            toast({ title: 'Perfil actualizado', variant: 'success' });
        } catch {
            toast({ title: 'No se pudo actualizar el perfil', variant: 'error' });
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        try {
            await deleteAccount();
            toast({ title: 'Cuenta eliminada', variant: 'success' });
            navigate('/login');
        } catch {
            toast({ title: 'No se pudo eliminar la cuenta', variant: 'error' });
        } finally {
            setIsDeleting(false);
            setConfirmDeleteOpen(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Cuenta y configuración</h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Administra tu perfil y sesión activa.
                </p>
            </div>

            <section className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Información del perfil</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Correo registrado: {user?.email}</p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 max-w-md space-y-4">
                    <Input label="Nombre completo" error={errors.fullName?.message} {...register('fullName')} />
                    <Input label="Nombre de usuario" error={errors.username?.message} {...register('username')} />
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
                    </Button>
                </form>
            </section>

            <section className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Sesión</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Cierra tu sesión actual en este navegador sin afectar otros dispositivos.
                </p>
                <div className="mt-4">
                    <Button variant="outline" onClick={handleLogout}>
                        Cerrar sesión
                    </Button>
                </div>
            </section>

            <section className="rounded-[var(--radius-lg)] border border-red-200 bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--status-danger)]">Zona de peligro</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Eliminar tu cuenta borra permanentemente tus listas, tareas, notas, hábitos y registros.
                </p>
                <div className="mt-4">
                    <Button variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
                        Eliminar cuenta
                    </Button>
                </div>
            </section>

            <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
                <DialogContent>
                    <DialogTitle>Confirmar eliminación de cuenta</DialogTitle>
                    <DialogDescription className="mt-2">
                        Esta acción es irreversible y eliminará todos tus datos almacenados.
                    </DialogDescription>
                    <div className="mt-6 flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setConfirmDeleteOpen(false)}>
                            Cancelar
                        </Button>
                        <Button variant="danger" disabled={isDeleting} onClick={handleDeleteAccount}>
                            {isDeleting ? 'Eliminando...' : 'Sí, eliminar mi cuenta'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};
