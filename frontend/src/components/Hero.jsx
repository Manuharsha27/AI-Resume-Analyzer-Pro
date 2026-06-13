import React from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, Zap, Shield, Brain } from 'lucide-react'

const Hero = () => {
  const features = [
    { icon: Brain, label: 'AI-Powered', desc: 'NLP & ML Analysis' },
    { icon: Zap, label: 'Instant', desc: 'Real-time Scoring' },
    { icon: Shield, label: 'ATS Ready', desc: 'Optimized Format' },
  ]

  return (
    <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-dark-300">v2.0 with Advanced NLP</span>
          </motion.div>

          {/* Main Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">AI Resume</span>
            <br />
            <span className="gradient-text">Analyzer Pro</span>
          </h1>

          <p className="text-xl text-dark-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            Upload your resume and job description. Our AI engine analyzes ATS compatibility, 
            identifies missing skills, and generates actionable improvement suggestions.
          </p>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            {[
              { value: '95%', label: 'Accuracy Rate' },
              { value: '50+', label: 'Skills Detected' },
              { value: '<2s', label: 'Analysis Time' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-dark-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Features */}
          <div className="flex flex-wrap justify-center gap-4">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.1 }}
                  className="flex items-center gap-3 px-5 py-3 rounded-xl glass-card"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-white">{feature.label}</div>
                    <div className="text-xs text-dark-500">{feature.desc}</div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-16"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex flex-col items-center gap-2 text-dark-500"
          >
            <span className="text-sm">Scroll to analyze</span>
            <ArrowDown className="w-5 h-5" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero