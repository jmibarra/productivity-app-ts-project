import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CheckSquare, FileText, CalendarCheck2, Settings, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Sheet, SheetContent, SheetTrigger } from '../ui/Sheet';
import { Button } from '../ui/Button';

const NAV_ITEMS = [
    { to: '/todos', label: 'Tareas', icon: CheckSquare },
    { to: '/notes', label: 'Notas', icon: FileText },
    { to: '/habits', label: 'Hábitos', icon: CalendarCheck2 },
    { to: '/account', label: 'Cuenta', icon: Settings },
] as const;

interface AppShellProps {
    children: React.ReactNode;
}

/**
 * Contenedor principal responsive con barra lateral fija en desktop y cajón en móvil.
 */
export const AppShell: React.FC<AppShellProps> = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const renderNavContent = (onNavigate?: () => void) => (
        <div className="flex h-full flex-col justify-between">
            <div>
                <div className="mb-6 flex items-center gap-2.5 px-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-sm font-bold text-white">
                        P
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">Productivity App</p>
                        <p className="text-xs text-[var(--text-muted)]">Espacio personal</p>
                    </div>
                </div>

                <nav className="flex flex-col gap-1" aria-label="Navegación principal">
                    {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                                }`
                            }
                        >
                            <Icon className="h-4 w-4" />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            <div className="border-t border-[var(--border-default)] pt-4">
                <div className="mb-3 px-2">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{user?.fullName}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">{user?.email}</p>
                </div>
                <Button variant="ghost" className="w-full justify-start text-[var(--text-secondary)]" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    <span>Cerrar sesión</span>
                </Button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <aside className="hidden w-64 shrink-0 border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4 md:block">
                {renderNavContent()}
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-14 items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Abrir menú">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent>{renderNavContent(() => setMobileOpen(false))}</SheetContent>
                    </Sheet>
                    <span className="text-sm font-semibold">Productivity App</span>
                    <div className="w-9" />
                </header>

                <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</main>
            </div>
        </div>
    );
};
