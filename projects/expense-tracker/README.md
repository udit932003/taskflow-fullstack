# Expense Tracker

A personal finance tracker built with React, TypeScript, Node.js, Express, Prisma and MySQL.

## Features
- Record income and expenses
- Categorise transactions
- View total income, expenses and balance
- Filter transactions by type and search descriptions
- Delete transactions

## Setup
1. Create a MySQL database named \`expense_tracker\`.
2. Copy \`server/.env.example\` to \`server/.env\` and update DATABASE_URL.
3. In server: \`npm install\`, \`npx prisma generate\`, \`npx prisma db push\`, \`npm run dev\`.
4. In client: \`npm install\`, \`npm run dev\`.
5. Optional client env: \`VITE_API_URL=http://localhost:5002/api\`.

This portfolio starter does not include authentication, bank integrations or financial advice. Test locally before deployment.