import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { BookOpen, Leaf, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function LandingPage() {
  const [stats, setStats] = useState({ totalBooks: 0, totalDonations: 0, totalUsers: 0 });

  useEffect(() => {
    api.get('/stats').then(setStats).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[600px] h-[600px] bg-emerald-50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[400px] h-[400px] bg-emerald-50 rounded-full blur-3xl opacity-50" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold mb-6">
                <Leaf className="w-4 h-4" />
                Join the Sustainable Reading Movement
              </span>
              <h1 className="text-5xl md:text-7xl font-bold text-emerald-950 leading-tight mb-6">
                Share Knowledge. <br />
                <span className="text-emerald-600">Spread Sustainability.</span>
              </h1>
              <p className="text-xl text-emerald-800/70 mb-10 leading-relaxed">
                GreenShelf is a community-driven platform where students and book lovers 
                connect to donate and request books, reducing waste and making education accessible.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/donate"
                  className="w-full sm:w-auto px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 flex items-center justify-center gap-2 group"
                >
                  Donate a Book
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/request"
                  className="w-full sm:w-auto px-8 py-4 bg-white text-emerald-700 border-2 border-emerald-100 rounded-2xl font-bold text-lg hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                >
                  Find a Book
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-emerald-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            {[
              { label: 'Books Shared', value: stats.totalBooks, icon: BookOpen },
              { label: 'Active Donors', value: stats.totalUsers, icon: Users },
              { label: 'Trees Saved', value: Math.floor(stats.totalBooks * 0.1), icon: Leaf },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="space-y-4"
              >
                <div className="w-16 h-16 bg-emerald-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-emerald-400" />
                </div>
                <div className="text-4xl font-bold">{stat.value}+</div>
                <div className="text-emerald-300 font-medium uppercase tracking-wider text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-emerald-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-emerald-950 mb-4">How GreenShelf Works</h2>
            <p className="text-emerald-800/60 max-w-2xl mx-auto">Simple steps to make a big impact on the environment and your community.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'List Your Book', desc: 'Upload details of books you no longer need. It takes less than a minute.', step: '01' },
              { title: 'Connect', desc: 'Interested readers will request your book. You choose who to give it to.', step: '02' },
              { title: 'Hand Over', desc: 'Meet up or ship the book to its new home. Knowledge shared, planet saved!', step: '03' },
            ].map((item, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="text-6xl font-black text-emerald-50 absolute -top-4 -right-4 group-hover:text-emerald-100 transition-colors">{item.step}</div>
                <h3 className="text-xl font-bold text-emerald-900 mb-4 relative z-10">{item.title}</h3>
                <p className="text-emerald-800/70 relative z-10">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 text-emerald-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <BookOpen className="w-8 h-8 text-emerald-500" />
                <span className="text-2xl font-bold text-white">GreenShelf</span>
              </div>
              <p className="max-w-sm text-emerald-400/80 leading-relaxed">
                Empowering communities through sustainable reading. Join thousands of students 
                sharing knowledge and protecting our planet, one book at a time.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Quick Links</h4>
              <ul className="space-y-4">
                <li><Link to="/request" className="hover:text-white transition-colors">Find Books</Link></li>
                <li><Link to="/donate" className="hover:text-white transition-colors">Donate Books</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Contact</h4>
              <ul className="space-y-4 text-emerald-400/80">
                <li>hello@greenshelf.org</li>
                <li>+1 (555) 123-4567</li>
                <li>San Francisco, CA</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-emerald-900 text-center text-sm text-emerald-500">
            © {new Date().getFullYear()} GreenShelf. All rights reserved. Built for a greener future.
          </div>
        </div>
      </footer>
    </div>
  );
}
