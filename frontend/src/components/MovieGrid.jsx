import { MovieCard } from './MovieCard.jsx';

export const MovieGrid = ({ movies, onToggleFavorite, onStatusChange }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onToggleFavorite={onToggleFavorite}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
};
