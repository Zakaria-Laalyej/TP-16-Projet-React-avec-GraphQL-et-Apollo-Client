import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION, ADD_TRANSACTION_REQUEST } from '../graphql/mutations';
import {
  GET_ALL_COMPTES,
  GET_ALL_TRANSACTIONS,
  GET_COMPTE_TRANSACTIONS,
  GET_TOTAL_SOLDE,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

const todayISO = () => new Date().toISOString().split('T')[0];

const TransactionForm = ({ selectedCompteId }) => {
  const [compteId, setCompteId] = useState(selectedCompteId || '');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [montant, setMontant] = useState('');
  const [date, setDate] = useState(todayISO());
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (selectedCompteId) {
      setCompteId(String(selectedCompteId));
    }
  }, [selectedCompteId]);

  const { data: comptesData } = useQuery(GET_ALL_COMPTES);
  const comptes = comptesData?.allComptes ?? [];

  const getRefetchQueries = (targetCompteId) => {
    const queries = [
      { query: GET_ALL_TRANSACTIONS },
      { query: GET_TRANSACTION_STATS },
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
    ];
    if (targetCompteId) {
      queries.push({
        query: GET_COMPTE_TRANSACTIONS,
        variables: { id: targetCompteId },
      });
    }
    return queries;
  };

  const [addTransaction, { loading: loadingPrimary }] = useMutation(ADD_TRANSACTION);
  const [addTransactionAlt, { loading: loadingAlt }] = useMutation(ADD_TRANSACTION_REQUEST);
  const loading = loadingPrimary || loadingAlt;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const parsedMontant = parseFloat(montant);
    if (!compteId) {
      setFeedback({ type: 'error', message: 'Veuillez sélectionner un compte.' });
      return;
    }
    if (Number.isNaN(parsedMontant) || parsedMontant <= 0) {
      setFeedback({ type: 'error', message: 'Le montant doit être strictement positif.' });
      return;
    }

    const payload = {
      compteId: String(compteId),
      montant: parsedMontant,
      type,
      date: date || todayISO(),
    };
    const refetchQueries = getRefetchQueries(compteId);

    try {
      const { data } = await addTransaction({
        variables: { transaction: payload },
        refetchQueries,
        awaitRefetchQueries: true,
      });
      setMontant('');
      setType(TypeTransaction.DEPOT);
      setDate(todayISO());
      setFeedback({
        type: 'success',
        message: `Transaction #${data?.addTransaction?.id ?? ''} enregistrée avec succès !`,
      });
    } catch (primaryErr) {
      // Compatibilité si le serveur GraphQL attend l'argument "transactionRequest" au lieu de "transaction"
      if (primaryErr.message && primaryErr.message.includes('transactionRequest')) {
        try {
          const { data } = await addTransactionAlt({
            variables: { transactionRequest: payload },
            refetchQueries,
            awaitRefetchQueries: true,
          });
          setMontant('');
          setType(TypeTransaction.DEPOT);
          setDate(todayISO());
          setFeedback({
            type: 'success',
            message: `Transaction #${data?.addTransaction?.id ?? ''} enregistrée avec succès !`,
          });
          return;
        } catch (altErr) {
          setFeedback({
            type: 'error',
            message: altErr.message || 'Erreur lors de la création de la transaction.',
          });
          return;
        }
      }
      console.error('Erreur lors de la création de la transaction :', primaryErr);
      setFeedback({
        type: 'error',
        message: primaryErr.message || 'Erreur lors de la création de la transaction.',
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Nouvelle Transaction</h2>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
          Dépôt / Retrait
        </span>
      </div>

      {feedback && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="tx-compte" className="block text-sm font-medium text-gray-700 mb-1">
            Compte cible
          </label>
          {comptes.length > 0 ? (
            <select
              id="tx-compte"
              value={compteId}
              onChange={(e) => setCompteId(e.target.value)}
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">-- Sélectionnez un compte --</option>
              {comptes.map((c) => (
                <option key={c.id} value={c.id}>
                  Compte #{c.id} ({c.type}) - Solde : {c.solde} DH
                </option>
              ))}
            </select>
          ) : (
            <input
              id="tx-compte"
              type="text"
              value={compteId}
              onChange={(e) => setCompteId(e.target.value)}
              placeholder="ID du compte (ex: 1)"
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="tx-type" className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              id="tx-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value={TypeTransaction.DEPOT}>DEPOT</option>
              <option value={TypeTransaction.RETRAIT}>RETRAIT</option>
            </select>
          </div>

          <div>
            <label htmlFor="tx-montant" className="block text-sm font-medium text-gray-700 mb-1">
              Montant (DH)
            </label>
            <input
              id="tx-montant"
              type="number"
              step="0.01"
              min="0.01"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              required
              placeholder="Ex: 500"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <div>
            <label htmlFor="tx-date" className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
        >
          {loading ? 'Enregistrement...' : 'Ajouter la transaction'}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
