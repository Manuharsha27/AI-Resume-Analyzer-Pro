import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  ArrowLeft, Clock, TrendingUp, TrendingDown, 
  Award, Calendar, FileText, Trash2, RefreshCw 
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const HistoryPage = () => {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/history')
      setHistory(res.data.items)
    } catch (error) {
      console.error('Failed to fetch history:', error)
      toast.error('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-500/10 border-green-500/30'
    if (score >= 60) return 'bg-yellow-500/10 border-yellow-500/30'
    return 'bg-red-500/10 border-red-500/30'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 rounded-full border-4 border-primary-500 border-t-transparent"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-dark-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Analyzer
          </Link>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Analysis History</h1>
              <p className="text-dark-400">View your past resume analyses and track improvements</p>
            </div>
            <button
              onClick={fetchHistory}
              className="p-3 rounded-xl glass-card text-dark-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-4 mb-8"
          >
            <div className="glass-card rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold gradient-text">{history.length}</div>
              <div className="text-sm text-dark-500 mt-1">Total Analyses</div>
            </div>
            <div className="glass-card rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-green-400">
                {Math.max(...history.map(h => h.ats_score)).toFixed(1)}%
              </div>
              <div className="text-sm text-dark-500 mt-1">Best Score</div>
            </div>
            <div className="glass-card rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-primary-400">
                {(history.reduce((a, b) => a + b.ats_score, 0) / history.length).toFixed(1)}%
              </div>
              <div className="text-sm text-dark-500 mt-1">Average Score</div>
            </div>
          </motion.div>
        )}

        {/* History List */}
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-2xl p-12 text-center"
          >
            <FileText className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No analyses yet</h3>
            <p className="text-dark-400 mb-6">Upload your first resume to get started</p>
            <Link to="/" className="btn-primary inline-flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Go to Analyzer
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {history.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`glass-card rounded-2xl p-6 border ${getScoreBg(item.ats_score)} hover-lift`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getScoreBg(item.ats_score)}`}>
                      <span className={`text-xl font-bold ${getScoreColor(item.ats_score)}`}>
                        {item.grade}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-2xl font-bold ${getScoreColor(item.ats_score)}`}>
                          {item.ats_score}%
                        </span>
                        <span className="text-sm text-dark-500">ATS Score</span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-dark-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          {item.missing_skills_count} missing skills
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/?report=${item.id}`}
                      className="px-4 py-2 rounded-lg glass-card text-sm text-dark-300 hover:text-white transition-colors"
                    >
                      View Report
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default HistoryPage