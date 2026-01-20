#include <WiFi.h>
#include <HTTPClient.h>
#include <time.h>

// WiFi credentials - CHANGE THESE
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server URL - CHANGE THIS TO YOUR RENDER URL AFTER DEPLOYMENT
// Local testing: "http://192.168.1.XXX:3000/records"
// Render production: "https://your-app-name.onrender.com/records"
const char* serverUrl = "http://192.168.1.100:3000/records";

// Time configuration for India (GMT+5:30)
const char* ntpServer = "pool.ntp.org";
const long gmtOffset_sec = 19800;
const int daylightOffset_sec = 0;

#define LED_PIN 2

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  
  Serial.println("\n╔════════════════════════════════════════╗");
  Serial.println("║  ESP32 Attendance System - Ready      ║");
  Serial.println("╚════════════════════════════════════════╝\n");
  
  connectWiFi();
  
  Serial.println("Syncing time...");
  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);
  delay(2000);
  
  Serial.println("\n✓ System Ready!");
  Serial.println("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  Serial.println("Type roll number and press Enter");
  Serial.println("Example: 21CS045");
  Serial.println("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    connectWiFi();
  }
  
  if (Serial.available() > 0) {
    String rollNumber = Serial.readStringUntil('\n');
    rollNumber.trim();
    rollNumber.toUpperCase();
    
    if (rollNumber.length() > 0) {
      Serial.println("\n┌─────────────────────────────┐");
      Serial.println("│  Processing Attendance      │");
      Serial.println("└─────────────────────────────┘");
      Serial.println("Roll: " + rollNumber);
      
      markAttendance(rollNumber);
      
      Serial.println("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      Serial.println("Ready for next entry...\n");
    }
  }
  
  delay(100);
}

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    digitalWrite(LED_PIN, !digitalRead(LED_PIN));
    attempts++;
  }
  Serial.println();
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("✓ WiFi Connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
    blinkLED(3, 200);
  } else {
    Serial.println("✗ WiFi Failed!");
    blinkLED(10, 100);
  }
}

void markAttendance(String rollNumber) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("✗ ERROR: No WiFi!");
    blinkLED(5, 100);
    return;
  }
  
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(10000);
  
  String timestamp = getCurrentTime();
  Serial.println("Time: " + timestamp);
  
  String jsonPayload = "{\"roll\":\"" + rollNumber + "\",\"time\":\"" + timestamp + "\"}";
  
  Serial.println("Sending to server...");
  
  int httpCode = http.POST(jsonPayload);
  
  if (httpCode > 0) {
    String response = http.getString();
    Serial.println("Response: " + String(httpCode));
    
    if (httpCode == 201 || httpCode == 200) {
      Serial.println("✓ SUCCESS! Attendance marked");
      blinkLED(2, 300);
    } else {
      Serial.println("⚠ Unexpected response");
      blinkLED(3, 150);
    }
  } else {
    Serial.println("✗ ERROR: " + String(httpCode));
    blinkLED(5, 100);
  }
  
  http.end();
}

String getCurrentTime() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    return "";
  }
  
  char timeString[25];
  strftime(timeString, sizeof(timeString), "%Y-%m-%dT%H:%M:%S", &timeinfo);
  return String(timeString);
}

void blinkLED(int times, int delayMs) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(delayMs);
    digitalWrite(LED_PIN, LOW);
    delay(delayMs);
  }
}
