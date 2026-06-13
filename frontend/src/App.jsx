import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import UploadSection from './components/UploadSection'
import AnalysisDashboard from './components/AnalysisDashboard'
import HistoryPage from './components/HistoryPage'
import Footer from './components/Footer'
import BackgroundEffects from './components/BackgroundEffects'

function App() {
  const [analysisData, setAnalysisData] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-x-hidden">
      <BackgroundEffects />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f8fafc',
            border: '1px solid rgba(255,255,255,0.1)',
          },
        }}
      />
      <Navbar />

      <Routes>
        <Route path="/" element={
          <main>
            <Hero />
            <UploadSection 
              setAnalysisData={setAnalysisData} 
              setIsAnalyzing={setIsAnalyzing}
            />
            {analysisData && (
              <AnalysisDashboard 
                data={analysisData} 
                isLoading={isAnalyzing}
              />
            )}
            <Footer />
          </main>
        } />
        <Route path="/history" element={<HistoryPage />} />
      </Routes>
    </div>
  )
}

export default App