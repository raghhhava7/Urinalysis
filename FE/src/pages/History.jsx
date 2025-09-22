import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../utils/auth';

const History = () => {
  const [selectedTest, setSelectedTest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const handleViewDetails = (test) => {
    setSelectedTest(test);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTest(null);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('auth_token');
        if (token) {
          const response = await authAPI.getTestHistory(token);
          if (response.success) {
            // Transform backend data to frontend format
            const transformedHistory = response.history.map(item => ({
              id: item.id,
              date: new Date(item.created_at).toLocaleDateString(),
              type: item.test_type === 'mri' ? 'MRI' : 'IoT',
              result: item.prediction === 1 ? 'Stone Detected' : 'No Stone',
              confidence: `${(item.confidence * 100).toFixed(1)}%`,
              details: item.result_details,
              test_data: item.test_data,
              // Extract image URLs for MRI tests
              originalImageUrl: item.test_data?.original_image_url,
              annotatedImageUrl: item.test_data?.annotated_image_url,
              filename: item.test_data?.filename
            }));
            setHistory(transformedHistory);
          }
        }
      } catch (err) {
        console.error('Error fetching history:', err);
        setError('Failed to load test history');
        setHistory([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading test history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Test History</h1>
          <p className="text-gray-600">View all your previous kidney stone detection tests</p>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">All Tests</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Test Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Preview
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Confidence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center">
                        <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-lg font-medium">No test history found</p>
                        <p className="text-sm">Start by taking your first kidney stone detection test</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  history.map((test) => (
                  <tr key={test.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {test.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        test.type === 'MRI' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {test.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {test.type === 'MRI' && test.annotatedImageUrl ? (
                        <div className="flex items-center space-x-2">
                          <img 
                            src={test.annotatedImageUrl} 
                            alt="AI Analysis Preview"
                            className="w-12 h-12 object-cover rounded border"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <span className="text-xs text-gray-500">AI Analysis</span>
                        </div>
                      ) : test.type === 'MRI' && test.originalImageUrl ? (
                        <div className="flex items-center space-x-2">
                          <img 
                            src={test.originalImageUrl} 
                            alt="Original MRI Preview"
                            className="w-12 h-12 object-cover rounded border"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <span className="text-xs text-gray-500">Original</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No preview</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          test.result === 'Stone Detected' ? 'bg-red-500' : 'bg-green-500'
                        }`}></div>
                        <span className="text-sm text-gray-900">{test.result}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {test.confidence}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewDetails(test)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Tests</p>
                <p className="text-2xl font-bold text-gray-900">{history.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Stones Detected</p>
                <p className="text-2xl font-bold text-gray-900">
                  {history.filter(test => test.result === 'Stone Detected').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Clear Results</p>
                <p className="text-2xl font-bold text-gray-900">
                  {history.filter(test => test.result === 'No Stone').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Test Details</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Date</p>
                  <p className="text-sm text-gray-900">{selectedTest.date}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-600">Test Type</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    selectedTest.type === 'MRI' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {selectedTest.type}
                  </span>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-600">Result</p>
                  <div className="flex items-center mt-1">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      selectedTest.result === 'Stone Detected' ? 'bg-red-500' : 'bg-green-500'
                    }`}></div>
                    <span className="text-sm text-gray-900">{selectedTest.result}</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-600">Confidence</p>
                  <p className="text-sm text-gray-900">{selectedTest.confidence}</p>
                </div>

                {selectedTest.type === 'MRI' && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">MRI Images</p>
                    <div className="mt-2 space-y-4">
                      {selectedTest.originalImageUrl && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Original Image:</p>
                          <img 
                            src={selectedTest.originalImageUrl} 
                            alt="Original MRI"
                            className="w-full h-40 object-contain rounded border bg-gray-50"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              console.error('Failed to load original image:', selectedTest.originalImageUrl);
                            }}
                          />
                        </div>
                      )}
                      {selectedTest.annotatedImageUrl && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">AI Analysis Result (with detections):</p>
                          <img 
                            src={selectedTest.annotatedImageUrl} 
                            alt="AI Annotated MRI with kidney stone detections"
                            className="w-full h-40 object-contain rounded border bg-gray-50"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              console.error('Failed to load annotated image:', selectedTest.annotatedImageUrl);
                            }}
                          />
                        </div>
                      )}
                      {!selectedTest.annotatedImageUrl && selectedTest.originalImageUrl && (
                        <div className="text-xs text-gray-500 italic">
                          Note: Annotated image with AI detections not available for this test.
                        </div>
                      )}
                      {selectedTest.filename && (
                        <p className="text-xs text-gray-500">Original File: {selectedTest.filename}</p>
                      )}
                      {selectedTest.details?.total_detections && (
                        <p className="text-xs text-green-600 font-medium">
                          🎯 {selectedTest.details.total_detections} kidney stone(s) detected by AI
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {selectedTest.type === 'IoT' && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Additional Info</p>
                    <p className="text-sm text-gray-500">
                      Urinalysis parameter analysis using machine learning for kidney stone risk assessment.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="mt-6">
                <button
                  onClick={closeModal}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
