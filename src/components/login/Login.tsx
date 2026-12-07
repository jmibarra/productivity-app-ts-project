import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/Toast';

const loginSchema = z.object({
    email: z.string().trim().email('Ingresa un correo válido'),
    password: z.string().min(1, 'Ingresa tu contraseña'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    if (isAuthenticated) {
        return <Navigate to="/todos" replace />;
    }

    const onSubmit = async (values: LoginFormValues) => {
        setSubmitError(null);
        try {
            await login(values);
            toast({ title: 'Sesión iniciada', variant: 'success' });
            navigate('/todos');
        } catch {
            setSubmitError('Credenciales inválidas. Verifica tu correo y contraseña.');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4">
            <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-sm">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Iniciar sesión</h1>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                        Accede a tus tareas, notas y hábitos diarios.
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
                        label="Correo electrónico"
                        type="email"
                        placeholder="nombre@correo.com"
                        error={errors.email?.message}
                        {...register('email')}
                    />
                    <Input
                        label="Contraseña"
                        type="password"
                        placeholder="••••••••"
                        error={errors.password?.message}
                        {...register('password')}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Ingresando...' : 'Ingresar'}
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
                    ¿No tienes cuenta?{' '}
                    <Link to="/register" className="font-medium text-[var(--accent-primary)] hover:underline">
                        Regístrate aquí
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
