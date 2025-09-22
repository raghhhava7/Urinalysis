import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Lottie from 'lottie-react';
import urologyAnimation from '../assets/Urology Animation.json';

const LandingPage = () => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate kidney stone particles
    const generateParticles = () => {
      const newParticles = [];
      for (let i = 0; i < 15; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 8 + 4,
          opacity: Math.random() * 0.3 + 0.1,
          duration: Math.random() * 20 + 15,
          delay: Math.random() * 5,
        });
      }
      setParticles(newParticles);
    };

    generateParticles();
  }, []);

  return (
    <div className="min-h-screen bg-white relative">
      {/* Custom CSS for animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            25% {
              transform: translateY(-20px) rotate(90deg);
            }
            50% {
              transform: translateY(-10px) rotate(180deg);
            }
            75% {
              transform: translateY(-30px) rotate(270deg);
            }
          }
          
          @keyframes pulse-glow {
            0%, 100% {
              box-shadow: 0 0 5px rgba(59, 130, 246, 0.3);
            }
            50% {
              box-shadow: 0 0 20px rgba(59, 130, 246, 0.6);
            }
          }
        `
      }} />
      
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Kidney Stone Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 shadow-lg"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size * 0.8}px`,
              opacity: particle.opacity,
              animation: `float ${particle.duration}s infinite ease-in-out ${particle.delay}s`,
              borderRadius: `${particle.size * 0.6}px ${particle.size * 0.4}px ${particle.size * 0.7}px ${particle.size * 0.3}px`,
              transform: `rotate(${particle.id * 15}deg)`,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
            }}
          />
        ))}
        
        {/* Additional smaller particles for depth */}
        {particles.slice(0, 8).map((particle) => (
          <div
            key={`small-${particle.id}`}
            className="absolute rounded-full bg-gradient-to-br from-orange-200 to-orange-300"
            style={{
              left: `${(particle.x + 10) % 100}%`,
              top: `${(particle.y + 15) % 100}%`,
              width: `${particle.size * 0.3}px`,
              height: `${particle.size * 0.3}px`,
              opacity: particle.opacity * 0.6,
              animation: `float ${particle.duration * 1.5}s infinite ease-in-out ${particle.delay + 2}s reverse`,
            }}
          />
        ))}
        
        {/* Medical Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="grid grid-cols-12 gap-4 h-full">
            {Array.from({ length: 144 }).map((_, i) => (
              <div key={i} className="border border-blue-200 rounded-sm" />
            ))}
          </div>
        </div>

        {/* Floating Medical Icons */}
        <div className="absolute top-20 left-10 animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>
          <div className="w-8 h-8 text-blue-200 opacity-30">
            <svg fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7l-1.46 1.46C8.97 19.54 10.43 20 12 20c4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l1.46-1.46C15.03 4.46 13.57 4 12 4c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z"/>
            </svg>
          </div>
        </div>

        <div className="absolute top-40 right-20 animate-bounce" style={{ animationDelay: '1s', animationDuration: '4s' }}>
          <div className="w-6 h-6 text-green-200 opacity-25">
            <svg fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
        </div>

        <div className="absolute bottom-32 left-1/4 animate-bounce" style={{ animationDelay: '2s', animationDuration: '5s' }}>
          <div className="w-7 h-7 text-purple-200 opacity-20">
            <svg fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>
        </div>

        {/* Subtle Wave Animation */}
        <div className="absolute bottom-0 left-0 w-full h-32 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,60 C150,100 350,0 600,60 C850,120 1050,20 1200,60 L1200,120 L0,120 Z" fill="url(#wave-gradient)">
              <animate attributeName="d" dur="10s" repeatCount="indefinite" 
                values="M0,60 C150,100 350,0 600,60 C850,120 1050,20 1200,60 L1200,120 L0,120 Z;
                        M0,80 C150,40 350,120 600,80 C850,40 1050,100 1200,80 L1200,120 L0,120 Z;
                        M0,60 C150,100 350,0 600,60 C850,120 1050,20 1200,60 L1200,120 L0,120 Z" />
            </path>
            <defs>
              <linearGradient id="wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="50%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-green-50/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                AI-Powered Medical Detection
              </div>
              
              <div className="space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Advanced Kidney Stone
                  <span className="text-blue-600"> Detection</span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed max-w-2xl">
                  Revolutionary machine learning technology for precise kidney stone detection through 
                  MRI imaging and comprehensive urinalysis. Experience the future of medical diagnostics.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/signup"
                  className="group inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Start Analysis
                  <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
                >
                  Sign In
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="w-80 h-80 lg:w-96 lg:h-96 bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 relative overflow-hidden">
                  {/* Kidney-shaped background accent */}
                  <div className="absolute top-4 right-4 w-16 h-20 bg-gradient-to-br from-red-100 to-red-200 opacity-20 rounded-full transform rotate-12"></div>
                  <div className="absolute top-6 right-8 w-8 h-12 bg-gradient-to-br from-red-200 to-red-300 opacity-15 rounded-full transform -rotate-12"></div>
                  
                  <Lottie 
                    animationData={urologyAnimation} 
                    loop={true}
                    className="w-full h-full relative z-10"
                  />
                  
                  {/* Floating medical particles inside the card */}
                  <div className="absolute top-8 left-8 w-2 h-2 bg-blue-400 rounded-full animate-bounce opacity-60" style={{ animationDelay: '0s', animationDuration: '2s' }}></div>
                  <div className="absolute bottom-12 right-12 w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce opacity-50" style={{ animationDelay: '1s', animationDuration: '3s' }}></div>
                  <div className="absolute top-1/2 left-4 w-1 h-1 bg-purple-400 rounded-full animate-bounce opacity-40" style={{ animationDelay: '2s', animationDuration: '2.5s' }}></div>
                </div>
                
                {/* Enhanced floating decorative elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full opacity-60 animate-pulse"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
                
                {/* Kidney stone representation */}
                <div className="absolute top-8 -left-4 w-6 h-5 bg-gradient-to-br from-amber-300 to-amber-500 opacity-70 rounded-full transform rotate-45 animate-bounce" style={{ 
                  borderRadius: '60% 40% 70% 30%',
                  animationDelay: '0.5s',
                  animationDuration: '4s'
                }}></div>
                
                {/* Medical cross accent */}
                <div className="absolute -bottom-2 -right-2 w-8 h-8 opacity-30">
                  <div className="absolute top-1/2 left-1/2 w-6 h-1.5 bg-red-400 transform -translate-x-1/2 -translate-y-1/2"></div>
                  <div className="absolute top-1/2 left-1/2 w-1.5 h-6 bg-red-400 transform -translate-x-1/2 -translate-y-1/2"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Next-Generation Medical AI
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Powered by cutting-edge technology and trained on extensive medical datasets
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group bg-white rounded-xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4 text-center">Deep Learning AI</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Advanced neural networks trained on thousands of medical images with 95%+ accuracy rates.
              </p>
            </div>

            <div className="group bg-white rounded-xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4 text-center">Instant Results</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Real-time analysis with comprehensive reports delivered in under 60 seconds.
              </p>
            </div>

            <div className="group bg-white rounded-xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4 text-center">Enterprise Security</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Bank-level encryption with HIPAA compliance and zero-trust architecture.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">95%+</div>
              <div className="text-gray-600 font-medium">Accuracy Rate</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">10K+</div>
              <div className="text-gray-600 font-medium">Scans Analyzed</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">500+</div>
              <div className="text-gray-600 font-medium">Healthcare Partners</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl lg:text-5xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">24/7</div>
              <div className="text-gray-600 font-medium">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Transform Your Medical Practice Today
            </h2>
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              Join leading healthcare institutions worldwide in revolutionizing kidney stone detection with AI.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="group inline-flex items-center justify-center px-10 py-4 text-lg font-semibold text-gray-900 bg-white rounded-lg hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Start Free Trial
                <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <button className="inline-flex items-center justify-center px-10 py-4 text-lg font-semibold text-white border border-gray-600 rounded-lg hover:bg-gray-800 transition-all duration-200">
                Watch Demo
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
