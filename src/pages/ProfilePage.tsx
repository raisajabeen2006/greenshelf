import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { motion } from 'motion/react';
import { User, Mail, Calendar, Gift, MessageSquare, Edit2, BookOpen, MapPin } from 'lucide-react';

export default function ProfilePage() {
  const { user, token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'donations' | 'requests'>('donations');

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar / User Info */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-3xl border border-emerald-100 p-8 shadow-sm sticky top-24"
          >
            <div className="text-center mb-8">
              <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg">
                <User className="w-12 h-12 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-emerald-950">{user?.name}</h2>
              <p className="text-emerald-800/60 text-sm">Eco-Reader since 2024</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-emerald-800/70">
                <Mail className="w-5 h-5 text-emerald-400" />
                <span className="text-sm truncate">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-emerald-800/70">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <span className="text-sm">Joined {new Date(data?.user?.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <button className="w-full mt-8 py-3 border border-emerald-200 text-emerald-700 rounded-xl font-bold hover:bg-emerald-50 transition-all flex items-center justify-center gap-2">
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="flex items-center gap-4 mb-8 border-b border-emerald-100">
            <button
              onClick={() => setActiveTab('donations')}
              className={`pb-4 px-4 font-bold transition-all relative ${
                activeTab === 'donations' ? 'text-emerald-600' : 'text-emerald-800/40 hover:text-emerald-800/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5" />
                My Donations
              </div>
              {activeTab === 'donations' && (
                <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`pb-4 px-4 font-bold transition-all relative ${
                activeTab === 'requests' ? 'text-emerald-600' : 'text-emerald-800/40 hover:text-emerald-800/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                My Requests
              </div>
              {activeTab === 'requests' && (
                <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 rounded-full" />
              )}
            </button>
          </div>

          <div className="space-y-6">
            {activeTab === 'donations' ? (
              data?.donations?.length === 0 ? (
                <div className="text-center py-20 bg-emerald-50/30 rounded-3xl border-2 border-dashed border-emerald-100">
                  <Gift className="w-12 h-12 text-emerald-200 mx-auto mb-4" />
                  <p className="text-emerald-800/60 font-medium">You haven't donated any books yet.</p>
                </div>
              ) : (
                data?.donations?.map((book: any) => (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-20 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-300">
                        {book.image_url ? (
                          <img src={book.image_url} className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                        ) : (
                          <BookOpen className="w-8 h-8" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-emerald-950">{book.title}</h4>
                        <p className="text-emerald-800/60">by {book.author}</p>
                        <div className="flex items-center gap-2 text-sm text-emerald-800/40 mt-1">
                          <MapPin className="w-3 h-3" /> {book.location}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-4 py-1.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase">
                        {book.status}
                      </span>
                      <button className="p-2 text-emerald-400 hover:text-emerald-600 transition-colors">
                        <Edit2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )
            ) : (
              data?.requests?.length === 0 ? (
                <div className="text-center py-20 bg-emerald-50/30 rounded-3xl border-2 border-dashed border-emerald-100">
                  <MessageSquare className="w-12 h-12 text-emerald-200 mx-auto mb-4" />
                  <p className="text-emerald-800/60 font-medium">You haven't requested any books yet.</p>
                </div>
              ) : (
                data?.requests?.map((req: any) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-20 bg-blue-50 rounded-xl flex items-center justify-center text-blue-300">
                        {req.image_url ? (
                          <img src={req.image_url} className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                        ) : (
                          <BookOpen className="w-8 h-8" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-emerald-950">{req.title}</h4>
                        <p className="text-emerald-800/60">by {req.author}</p>
                        <p className="text-xs text-emerald-800/40 mt-1">Requested on {new Date(req.requested_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-1.5 ${req.request_status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'} text-xs font-bold rounded-full uppercase`}>
                      {req.request_status}
                    </span>
                  </motion.div>
                ))
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
