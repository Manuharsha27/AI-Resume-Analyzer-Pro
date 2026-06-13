import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, FileText, X, Send, Loader2, CheckCircle2, 
  AlertCircle, FileCheck, Sparkles 
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const UploadSection = ({ setAnalysisData, setIsAnalyzing }) => {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles) => {
    const uploadedFile = acceptedFiles[0]
    if (uploadedFile) {
      if (uploadedFile.size > 5 * 1024 * 1024) {
        toast.error('File too large. Max 5MB allowed.')
        return
      }
      setFile(uploadedFile)
      toast.success('Resume uploaded successfully!')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  })

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload a resume first')
      return
    }
    if (!jobDescription.trim() || jobDescription.length < 50) {
      toast.error('Please enter a detailed job description (min 50 chars)')
      return
    }

    setLoading(true)
    setIsAnalyzing(true)
    setUploadProgress(0)

    try {
      // Step 1: Upload
      const formData = new FormData()
      formData.append('file', file)

      const uploadRes = await axios.post('/api/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(progress)
        }
      })

      const resumeId = uploadRes.data.resume_id

      // Step 2: Analyze
      const analyzeForm = new FormData()
      analyzeForm.append('resume_id', resumeId)
      analyzeForm.append('job_description', jobDescription)

      const analyzeRes = await axios.post('/api/analyze', analyzeForm)

      setAnalysisData(analyzeRes.data)
      toast.success('Analysis complete!')

      // Scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })
      }, 500)

    } catch (error) {
      console.error('Analysis error:', error)
      toast.error(error.response?.data?.detail || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
      setIsAnalyzing(false)
      setUploadProgress(0)
    }
  }

  const sampleJobDescription = `Software Engineer - Full Stack

We are looking for a talented Software Engineer to join our growing team. 

Requirements:
• 3+ years of experience with Python and FastAPI
• Strong proficiency in React.js and TypeScript
• Experience with MongoDB and PostgreSQL
• Knowledge of Docker and Kubernetes
• Familiarity with AWS cloud services (EC2, S3, Lambda)
• Understanding of CI/CD pipelines and GitHub Actions
• Experience with machine learning frameworks (TensorFlow, PyTorch) is a plus
• Bachelor's degree in Computer Science or related field

Responsibilities:
• Design and develop scalable web applications
• Build RESTful APIs and microservices
• Implement AI/ML features into production systems
• Collaborate with cross-functional teams
• Write clean, maintainable code with proper documentation`

  const fillSample = () => {
    setJobDescription(sampleJobDescription)
    toast.success('Sample job description loaded!')
  }

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8" id="upload">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Upload & <span className="gradient-text">Analyze</span>
            </h2>
            <p className="text-dark-400 max-w-xl mx-auto">
              Upload your resume and paste the job description to get instant ATS scoring and AI-powered suggestions.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Area */}
            <div className="space-y-6">
              <div
                {...getRootProps()}
                className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-8 transition-all duration-300 ${
                  isDragActive 
                    ? 'border-primary-500 bg-primary-500/10' 
                    : isDragReject
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-dark-600 hover:border-primary-500/50 hover:bg-primary-500/5'
                }`}
              >
                <input {...getInputProps()} />

                <AnimatePresence mode="wait">
                  {file ? (
                    <motion.div
                      key="file"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center">
                        <FileCheck className="w-8 h-8 text-green-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-white font-medium">{file.name}</p>
                        <p className="text-sm text-dark-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setFile(null)
                        }}
                        className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 text-primary-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-white font-medium mb-1">
                          {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                        </p>
                        <p className="text-sm text-dark-500">
                          PDF or DOCX up to 5MB
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-dark-500">
                        <FileText className="w-4 h-4" />
                        <span>or click to browse</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Progress Bar */}
              <AnimatePresence>
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2"
                  >
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-400">Uploading...</span>
                      <span className="text-primary-400">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-dark-800 overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Job Description */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-400" />
                  Job Description
                </label>
                <button
                  onClick={fillSample}
                  className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Load Sample
                </button>
              </div>

              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="input-glass w-full h-64 resize-none font-mono text-sm leading-relaxed"
              />

              <div className="flex items-center justify-between text-xs text-dark-500">
                <span>{jobDescription.length} characters</span>
                <span className={jobDescription.length >= 50 ? 'text-green-400' : 'text-dark-500'}>
                  {jobDescription.length >= 50 ? '✓ Minimum reached' : 'Min 50 chars required'}
                </span>
              </div>
            </div>
          </div>

          {/* Analyze Button */}
          <motion.div
            className="mt-10 text-center"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <button
              onClick={handleAnalyze}
              disabled={loading || !file || !jobDescription.trim()}
              className={`btn-primary inline-flex items-center gap-3 text-lg px-10 py-4 rounded-2xl ${
                loading || !file || !jobDescription.trim()
                  ? 'opacity-50 cursor-not-allowed'
                  : ''
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Analyze Resume
                </>
              )}
            </button>
          </motion.div>

          {/* Error States */}
          {!file && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 flex items-center justify-center gap-2 text-sm text-dark-500"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Upload a resume to continue</span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

export default UploadSection