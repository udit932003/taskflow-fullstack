# Job Application Tracker

A portfolio-ready job application tracker built with React, TypeScript, Node.js, Express and MySQL (Prisma).

## Features
- Add and track job applications
- Store company, role, location, applied date and job URL
- Track stages: Wishlist, Applied, Interview, Offer and Rejected
- Search by company or role and filter by stage
- Dashboard counts and responsive layout

## Run locally
1. Configure MySQL and copy \`server/.env.example\` to \`server/.env\`.
2. In \`server\`: \`npm install\`, \`npx prisma generate\`, \`npx prisma db push\`, \`npm run dev\`.
3. In \`client\`: \`npm install\`, \`npm run dev\`.
4. Set \`VITE_API_URL=http://localhost:5001/api\` in the client environment if needed.

This is a learning/portfolio project. Authentication, email reminders and deployment are not included.
