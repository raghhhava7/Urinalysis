# URINALYSIS - Kidney Stone Detection System

A comprehensive web application that combines Machine Learning, IoT data analysis, and modern web technologies to detect kidney stones using two different approaches:

1. **MRI Image Analysis** - Using YOLOv8 computer vision model
2. **Urinalysis Data Analysis** - Using machine learning on laboratory test parameters

## 🏗️ Architecture

### Backend (Python FastAPI)
- **Framework**: FastAPI with async support
- **Database**: PostgreSQL with user authentication
- **ML Models**: 
  - YOLOv8n for MRI image detection
  - Logistic Regression for urinalysis data
- **Cloud Storage**: Cloudinary for image uploads
- **Authentication**: JWT-based with email verification

### Frontend (React + Vite)
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Charts**: Recharts for data visualization
- **Animations**: Lottie React

### ML Models
- **MRI Model**: Pre-trained YOLOv8n with 84.4% precision, 70.3% recall
- **IoT Model**: Scikit-learn classifier trained on urinalysis parameters

## 🚀 Features

- **User Authentication**: Register, login, email verification
- **MRI Image Upload**: Drag-and-drop interface for medical images
- **Manual Data Entry**: Form-based urinalysis parameter input
- **Real-time Predictions**: Instant results with confidence scores
- **Test History**: Track and visualize past results
- **Dashboard Analytics**: Statistics and trends visualization
- **Responsive Design**: Mobile-friendly interface

## 📁 Project Structure

```
URINALYSIS/
├── backend/                 # FastAPI backend
│   ├── routers/            # API route handlers
│   ├── models/             # ML model loaders
│   ├── services/           # Business logic
│   ├── main.py            # FastAPI application
│   └── requirements.txt   # Python dependencies
├── FE/                     # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   └── services/      # API services
│   └── package.json       # Node dependencies
├── MRImodel/              # YOLOv8 MRI detection model
├── IOTmodel/              # Urinalysis ML model
└── start_all.bat          # Development startup script
```

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL database
- Cloudinary account (for image storage)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # or
   source venv/bin/activate  # Linux/Mac
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration**:
   - Copy `.env.example` to `.env`
   - Update database URL, JWT secret, Cloudinary credentials
   - Configure email settings for verification

5. **Start backend**:
   ```bash
   python main.py
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd FE
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   - Update `.env` with backend API URL

4. **Start frontend**:
   ```bash
   npm run dev
   ```

### Quick Start (Windows)

Run the provided batch file:
```bash
start_all.bat
```

## 🔧 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/verify` - Email verification
- `GET /api/v1/auth/history` - Get user test history

### Predictions
- `POST /api/v1/predict/mri` - MRI image prediction
- `POST /api/v1/predict/iot` - Urinalysis data prediction

### Health Check
- `GET /health` - System health status
- `GET /` - API information

## 🧪 Model Details

### MRI Model (YOLOv8n)
- **Input**: Medical images (JPEG, PNG)
- **Output**: Bounding boxes with confidence scores
- **Performance**: 84.4% precision, 70.3% recall, 75.5% mAP50

### IoT Model (Logistic Regression)
- **Input Parameters**:
  - `gravity`: Specific gravity of urine
  - `ph`: pH level
  - `osmo`: Osmolarity
  - `cond`: Conductivity
  - `urea`: Urea concentration
  - `calc`: Calcium concentration
- **Output**: Binary classification (stones/no stones) with probability

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Email verification system
- CORS protection
- Environment variable protection
- Input validation and sanitization

## 🌐 Deployment

### Environment Variables Required

**Backend (.env)**:
```env
DATABASE_URL=postgresql://user:pass@host:port/db
JWT_SECRET=your-jwt-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
EMAIL_ADDRESS=your-email@gmail.com
EMAIL_APP_PASSWORD=your-app-password
```

**Frontend (.env)**:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_JWT_SECRET=your-jwt-secret
```

## 📊 Usage

1. **Register/Login**: Create account or sign in
2. **MRI Analysis**: Upload medical images for stone detection
3. **Lab Analysis**: Enter urinalysis parameters manually
4. **View Results**: Get instant predictions with confidence scores
5. **Track History**: Monitor test results over time
6. **Dashboard**: Analyze trends and statistics

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- YOLOv8 by Ultralytics for object detection
- FastAPI for the robust backend framework
- React and Vite for the modern frontend
- Cloudinary for image storage solutions
- PostgreSQL for reliable data storage

## 📞 Support

For support, email raghavganjikunta7@gmail.com or create an issue in the repository.

---

**Note**: This application is for educational and research purposes. Always consult healthcare professionals for medical diagnosis and treatment.
