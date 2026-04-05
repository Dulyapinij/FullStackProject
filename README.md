Frontend: React (Vite), Tailwind CSS, React Router, Axios
Backend: Node.js, Express.js, HTTPS, JWT (JSON Web Tokens)
Database: MongoDB
Infrastructure: Docker & Docker Compose
-----------------------------------------------
Rungrat project
คำสั่งที่ใช้ใน Backend
เปิด docker desktop  ก่อน
```
cd backend
```
สร้างไฟล์ .env
```
  MONGO_URI=mongodb://localhost:12345/welfare_db
  TOKEN_KEY=ค่าอะไรก็ได้ หรือไปหาจากเว็บ jwt generator
  API_PORT=4001
  GITHUB_CLIENT_ID=... (ไปสร้างที่ GitHub → Settings → Developer settings → OAuth Apps → New OAuth App)
  GITHUB_CLIENT_SECRET=... (ได้มาพร้อมกับ Client ID ตอนสร้าง OAuth App)
```
แล้วก็ระบุ callback URL ที่ต้องใส่ตอนสร้าง OAuth App ด้วย:
Homepage URL: http://localhost:5173
Authorization callback URL: http://localhost:4001/api/auth/github/callback


กลับมาที่ termninal
```
npm install
```
```
docker-compose up --build -d
```
```
node seed.js
```
```
npm run dev
```

ฝั่ง frontend
```
cd frontend
```
```
npm install
```
```
npm run dev
```