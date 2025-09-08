import React from 'react'
import { motion } from 'framer-motion'
import { FileText, Zap, Settings, Download, Sparkles } from 'lucide-react'

const Header = () => {
  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass sticky top-0 z-50 border-b border-white/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo */}
          <motion.div 
            className="flex items-center space-x-4"
            whileHover={{ scale: 1.05 }}
          >
            <div className="relative">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-2xl animate-glow">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1">
                <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold gradient-text-white">
                DOCX Processor
              </h1>
              <p className="text-white/80 text-sm font-medium">
                Professional Bulk Document Processing
              </p>
            </div>
          </motion.div>

          {/* Features */}
          <div className="hidden lg:flex items-center space-x-8">
            {[
              { icon: Zap, text: "Lightning Fast", color: "text-yellow-400" },
              { icon: Settings, text: "Full Control", color: "text-blue-400" },
              { icon: Download, text: "Instant Download", color: "text-green-400" }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-2 text-white/90 hover:text-white transition-colors"
              >
                <feature.icon className={`h-5 w-5 ${feature.color}`} />
                <span className="text-sm font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>

          {/* Version */}
          <motion.div 
            className="hidden sm:block"
            whileHover={{ scale: 1.1 }}
          >
            <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
              v1.0.0 Pro
            </span>
          </motion.div>
        </div>
      </div>

      {/* Floating orbs */}
      <div className="floating-orb w-20 h-20 top-10 left-1/4" style={{animationDelay: '0s'}}></div>
      <div className="floating-orb w-16 h-16 top-5 right-1/3" style={{animationDelay: '5s'}}></div>
    </motion.header>
  )
}

export default Header