/**
 * Définitions des structures de données GraphQL (JSDoc pour compatibilité JavaScript CRA)
 *
 * @typedef {'COURANT' | 'EPARGNE'} TypeCompteValue
 * @typedef {'DEPOT' | 'RETRAIT'} TypeTransactionValue
 *
 * @typedef {Object} Compte
 * @property {string} id
 * @property {number} solde
 * @property {string} dateCreation
 * @property {TypeCompteValue} type
 *
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {TypeTransactionValue} type
 * @property {number} montant
 * @property {string} date
 * @property {Compte} compte
 *
 * @typedef {Object} SoldeStats
 * @property {number} count
 * @property {number} sum
 * @property {number} average
 *
 * @typedef {Object} TransactionStats
 * @property {number} count
 * @property {number} sumDepots
 * @property {number} sumRetraits
 *
 * @typedef {Object} CompteRequest
 * @property {number} solde
 * @property {string} [dateCreation]
 * @property {TypeCompteValue} type
 *
 * @typedef {Object} TransactionRequest
 * @property {TypeTransactionValue} type
 * @property {number} montant
 * @property {string} [date]
 * @property {string} compteId
 */

export {};
