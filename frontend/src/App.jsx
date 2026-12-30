import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Search from './pages/Search';
import SafeSearch from './pages/SafeSearch';
import SafeZone from './pages/SafeZone';
import Detail from './pages/Detail';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col font-sans text-gray-800 bg-gray-50/50">
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900 tracking-tight m-0">
              SiberSeyyah
            </h2>
            <div className="text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
              DAST Playground
            </div>
          </div>
        </header>
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/search" element={
              <ProtectedRoute><Search /></ProtectedRoute>
            } />
            <Route path="/safe-search" element={
              <ProtectedRoute><SafeSearch /></ProtectedRoute>
            } />
            <Route path="/safe-zone" element={
              <ProtectedRoute><SafeZone /></ProtectedRoute>
            } />
            <Route path="/item/:id" element={
              <ProtectedRoute><Detail /></ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
