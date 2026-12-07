import { Navigate, Route, Routes } from 'react-router-dom';
import Tasks from './components/tasks/Tasks';
import Habits from './components/habits/Habits';
import Notes from './components/notes/Notes';
import Login from './components/login/Login';
import Register from './components/register/Register';
import ProtectedRoute from './components/login/ProtectedRoute';
import { AccountSettingsPage } from './components/account/AccountSettingsPage';
import { Toaster } from './components/ui/Toast';

function App() {
    return (
        <>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<Navigate to="/todos" replace />} />
                <Route
                    path="/todos"
                    element={
                        <ProtectedRoute>
                            <Tasks />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/notes"
                    element={
                        <ProtectedRoute>
                            <Notes />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/habits"
                    element={
                        <ProtectedRoute>
                            <Habits />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/account"
                    element={
                        <ProtectedRoute>
                            <AccountSettingsPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/todos" replace />} />
            </Routes>
            <Toaster />
        </>
    );
}

export default App;
