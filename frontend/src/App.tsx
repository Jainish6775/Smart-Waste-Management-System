import { AuthProvider } from './context/AuthContext';
import { LiveEventProvider } from './context/LiveEventContext';
import { ThemeProvider } from './context/ThemeContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LiveEventProvider>
          <AppRouter />
        </LiveEventProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
