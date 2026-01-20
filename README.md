# Biometric Attendance System

ESP32-based biometric attendance system with web dashboard.

## 🚀 Deploy to Render - Complete Guide

### Step 1: Local Testing (Optional but Recommended)

```bash
# Install dependencies
npm install

# Start server
npm start

# Visit http://localhost:3000
```

### Step 2: Push to GitHub

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Biometric attendance system"

# Create repository on GitHub (github.com/new)
# Then connect and push:
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 3: Deploy on Render

1. **Go to [render.com](https://render.com)**
2. **Sign up/Login** with GitHub
3. **Click "New +"** → Select **"Web Service"**
4. **Connect Repository**: Find and select your GitHub repository
5. **Configure Settings**:
   - **Name**: `attendance-system` (or any name)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
6. **Click "Create Web Service"**
7. **Wait 2-3 minutes** for deployment

### Step 4: Get Your Live URL

After deployment completes, Render will give you a URL like:
```
https://attendance-system-xxxx.onrender.com
```

**Test it**: Visit the URL in your browser - you should see the dashboard!

### Step 5: Update ESP32 Code

1. Open `esp32_attendance.ino` in Arduino IDE
2. Update WiFi credentials:
```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
```
3. Update server URL with your Render URL:
```cpp
const char* serverUrl = "https://attendance-system-xxxx.onrender.com/records";
```
4. Upload to ESP32
5. Open Serial Monitor (115200 baud)
6. Type roll numbers to test

## 📡 API Endpoints

- `GET /` - Dashboard
- `GET /records` - Fetch all records
- `POST /records` - Add new record
- `DELETE /records` - Clear all records
- `GET /health` - Server health check
- `GET /test-add` - Add test record

## 🧪 Testing

### Test from browser:
Visit: `https://your-app.onrender.com/test-add`

### Test with cURL:
```bash
curl -X POST https://your-app.onrender.com/records \
  -H "Content-Type: application/json" \
  -d '{"roll":"21CS045"}'
```

### Test from ESP32:
Open Serial Monitor and type: `21CS045`

## ⚠️ Important Notes

- **Free tier on Render**: Server sleeps after 15 min of inactivity
- **First request**: May take 30-60 seconds to wake up
- **Data storage**: In-memory (data lost on restart)
- **For production**: Add database (MongoDB/PostgreSQL)

## 🔧 Troubleshooting

**Deployment fails?**
- Check `package.json` has correct `start` script
- Review build logs on Render dashboard

**ESP32 can't connect?**
- Verify Render URL is correct (https, not http)
- Check WiFi credentials
- Ensure ESP32 has internet access

**Dashboard shows no data?**
- Click "Refresh" button
- Check browser console for errors
- Visit `/health` endpoint to verify server is running

## 📱 Future: Add Fingerprint Sensor

When ready, connect fingerprint sensor (R307/AS608) to ESP32:
- VCC → 3.3V
- GND → GND  
- TX → GPIO 16
- RX → GPIO 17

Install `Adafruit Fingerprint Sensor Library` and update ESP32 code.

## 📄 License

MIT License - Free for college projects
