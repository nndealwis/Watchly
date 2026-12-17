import { useState } from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { Navbar } from './components/Navbar.jsx';
import { MovieForm } from './components/MovieForm.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { AllMovies } from './pages/AllMovies.jsx';
import { Watchlist } from './pages/Watchlist.jsx';
import { WatchedMovies } from './pages/WatchedMovies.jsx';
import { Favorites } from './pages/Favorites.jsx';
import { MovieDetails } from './pages/MovieDetails.jsx';
import { Statistics } from './pages/Statistics.jsx';
import { movieApi } from './api/movieApi.js';

const AppShell = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { showToast } = useToast();

  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  const openAddModal = () => {
    setEditingMovie(null);
    setModalOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingMovie(movie);
    setModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingMovie) {
        await movieApi.update(editingMovie.id, payload);
        showToast(`"${payload.title}" updated successfully`, 'success');
      } else {
        await movieApi.create(payload);
        showToast(`"${payload.title}" added to Watchly`, 'success');
      }
      setModalOpen(false);
      setEditingMovie(null);
      triggerRefresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101827] text-[#F9FAFB] flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} onAddMovie={openAddModal} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Routes>
            <Route
              path="/"
              element={<Dashboard onAddMovie={openAddModal} refreshKey={refreshKey} />}
            />
            <Route
              path="/movies"
              element={<AllMovies onAddMovie={openAddModal} refreshKey={refreshKey} />}
            />
            <Route
              path="/watchlist"
              element={<Watchlist onAddMovie={openAddModal} refreshKey={refreshKey} />}
            />
            <Route
              path="/watched"
              element={<WatchedMovies refreshKey={refreshKey} />}
            />
            <Route
              path="/favorites"
              element={<Favorites refreshKey={refreshKey} />}
            />
            <Route
              path="/movies/:id"
              element={
                <MovieDetails
                  onEditMovie={openEditModal}
                  refreshKey={refreshKey}
                  onMovieMutated={triggerRefresh}
                />
              }
            />
            <Route
              path="/statistics"
              element={<Statistics refreshKey={refreshKey} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <MovieForm
        isOpen={modalOpen}
        initialData={editingMovie}
        isSubmitting={submitting}
        onClose={() => {
          setModalOpen(false);
          setEditingMovie(null);
        }}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </BrowserRouter>
  );
}
