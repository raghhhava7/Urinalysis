import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tokenUtils } from '../utils/auth';

const IoTForm = () => {
  const [formData, setFormData] = useState({
    gravity: '',
    ph: '',
    osmo: '',
    cond: '',
    urea: '',
    calc: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.ph || formData.ph < 4.5 || formData.ph > 9) {
      newErrors.ph = 'pH must be between 4.5 and 9';
    }
    if (!formData.gravity || formData.gravity < 1.000 || formData.gravity > 1.050) {
      newErrors.gravity = 'Specific gravity must be between 1.000 and 1.050';
    }
    if (!formData.osmo || formData.osmo < 50 || formData.osmo > 1200) {
      newErrors.osmo = 'Osmolarity must be between 50 and 1200 mOsm/kg';
    }
    if (!formData.cond || formData.cond < 5 || formData.cond > 38) {
      newErrors.cond = 'Conductivity must be between 5 and 38 mS/cm';
    }
    if (!formData.urea || formData.urea < 10 || formData.urea > 620) {
      newErrors.urea = 'Urea must be between 10 and 620 mmol/L';
    }
    if (!formData.calc || formData.calc < 0.17 || formData.calc > 18.5) {
      newErrors.calc = 'Calcium must be between 0.17 and 18.5 mmol/L';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      const token = tokenUtils.getToken();
      if (!token) {
        throw new Error('Authentication required. Please log in.');
      }

      const response = await fetch('http://localhost:8000/api/v1/predict/iot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication failed. Please log in again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'An error occurred while analyzing the data');
    } finally {
      setIsLoading(false);
    }
  };

  const fillSampleData = () => {
    setFormData({
      gravity: '1.015',
      ph: '6.2',
      osmo: '831',
      cond: '20.1',
      urea: '296',
      calc: '2.45'
    });
    setErrors({});
  };

  const resetForm = () => {
    setFormData({
      gravity: '',
      ph: '',
      osmo: '',
      cond: '',
      urea: '',
      calc: ''
    });
    setResult(null);
    setError(null);
    setErrors({});
  };

  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Urinalysis Results</h1>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Results */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Analysis Results</h3>
                <div className={`p-4 rounded-lg ${result.prediction === 1 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${result.prediction === 1 ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    <span className="text-lg font-medium">
                      {result.prediction === 1 ? 'Stone Risk Detected' : 'No Stone Risk'}
                    </span>
                  </div>
                  {result.confidence && (
                    <p className="text-sm text-gray-600 mt-2">Confidence: {(result.confidence * 100).toFixed(1)}%</p>
                  )}
                </div>

                {result.risk_factors && result.risk_factors.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-2">Risk Factors:</h4>
                    <div className="space-y-2">
                      {result.risk_factors.map((factor, index) => (
                        <div key={index} className="bg-yellow-50 border border-yellow-200 p-3 rounded">
                          <p className="text-sm text-yellow-800">{factor}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.recommendations && result.recommendations.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-2">Recommendations:</h4>
                    <div className="space-y-2">
                      {result.recommendations.map((rec, index) => (
                        <div key={index} className="bg-blue-50 border border-blue-200 p-3 rounded">
                          <p className="text-sm text-blue-800">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Input Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Input Parameters</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">pH Level:</span>
                      <span className="text-sm font-medium">{formData.ph}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Specific Gravity:</span>
                      <span className="text-sm font-medium">{formData.gravity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Osmolarity:</span>
                      <span className="text-sm font-medium">{formData.osmo} mOsm/kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Conductivity:</span>
                      <span className="text-sm font-medium">{formData.cond} mS/cm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Urea:</span>
                      <span className="text-sm font-medium">{formData.urea} mmol/L</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Calcium:</span>
                      <span className="text-sm font-medium">{formData.calc} mmol/L</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center space-x-4">
              <button
                onClick={resetForm}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                New Analysis
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Urinalysis Input</h1>
          <p className="text-gray-600">Enter your urinalysis test parameters for kidney stone risk assessment</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="ph" className="block text-sm font-medium text-gray-700 mb-2">
                  pH Level
                </label>
                <input
                  type="number"
                  id="ph"
                  name="ph"
                  step="0.1"
                  min="4.5"
                  max="9"
                  value={formData.ph}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.ph ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 6.2"
                />
                {errors.ph && <p className="mt-1 text-sm text-red-600">{errors.ph}</p>}
              </div>

              <div>
                <label htmlFor="gravity" className="block text-sm font-medium text-gray-700 mb-2">
                  Specific Gravity
                </label>
                <input
                  type="number"
                  id="gravity"
                  name="gravity"
                  step="0.001"
                  min="1.000"
                  max="1.050"
                  value={formData.gravity}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.gravity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 1.015"
                />
                {errors.gravity && <p className="mt-1 text-sm text-red-600">{errors.gravity}</p>}
              </div>

              <div>
                <label htmlFor="osmo" className="block text-sm font-medium text-gray-700 mb-2">
                  Osmolarity (mOsm/kg)
                </label>
                <input
                  type="number"
                  id="osmo"
                  name="osmo"
                  min="50"
                  max="1200"
                  value={formData.osmo}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.osmo ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 831"
                />
                {errors.osmo && <p className="mt-1 text-sm text-red-600">{errors.osmo}</p>}
              </div>

              <div>
                <label htmlFor="cond" className="block text-sm font-medium text-gray-700 mb-2">
                  Conductivity (mS/cm)
                </label>
                <input
                  type="number"
                  id="cond"
                  name="cond"
                  step="0.1"
                  min="5"
                  max="38"
                  value={formData.cond}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.cond ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 20.1"
                />
                {errors.cond && <p className="mt-1 text-sm text-red-600">{errors.cond}</p>}
              </div>

              <div>
                <label htmlFor="urea" className="block text-sm font-medium text-gray-700 mb-2">
                  Urea (mmol/L)
                </label>
                <input
                  type="number"
                  id="urea"
                  name="urea"
                  min="10"
                  max="620"
                  value={formData.urea}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.urea ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 296"
                />
                {errors.urea && <p className="mt-1 text-sm text-red-600">{errors.urea}</p>}
              </div>

              <div>
                <label htmlFor="calc" className="block text-sm font-medium text-gray-700 mb-2">
                  Calcium (mmol/L)
                </label>
                <input
                  type="number"
                  id="calc"
                  name="calc"
                  step="0.01"
                  min="0.17"
                  max="18.5"
                  value={formData.calc}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.calc ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 2.45"
                />
                {errors.calc && <p className="mt-1 text-sm text-red-600">{errors.calc}</p>}
              </div>
            </div>

            <div className="flex justify-between items-center pt-6">
              <button
                type="button"
                onClick={fillSampleData}
                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                Fill Sample Data
              </button>
              
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-semibold flex items-center"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Analyze Results'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default IoTForm;
