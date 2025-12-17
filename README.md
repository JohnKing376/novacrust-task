# Wallet System API

A robust RESTful API built with **NestJS** and **TypeORM** for managing digital wallets. This system allows users to create wallets, fund them, transfer funds between wallets securely, and view transaction history.

## 🚀 Features

- **Create Wallet**: Initialize a new wallet with a default USD currency and 0 balance.
- **Fund Wallet**: Add funds to a specific wallet (atomic transaction).
- **Transfer Funds**: Securely transfer money between two wallets using ACID compliant database transactions.
- **Wallet Details**: Retrieve current balance and full transaction history.

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18 or later recommended)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/JohnKing376/novacrust-task.git
   cd novacrust-task
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Running the application**
   ```bash
   # Development mode
   yarn start:dev

   # Production mode
   yarn build
   yarn start:prod
   ```
   The server will start on `http://localhost:3000` (default NestJS port).

4. **Running Tests**
   ```bash
   # Unit tests
   yarn test

   # End-to-end tests
   yarn test:e2e
   ```

## 🧪 API Usage Examples

You can use `curl` to test the API endpoints locally:

### 1. Create a Wallet
```bash
curl -X GET http://localhost:3000/wallet/create
```

### 2. Fund a Wallet
```bash
curl -X POST http://localhost:3000/wallet/fund \
  -H "Content-Type: application/json" \
  -d '{ "walletId": "REPLACE_WITH_WALLET_ID", "amount": 100 }'
```

### 3. Transfer Funds
```bash
curl -X POST http://localhost:3000/wallet/REPLACE_WITH_SENDER_ID/transfer \
  -H "Content-Type: application/json" \
  -d '{ "receiverId": "REPLACE_WITH_RECEIVER_ID", "amount": 25 }'
```

### 4. Get Wallet Details
```bash
curl http://localhost:3000/wallet/REPLACE_WITH_WALLET_ID
```

## 📝 API Endpoints

| Method | Endpoint | Description | Body Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/wallet/create` | Create a new wallet | None |
| `POST` | `/wallet/fund` | Fund a wallet | `{ "walletId": "uuid", "amount": 100 }` |
| `POST` | `/wallet/:id/transfer` | Transfer funds | `{ "receiverId": "uuid", "amount": 50 }` |
| `GET` | `/wallet/:id` | Get wallet & history | None |

**The Postman Collection Link**: https://crimson-water-640847-1452.postman.co/workspace/Team-Workspace~a37e0714-6272-48ff-84f9-478bfd4c72f8/collection/28693025-d96c361f-4b83-47e9-88ae-97044ed1c727?action=share&source=copy-link&creator=28693025

## 🧠 Assumptions Made

1. **Single Currency**: The system currently defaults to 'USD' for all wallets. Currency conversion logic is out of scope.
2. **No Authentication**: The requirements did not specify authentication/authorization (JWT/OAuth), so endpoints are open. In a real-world scenario, `Guard`s would secure these routes.
3. **Database**: **SQLite** is used for ease of setup and local development.
4. **Validation**: Negative amounts for funding or transfers are considered invalid and rejected.

## 📈 Scaling in Production

To transition this system from a prototype to a high-scale production environment, the following strategies would be implemented:

### 1. Database Migration & Optimization
- **Switch to PostgreSQL/MySQL**: SQLite is not suitable for high concurrency. Migrating to a robust RDBMS is the first step.
- **Pessimistic Locking**: To prevent race conditions during high-frequency concurrent transfers on the same wallet, implementing `SELECT ... FOR UPDATE` (Pessimistic Locking) within the transaction block ensures data integrity.
- **Database Sharding**: As the user base grows, sharding the database based on User/Wallet ID can distribute the load.

### 2. Caching Strategy
- **Redis Layer**: Implement Redis to cache `GET /wallet/:id` responses. Since transaction history can grow large, caching balance and recent transactions reduces DB load.
- **Cache Invalidation**: On `fund` or `transfer`, invalidate the specific wallet's cache key to ensure eventual consistency.

### 3. Asynchronous Processing
- **Message Queues (RabbitMQ/Kafka)**: Move non-critical operations (e.g., email notifications, analytics logging, audit trails) out of the main request-response cycle using a message queue.

### 4. Horizontal Scaling
- **Load Balancing**: Deploy multiple instances of the NestJS application behind a load balancer (Nginx/AWS ALB) to handle increased traffic.
- **Idempotency**: Implement Idempotency Keys on `fund` and `transfer` endpoints. This ensures that if a client retries a request due to network failure, the transaction is not processed twice.
