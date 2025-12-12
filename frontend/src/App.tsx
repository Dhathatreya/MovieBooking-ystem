
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ShowsProvider } from './context/ShowsContext';
import { BookingProvider } from './context/BookingContext';
import { Navbar } from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { HomePage } from './pages/HomePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { BookingPage } from './pages/BookingPage';
import { BookingStatusPage } from './pages/BookingStatusPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ShowsProvider>
          <BookingProvider>
            <div className="min-h-screen relative bg-slate-950 text-white selection:bg-indigo-500/30 overflow-hidden">
              {/* Background Elements */}
              <div className="fixed inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
              <div className="fixed -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-violet-600/30 blur-[100px]" />
              <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[800px] w-[800px] rounded-full bg-indigo-900/20 blur-[120px]" />
              <div className="fixed -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-600/30 blur-[100px]" />

              <div className="relative z-10">
                <Navbar />
                <Routes>
                  {/* Public Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Protected Routes */}
                  <Route element={<PrivateRoute />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/booking/:id" element={<BookingPage />} />
                    <Route path="/booking/status/:bookingId" element={<BookingStatusPage />} />
                  </Route>

                  {/* Admin Routes */}
                  <Route element={<PrivateRoute requiredRole="ADMIN" />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </div>
          </BookingProvider>
        </ShowsProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
