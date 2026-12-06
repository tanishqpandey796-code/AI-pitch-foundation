import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import AppRoutes from '@/routes/AppRoutes';

/**
 * Root application component providing auth, router, realtime socket, and UI context.
 */
export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AuthProvider>
          <SocketProvider>
            <AppRoutes />
          </SocketProvider>
        </AuthProvider>
      </BrowserRouter>
    </AppProvider>
  );
}
