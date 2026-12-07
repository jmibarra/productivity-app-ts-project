import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/Toast';

const registerSchema = z.object({
    fullName: z.string().trim().min(2, 'Ingresa tu nombre completo'),
    username: z.string().trim().min(2, 'Ingresa un nombre de usuario'),
    email: z.string().trim().email('Ingresa un correo válido'),
    password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const Register: React.FC = () => {
    const { isAuthenticated, register: registerUser } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
    });

    if (isAuthenticated) {
        return <Navigate to="/todos" replace />;
    }

    const onSubmit = async (values: RegisterFormValues) => {
        setSubmitError(null);
        try {
            await registerUser(values);
            toast({ title: 'Cuenta creada', variant: 'success' });
            navigate('/todos');
        } catch {
            setSubmitError('No se pudo crear la cuenta. Verifica si el correo ya existe.');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4">
            <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-sm">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Crear cuenta</h1>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Comienza a organizar tus proyectos en un solo lugar.
                    </p>
                </div>

                {submitError && (
                    <div
                        role="alert"
                        className="mb-4 rounded-[var(--radius-sm)] border border-red-200 bg-red-50 px-3 py-2 text-sm text-[var(--status-danger)]"
                    >
                        {submitError}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <Input
                        label="Nombre completo"
                        placeholder="Juan Pérez"
                        error={errors.fullName?.message}
                        {...register('fullName')}
                    />
                    <Input
                        label="Usuario"
                        placeholder="juanp"
                        error={errors.username?.message}
                        {...register('username')}
                    />
                    <Input
                        label="Correo electrónico"
                        type="email"
                        placeholder="nombre@correo.com"
                        error={errors.email?.message}
                        {...register('email')}
                    />
                    <Input
                        label="Contraseña"
                        type="password"
                        placeholder="Mínimo 6 caracteres"
                        error={errors.password?.message}
                        {...register('password')}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Creando cuenta...' : 'Registrarme'}
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login" className="font-medium text-[var(--accent-primary)] hover:underline">
                        Inicia sesión
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
