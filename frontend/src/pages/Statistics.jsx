import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { Clock, Film, Star, TrendingUp } from 'lucide-react';
import { statsApi } from '../api/statsApi.js';
import { StatCard } from '../components/StatCard.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { formatDuration } from '../utils/formatters.js';

const CHART_COLORS = ['#E50914', '#FACC15', '#38BDF8', '#34D399', '#A78BFA', '#FB923C'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#101827] border border-white/15 rounded-xl px-3.5 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-[#F9FAFB] mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="text-gray-300">
          {entry.name}: <span className="font-bold text-white">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

export const Statistics = ({ refreshKey }) => {
  const [viewing, setViewing] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [viewData, dashData] = await Promise.all([
        statsApi.getViewing(),
        statsApi.getDashboard(),
      ]);
      setViewing(viewData);
      setDashboard(dashData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  if (loading) return <LoadingSpinner label="Analyzing viewing statistics..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchStats} />;

  if (!dashboard || dashboard.totalMovies === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-[#F9FAFB]">Viewing Statistics</h1>
        <EmptyState
          icon={TrendingUp}
          title="No analytics available yet"
          description="Add and watch movies to unlock genre breakdowns, rating distributions, and monthly viewing trends."
        />
      </div>
    );
  }

  const ratingData = Object.entries(viewing?.ratingDistribution || {}).map(([rating, count]) => ({
    rating: `${rating}★`,
    count,
  }));

  const genreData = viewing?.genreBreakdown || [];
  const monthlyData = viewing?.monthlyWatchActivity || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#F9FAFB]">Viewing Statistics</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Insights into your watch time, genre preferences, and rating patterns.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Collection"
          value={dashboard.totalMovies}
          subtitle={`${dashboard.reviewedMoviesCount} written reviews`}
          icon={Film}
          accent="primary"
        />
        <StatCard
          title="Total Watch Time"
          value={`${viewing.totalWatchTimeHours} hrs`}
          subtitle={formatDuration(viewing.totalWatchTimeMinutes)}
          icon={Clock}
          accent="emerald"
        />
        <StatCard
          title="Watched Movies"
          value={viewing.totalWatchedMovies}
          subtitle={`Avg runtime: ${formatDuration(Math.round(viewing.averageMovieDuration))}`}
          icon={TrendingUp}
          accent="sky"
        />
        <StatCard
          title="Avg Watched Rating"
          value={viewing.averageRating !== null ? `${viewing.averageRating}/10` : '—'}
          subtitle={`${dashboard.favoritesCount} favorites`}
          icon={Star}
          accent="rating"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre Distribution */}
        <section className="bg-[#243044] border border-white/10 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-[#F9FAFB] mb-4">Genre Distribution</h2>
          {genreData.length === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">No genre data available.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genreData}
                    dataKey="count"
                    nameKey="genre"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {genreData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex flex-wrap gap-3 mt-3 justify-center">
            {genreData.slice(0, 6).map((g, idx) => (
              <span key={g.genre} className="inline-flex items-center gap-1.5 text-xs text-gray-300">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                {g.genre} ({g.count})
              </span>
            ))}
          </div>
        </section>

        {/* Rating Distribution */}
        <section className="bg-[#243044] border border-white/10 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-[#F9FAFB] mb-4">Rating Distribution (1–10)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="rating" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Movies" fill="#FACC15" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Monthly Viewing Activity */}
        <section className="bg-[#243044] border border-white/10 rounded-2xl p-5 shadow-lg lg:col-span-2">
          <h2 className="text-base font-bold text-[#F9FAFB] mb-4">Monthly Viewing Activity</h2>
          {monthlyData.length === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">
              Mark movies as Watched to track monthly viewing activity.
            </p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="watchlyRed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E50914" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#E50914" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                  <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Movies Watched"
                    stroke="#E50914"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#watchlyRed)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
