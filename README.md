# AI Code Builder

This project consists of a frontend built with Next.js (TypeScript) and a backend built with FastAPI (Python).

## Installation

### Frontend

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

### Backend

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Activate the virtual environment:
   - On Windows:
     ```
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```
     source venv/bin/activate
     ```

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

## Running the Application

### Frontend

1. In the frontend directory:
   ```
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Backend

1. In the backend directory, with virtual environment activated:
   ```
   uvicorn app.main:app --reload
   ```

2. The API will be available at [http://localhost:8000](http://localhost:8000).

3. API documentation at [http://localhost:8000/docs](http://localhost:8000/docs).