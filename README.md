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
