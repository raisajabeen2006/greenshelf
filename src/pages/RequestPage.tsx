import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, Tag, BookOpen, Filter, Loader2, CheckCircle } from 'lucide-react';

export default function RequestPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [requestingId, setRequestingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('query', search);
      if (category) params.append('category', category);
      const data = await api.get(`/books/search?${params.toString()}`);
      setBooks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchBooks, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  const handleRequest = async (bookId: number) => {
    if (!token) return alert('Please login to request books');
    setRequestingId(bookId);
    try {
      await api.post(`/books/request/${bookId}`, {}, token);
      setSuccessMsg('Request sent successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-emerald-950">Find Your Next Read</h1>
          <p className="text-emerald-800/60 mt-2">Browse books donated by our community members.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" />
            <input
              type="text"
              placeholder="Search by title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-emerald-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full pl-12 pr-10 py-3 bg-white border border-emerald-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all appearance-none"
            >
              <option value="">All Categories</option>
              {['Education', 'Fiction', 'Non-Fiction', 'Science', 'History', 'Other'].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 z-50 bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-emerald-50/50 h-80 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-emerald-200 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-emerald-900">No books found</h3>
          <p className="text-emerald-800/60">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {books.map((book) => (
            <motion.div
              key={book.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl border border-emerald-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden group"
            >
              <div className="aspect-[3/4] bg-emerald-50 relative overflow-hidden">
                {book.image_url ? (
                  <img
                    src={book.image_url}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-emerald-200">
                    <BookOpen className="w-20 h-20" />
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-emerald-700 text-xs font-bold rounded-full uppercase shadow-sm">
                    {book.condition}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold uppercase mb-2">
                  <Tag className="w-3 h-3" />
                  {book.category}
                </div>
                <h3 className="text-xl font-bold text-emerald-950 mb-1 line-clamp-1">{book.title}</h3>
                <p className="text-emerald-800/60 text-sm mb-4 line-clamp-1">by {book.author}</p>
                
                <div className="flex items-center gap-2 text-emerald-800/70 text-sm mb-6">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span className="line-clamp-1">{book.location}</span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs text-emerald-800/40">
                    Donated by <br />
                    <span className="font-semibold text-emerald-800/70">{book.donor_name}</span>
                  </div>
                  <button
                    onClick={() => handleRequest(book.id)}
                    disabled={requestingId === book.id}
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                  >
                    {requestingId === book.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Request'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
