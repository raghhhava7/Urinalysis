import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Results = () => {
  const location = useLocation();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get results from navigation state or localStorage
    const resultsData = location.state?.results || JSON.parse(localStorage.getItem('lastTestResults') || 'null');
    
    if (resultsData) {
      setResults(resultsData);
    }
    setLoading(false);
  }, [location]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Results Found</h2>
          <p className="text-gray-600 mb-6">Take a test to see your results here.</p>
          <Link
            to="/test-now"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start New Test
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Analysis Results</h1>
          <p className="text-lg text-gray-600">
            Comprehensive kidney stone detection results from both MRI and urinalysis analysis
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* MRI Results */}
          {results.mri && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 ml-3">MRI Analysis</h2>
              </div>

              {results.mri.image_url && (
                <div className="mb-6">
                  <img
                    src={results.mri.image_url}
                    alt="MRI Scan"
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                </div>
              )}

              <div className="space-y-4">
                <div className={`flex justify-between items-center p-3 rounded-lg ${
                  results.mri.prediction === 1 ? 'bg-red-50' : 'bg-green-50'
                }`}>
                  <span className={`font-medium ${
                    results.mri.prediction === 1 ? 'text-red-800' : 'text-green-800'
                  }`}>Prediction:</span>
                  <span className={`font-semibold ${
                    results.mri.prediction === 1 ? 'text-red-700' : 'text-green-700'
                  }`}>{results.mri.prediction_label}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">Confidence:</span>
                  <span className="text-gray-900 font-semibold">{(results.mri.confidence * 100).toFixed(1)}%</span>
                </div>

                {results.mri.detections && results.mri.detections.length > 0 && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Detections:</h4>
                    {results.mri.detections.map((detection, index) => (
                      <div key={index} className="text-sm text-blue-700 mb-2">
                        <p>Class: {detection.class}</p>
                        <p>Confidence: {(detection.confidence * 100).toFixed(1)}%</p>
                        {detection.bbox && (
                          <p>Location: ({detection.bbox.x_center}, {detection.bbox.y_center})</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* IoT Results */}
          {results.iot && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 ml-3">Urinalysis Analysis</h2>
              </div>

              <div className="space-y-4">
                <div className={`flex justify-between items-center p-3 rounded-lg ${
                  results.iot.prediction === 1 ? 'bg-red-50' : 'bg-green-50'
                }`}>
                  <span className={`font-medium ${
                    results.iot.prediction === 1 ? 'text-red-800' : 'text-green-800'
                  }`}>Prediction:</span>
                  <span className={`font-semibold ${
                    results.iot.prediction === 1 ? 'text-red-700' : 'text-green-700'
                  }`}>{results.iot.prediction_label}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">Confidence:</span>
                  <span className="text-gray-900 font-semibold">{(results.iot.confidence * 100).toFixed(1)}%</span>
                </div>

                {(results.iot.probability_no_stones || results.iot.probability_stones) && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-3">Probability Breakdown:</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">No Stones:</span>
                        <span className="text-blue-900 font-medium">
                          {((results.iot.probability_no_stones || (1 - results.iot.confidence)) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(results.iot.probability_no_stones || (1 - results.iot.confidence)) * 100}%` }}
                        ></div>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-700">Stones Present:</span>
                        <span className="text-blue-900 font-medium">
                          {((results.iot.probability_stones || results.iot.confidence) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-red-200 rounded-full h-2">
                        <div 
                          className="bg-red-600 h-2 rounded-full" 
                          style={{ width: `${(results.iot.probability_stones || results.iot.confidence) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary Section */}
        {(results.mri && results.iot) && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Overall Assessment</h2>
            {results.mri.prediction !== results.iot.prediction ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Conflicting Results Detected
                    </h3>
                    <p className="mt-1 text-sm text-yellow-700">
                      MRI analysis and urinalysis show different results. 
                      Please consult with a healthcare professional for proper interpretation.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`border rounded-lg p-4 ${
                results.mri.prediction === 1 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
              }`}>
                <div className="flex">
                  <svg className={`w-5 h-5 mt-0.5 ${
                    results.mri.prediction === 1 ? 'text-red-400' : 'text-green-400'
                  }`} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <h3 className={`text-sm font-medium ${
                      results.mri.prediction === 1 ? 'text-red-800' : 'text-green-800'
                    }`}>
                      Consistent Results
                    </h3>
                    <p className={`mt-1 text-sm ${
                      results.mri.prediction === 1 ? 'text-red-700' : 'text-green-700'
                    }`}>
                      Both MRI and urinalysis analyses show consistent results: {results.mri.prediction_label}.
                      {results.mri.prediction === 1 ? ' Please consult with a healthcare professional for treatment options.' : ' Continue regular health monitoring.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/test-now"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
          >
            New MRI Test
          </Link>
          <Link
            to="/iot-test"
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-center"
          >
            New IoT Test
          </Link>
          <Link
            to="/dashboard"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Results;
