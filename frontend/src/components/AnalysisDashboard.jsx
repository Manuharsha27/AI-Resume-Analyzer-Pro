import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, AlertTriangle, CheckCircle2, XCircle, 
  Brain, Target, Award, FileText, ChevronDown, ChevronUp,
  Download, Share2, Copy, Sparkles, Zap, BookOpen,
  BarChart3, PieChart, Activity, Briefcase, GraduationCap,
  Code2, Wrench, Lightbulb, ArrowRight
} from 'lucide-react'
import { 
  Chart as ChartJS, 
  ArcElement, Tooltip, Legend, 
  RadialLinearScale, CategoryScale, LinearScale, 
  BarElement, PointElement, LineElement,
  RadarController
} from 'chart.js'
import { Doughnut, Radar, Bar } from 'react-chartjs-2'
import ReactMarkdown from 'react-markdown'

ChartJS.register(
  ArcElement, Tooltip, Legend, 
  RadialLinearScale, CategoryScale, LinearScale,
  BarElement, PointElement, LineElement
)

const AnalysisDashboard = ({ data, isLoading }) => {
  const [activeTab, setActiveTab] = useState('overview')
  const [expandedSections, setExpandedSections] = useState({
    skills: true,
    experience: false,
    education: false,
    suggestions: true,
    aiReport: false
  })

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 rounded-full border-4 border-primary-500 border-t-transparent mx-auto mb-4"
          />
          <p className="text-dark-400">AI is analyzing your resume...</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { 
    ats_score, grade, skill_match, experience_match, 
    education_match, keyword_match, format_score,
    missing_skills, suggestions, ai_suggestions,
    resume_data, job_data, created_at
  } = data

  const totalSkills = Object.values(resume_data.skills).flat().length

  // Chart Data
  const scoreChartData = {
    labels: ['Skills', 'Experience', 'Education', 'Keywords', 'Format'],
    datasets: [{
      label: 'Score',
      data: [
        skill_match.score * 100,
        experience_match.score * 100,
        education_match.score * 100,
        keyword_match.score * 100,
        format_score.score * 100
      ],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(124, 58, 237, 0.8)',
        'rgba(236, 72, 153, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)'
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(124, 58, 237, 1)',
        'rgba(236, 72, 153, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)'
      ],
      borderWidth: 2,
      borderRadius: 8
    }]
  }

  const radarData = {
    labels: ['Skills Match', 'Experience', 'Education', 'Keywords', 'Format', 'Overall'],
    datasets: [{
      label: 'Your Score',
      data: [
        skill_match.score * 100,
        experience_match.score * 100,
        education_match.score * 100,
        keyword_match.score * 100,
        format_score.score * 100,
        ats_score
      ],
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(59, 130, 246, 1)',
      pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 2
    }, {
      label: 'Target (80%)',
      data: [80, 80, 80, 80, 80, 80],
      backgroundColor: 'rgba(192, 38, 211, 0.1)',
      borderColor: 'rgba(192, 38, 211, 0.5)',
      borderWidth: 2,
      borderDash: [5, 5]
    }]
  }

  const doughnutData = {
    labels: ['Matched', 'Missing'],
    datasets: [{
      data: [
        skill_match.matched.length,
        missing_skills.length
      ],
      backgroundColor: [
        'rgba(16, 185, 129, 0.8)',
        'rgba(239, 68, 68, 0.8)'
      ],
      borderColor: [
        'rgba(16, 185, 129, 1)',
        'rgba(239, 68, 68, 1)'
      ],
      borderWidth: 2
    }]
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-500/20'
    if (score >= 60) return 'bg-yellow-500/20'
    return 'bg-red-500/20'
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'skills', label: 'Skills', icon: Code2 },
    { id: 'details', label: 'Details', icon: FileText },
    { id: 'ai', label: 'AI Report', icon: Brain },
  ]

  return (
    <section id="results" className="relative py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-4">
            <Sparkles className="w-4 h-4 text-accent-400" />
            <span className="text-sm text-dark-300">Analysis Complete</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Your <span className="gradient-text">ATS Report</span>
          </h2>
        </motion.div>

        {/* Main Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-8 mb-8 glow"
        >
          <div className="grid md:grid-cols-3 gap-8 items-center">
            {/* Circular Score */}
            <div className="flex flex-col items-center">
              <div className="score-ring">
                <svg viewBox="0 0 160 160">
                  <circle className="track" cx="80" cy="80" r="70" />
                  <circle
                    className="progress"
                    cx="80" cy="80" r="70"
                    stroke={ats_score >= 80 ? '#10b981' : ats_score >= 60 ? '#f59e0b' : '#ef4444'}
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    strokeDashoffset={`${2 * Math.PI * 70 * (1 - ats_score / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-4xl font-bold ${getScoreColor(ats_score)}`}>
                    {ats_score}%
                  </span>
                  <span className="text-sm text-dark-400 mt-1">ATS Score</span>
                </div>
              </div>
              <div className={`mt-4 px-4 py-2 rounded-full ${getScoreBg(ats_score)}`}>
                <span className={`font-bold ${getScoreColor(ats_score)}`}>Grade {grade}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Skills Found', value: totalSkills, icon: Code2, color: 'blue' },
                { label: 'Missing Skills', value: missing_skills.length, icon: AlertTriangle, color: 'red' },
                { label: 'Experience', value: `${experience_match.resume_years || 0}y`, icon: Briefcase, color: 'purple' },
                { label: 'Education', value: resume_data.education.length, icon: GraduationCap, color: 'pink' },
              ].map((stat, i) => {
                const Icon = stat.icon
                const colorClasses = {
                  blue: 'from-primary-500/20 to-primary-600/20 text-primary-400',
                  red: 'from-red-500/20 to-red-600/20 text-red-400',
                  purple: 'from-accent-500/20 to-accent-600/20 text-accent-400',
                  pink: 'from-pink-500/20 to-pink-600/20 text-pink-400'
                }
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className={`glass-card rounded-2xl p-4 bg-gradient-to-br ${colorClasses[stat.color]}`}
                  >
                    <Icon className="w-5 h-5 mb-2" />
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-dark-400">{stat.label}</div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/25'
                    : 'glass-card text-dark-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Bar Chart */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary-400" />
                  Score Breakdown
                </h3>
                <Bar 
                  data={scoreChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                      },
                      x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                      }
                    },
                    plugins: {
                      legend: { display: false }
                    }
                  }}
                />
              </div>

              {/* Radar Chart */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent-400" />
                  Performance Radar
                </h3>
                <Radar
                  data={radarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        pointLabels: { color: '#94a3b8' },
                        ticks: { display: false }
                      }
                    },
                    plugins: {
                      legend: {
                        labels: { color: '#94a3b8' }
                      }
                    }
                  }}
                />
              </div>

              {/* Doughnut Chart */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-green-400" />
                  Skills Match
                </h3>
                <div className="max-w-xs mx-auto">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: { color: '#94a3b8', padding: 20 }
                        }
                      }
                    }}
                  />
                </div>
                <div className="mt-4 text-center">
                  <p className="text-sm text-dark-400">
                    Matched <span className="text-green-400 font-semibold">{skill_match.matched.length}</span> of{' '}
                    <span className="text-white font-semibold">{skill_match.total_job_skills}</span> required skills
                  </p>
                </div>
              </div>

              {/* Suggestions Preview */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-400" />
                  Top Suggestions
                </h3>
                <div className="space-y-3">
                  {suggestions.slice(0, 4).map((suggestion, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-dark-800/50"
                    >
                      <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-yellow-400 font-bold">{i + 1}</span>
                      </div>
                      <p className="text-sm text-dark-300 leading-relaxed">{suggestion}</p>
                    </motion.div>
                  ))}
                </div>
                {suggestions.length > 4 && (
                  <button
                    onClick={() => setActiveTab('details')}
                    className="mt-4 text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1"
                  >
                    View all suggestions <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'skills' && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Matched Skills */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    Matched Skills ({skill_match.matched.length})
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skill_match.matched.map((skill, i) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-sm font-medium border border-green-500/30"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              {missing_skills.length > 0 && (
                <div className="glass-card rounded-2xl p-6 border border-red-500/20">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-400" />
                      Missing Skills ({missing_skills.length})
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {missing_skills.map((skill, i) => (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-sm font-medium border border-red-500/30"
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-dark-400">
                    Consider adding these skills to your resume or learning them to improve your match.
                  </p>
                </div>
              )}

              {/* Skills by Category */}
              <div className="grid md:grid-cols-2 gap-6">
                {Object.entries(resume_data.skills).map(([category, skills]) => {
                  if (skills.length === 0) return null
                  const categoryNames = {
                    programming: 'Programming Languages',
                    web_frontend: 'Frontend Development',
                    web_backend: 'Backend Development',
                    databases: 'Databases',
                    cloud_devops: 'Cloud & DevOps',
                    ai_ml: 'AI & Machine Learning',
                    mobile: 'Mobile Development',
                    soft_skills: 'Soft Skills',
                    tools: 'Tools & Platforms'
                  }
                  return (
                    <motion.div
                      key={category}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="glass-card rounded-2xl p-5"
                    >
                      <h4 className="text-sm font-semibold text-dark-300 mb-3 uppercase tracking-wider">
                        {categoryNames[category] || category}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 rounded-md bg-primary-500/10 text-primary-400 text-xs font-medium border border-primary-500/20"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* All Suggestions */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-yellow-400" />
                  All Improvement Suggestions
                </h3>
                <div className="space-y-3">
                  {suggestions.map((suggestion, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 p-4 rounded-xl bg-dark-800/50 hover:bg-dark-800/70 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm text-yellow-400 font-bold">{i + 1}</span>
                      </div>
                      <div>
                        <p className="text-sm text-dark-200 leading-relaxed">{suggestion}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Resume Details */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary-400" />
                    Resume Info
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Name</span>
                      <span className="text-white">{resume_data.contact.name || 'Not detected'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Email</span>
                      <span className="text-white">{resume_data.contact.email || 'Not detected'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Phone</span>
                      <span className="text-white">{resume_data.contact.phone || 'Not detected'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Word Count</span>
                      <span className="text-white">{resume_data.word_count}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Experience</span>
                      <span className="text-white">{experience_match.resume_years || 0} years</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Target className="w-5 h-5 text-accent-400" />
                    Job Requirements
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Required Experience</span>
                      <span className="text-white">{experience_match.required_years || 'Not specified'} years</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Required Education</span>
                      <span className="text-white">{education_match.required || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Skills Required</span>
                      <span className="text-white">{job_data.skills.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-500">Keywords Found</span>
                      <span className="text-white">{job_data.keywords.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Format Issues */}
              {format_score.issues.length > 0 && (
                <div className="glass-card rounded-2xl p-6 border border-yellow-500/20">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                    Format Issues
                  </h3>
                  <div className="space-y-2">
                    {format_score.issues.map((issue, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-yellow-400/80">
                        <AlertTriangle className="w-4 h-4" />
                        {issue}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card rounded-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">AI Analysis Report</h3>
                  <p className="text-sm text-dark-500">Generated by AI Resume Analyzer Pro</p>
                </div>
              </div>

              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({children}) => <h1 className="text-2xl font-bold text-white mt-8 mb-4">{children}</h1>,
                    h2: ({children}) => <h2 className="text-xl font-semibold text-primary-400 mt-6 mb-3">{children}</h2>,
                    h3: ({children}) => <h3 className="text-lg font-semibold text-accent-400 mt-4 mb-2">{children}</h3>,
                    p: ({children}) => <p className="text-dark-300 leading-relaxed mb-4">{children}</p>,
                    ul: ({children}) => <ul className="space-y-2 mb-4">{children}</ul>,
                    li: ({children}) => (
                      <li className="flex items-start gap-2 text-dark-300">
                        <ArrowRight className="w-4 h-4 text-primary-400 mt-1 flex-shrink-0" />
                        <span>{children}</span>
                      </li>
                    ),
                    strong: ({children}) => <strong className="text-white font-semibold">{children}</strong>,
                    hr: () => <hr className="border-dark-700 my-6" />,
                  }}
                >
                  {ai_suggestions}
                </ReactMarkdown>
              </div>

              <div className="mt-8 pt-6 border-t border-dark-700 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(ai_suggestions)
                    toast.success('Report copied to clipboard!')
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glass-card text-sm text-dark-300 hover:text-white transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  Copy Report
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([ai_suggestions], { type: 'text/markdown' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `resume-analysis-${new Date().toISOString().split('T')[0]}.md`
                    a.click()
                    URL.revokeObjectURL(url)
                    toast.success('Report downloaded!')
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glass-card text-sm text-dark-300 hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download MD
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

export default AnalysisDashboard