export interface UserBalanceInput {
    userId: string;
  }
  
  export interface TransactionInput {
    idempotentKey: string;
    userId: string;
    amount: number;
    type: "credit" | "debit";
  }
  
  export interface TransactionResult {
    success: boolean;
    message: string;
    newBalance?: number;
  }
  