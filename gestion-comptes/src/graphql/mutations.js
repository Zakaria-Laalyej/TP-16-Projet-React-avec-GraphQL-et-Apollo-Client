import { gql } from '@apollo/client';

// Mutation pour créer un compte
export const SAVE_COMPTE = gql`
  mutation SaveCompte($compte: CompteRequest!) {
    saveCompte(compte: $compte) {
      id
      solde
      dateCreation
      type
    }
  }
`;

// Mutation pour supprimer un compte
export const DELETE_COMPTE = gql`
  mutation DeleteCompte($id: ID!) {
    deleteCompte(id: $id)
  }
`;

// Mutation pour ajouter une transaction (schéma TP 15 : argument "transaction")
export const ADD_TRANSACTION = gql`
  mutation AddTransaction($transaction: TransactionRequest!) {
    addTransaction(transaction: $transaction) {
      id
      type
      montant
      date
      compte {
        id
        solde
        type
      }
    }
  }
`;

// Variante de la mutation (schéma TP 16 : argument "transactionRequest")
export const ADD_TRANSACTION_REQUEST = gql`
  mutation AddTransactionRequest($transactionRequest: TransactionRequest!) {
    addTransaction(transactionRequest: $transactionRequest) {
      id
      type
      montant
      date
      compte {
        id
        solde
        type
      }
    }
  }
`;
