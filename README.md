# Wallet Service
    A lightweight wallet system built using Node.js, TypeScript, and DynamoDB (local).
    It supports credit, debit, idempotent transactions, and atomic consistency using TransactWriteCommand

# Features
    1.Atomic Transactions with DynamoDB TransactWriteCommand
    2.Idempotency — prevents duplicate operations
    3.Balance Tracking — credit & debit operations with safety checks
    4.Automatic Table Creation — no manual setup required
    5.Local DynamoDB Support (for development & testing)
    6.Built-in Test Runner to validate transactions

# Project Structure
    src/
    ├── models/
    │    └── types.ts            # Type definitions for wallet operations
    ├── services/
    │    ├── dynamo_client.ts    # DynamoDB client + table creation
    │    ├── balance.ts          # Fetch current user balance
    │    └── transact.ts         # Core transaction logic
    └── tests/
        └── wallet.test.ts      # Test cases for credit, debit & idempotency

# Getting Started
    1. Prerequisites
        Node.js (v18+)
        Docker (for local DynamoDB)
    2. Run Local DynamoDB
        docker run -d -p 8000:8000 amazon/dynamodb-local
    3. npm install
    4. npm run test
