import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import AppRoutes from '@/routes/AppRoutes';

/**
 * Root application component providing router and global UI context.
 */
export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
