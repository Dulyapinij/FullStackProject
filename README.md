Frontend: React (Vite), Tailwind CSS, React Router, Axios
Backend: Node.js, Express.js, HTTPS, JWT (JSON Web Tokens)
Database: MongoDB
Infrastructure: Docker & Docker Compose

---------------------------------------

- คำสั่งที่ใช้ใน Backend
```
cd backend
```

# ติดตั้งพวกนี้
```
npm install express mongoose bcryptjs jsonwebtoken dotenv cors --save
```

# สร้าง key กับ cert ของ https
พอรันแล้วส่วนของประเทศเราใส่ TH, *Common name ใส่ localhost* อันนี้จำเป็น
```
openssl req -nodes -new -x509 -keyout key.pem -out cert.pem -days 365
```

คำสั่งสำหรับ Docker
```
docker-compose down
docker-compose build --no-cache
docker-compose up --build
```

---------------------------------------

- เข้าไปที่โฟลเดอร์ backend
- สร้างไฟล์ชื่อ .env และใส่ข้อมูลตามนี้:
  ```
  API_PORT=4001
  MONGO_URI=
  TOKEN_KEY=
  ```
  MONGO_URI กับ TOKEN_KEY ได้จากการสร้าง cluster ที่ https://cloud.mongodb.com/v2/69be68a71e75024408c149c5#/overview

  ---------------------------------------

- คำสั่งที่ใช้ใน Backend
cd frontend

# ติดตั้งพวกนี้
```
npm install
npm install axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```
```
npm run dev
```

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