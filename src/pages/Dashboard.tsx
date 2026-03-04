import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { BookOpen, Gift, MessageSquare, PlusCircle, Search, TrendingUp, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get('/profile', token)
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [token]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-emerald-950">Welcome back, {user?.name}! 👋</h1>
          <p className="text-emerald-800/60 mt-2">Here's what's happening with your GreenShelf activity.</p>
        </motion.div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: 'Books Donated', value: data?.donations?.length || 0, icon: Gift, color: 'bg-emerald-500' },
          { label: 'Books Requested', value: data?.requests?.length || 0, icon: MessageSquare, color: 'bg-blue-500' },
          { label: 'Impact Points', value: (data?.donations?.length || 0) * 50, icon: TrendingUp, color: 'bg-orange-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm flex items-center gap-6"
          >
            <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-white`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <div className="text-3xl font-bold text-emerald-950">{stat.value}</div>
              <div className="text-emerald-800/60 font-medium">{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-emerald-950 flex items-center gap-2">
                <Clock className="w-6 h-6 text-emerald-600" />
                Recent Activity
              </h2>
            </div>
            <div className="space-y-4">
              {data?.donations?.length === 0 && data?.requests?.length === 0 ? (
                <div className="bg-emerald-50/50 border-2 border-dashed border-emerald-200 rounded-3xl p-12 text-center">
                  <BookOpen className="w-12 h-12 text-emerald-300 mx-auto mb-4" />
                  <p className="text-emerald-800/60 font-medium">No activity yet. Start by donating or requesting a book!</p>
                </div>
              ) : (
                <>
                  {data?.donations?.slice(0, 3).map((book: any) => (
                    <div key={book.id} className="bg-white p-4 rounded-2xl border border-emerald-50 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-bold">
                          {book.title[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-emerald-900">{book.title}</h4>
                          <p className="text-sm text-emerald-800/60">Donated on {new Date(book.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase">Donated</span>
                    </div>
                  ))}
                  {data?.requests?.slice(0, 3).map((req: any) => (
                    <div key={req.id} className="bg-white p-4 rounded-2xl border border-emerald-50 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">
                          {req.title[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-emerald-900">{req.title}</h4>
                          <p className="text-sm text-emerald-800/60">Requested on {new Date(req.requested_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 ${req.request_status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'} text-xs font-bold rounded-full uppercase`}>
                        {req.request_status}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-emerald-950">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-4">
            <Link
              to="/donate"
              className="p-6 bg-emerald-600 text-white rounded-3xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all group"
            >
              <PlusCircle className="w-8 h-8 mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold">Donate a Book</h3>
              <p className="text-emerald-100 text-sm mt-1">Give your books a new life and help someone learn.</p>
            </Link>
            <Link
              to="/request"
              className="p-6 bg-white text-emerald-700 border border-emerald-100 rounded-3xl shadow-sm hover:shadow-md transition-all group"
            >
              <Search className="w-8 h-8 mb-4 text-emerald-600 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold">Find a Book</h3>
              <p className="text-emerald-800/60 text-sm mt-1">Search through our community library for your next read.</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
