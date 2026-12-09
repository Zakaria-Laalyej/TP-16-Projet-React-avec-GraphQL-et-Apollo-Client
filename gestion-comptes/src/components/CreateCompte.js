import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';

const todayISO = () => new Date().toISOString().split('T')[0];

const CreateCompte = () => {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [dateCreation, setDateCreation] = useState(todayISO());
  const [feedback, setFeedback] = useState(null);

  const [saveCompte, { loading }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [
      { query: GET_ALL_COMPTES },
      { query: GET_TOTAL_SOLDE },
    ],
    awaitRefetchQueries: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const parsedSolde = parseFloat(solde);
    if (Number.isNaN(parsedSolde) || parsedSolde < 0) {
      setFeedback({ type: 'error', message: 'Veuillez saisir un solde initial valide (>= 0).' });
      return;
    }

    try {
      const { data } = await saveCompte({
        variables: {
          compte: {
            solde: parsedSolde,
            dateCreation: dateCreation || todayISO(),
            type,
          },
        },
      });
      setSolde('');
      setType(TypeCompte.COURANT);
      setDateCreation(todayISO());
      setFeedback({
        type: 'success',
        message: `Compte #${data?.saveCompte?.id ?? ''} créé avec succès !`,
      });
    } catch (error) {
      console.error('Erreur lors de la création du compte :', error);
      setFeedback({
        type: 'error',
        message: error.message || 'Erreur lors de la création du compte.',
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">Créer un Compte</h2>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Mutation GraphQL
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
          <label htmlFor="compte-solde" className="block text-sm font-medium text-gray-700 mb-1">
            Solde initial (DH)
          </label>
          <input
            id="compte-solde"
            type="number"
            step="0.01"
            min="0"
            value={solde}
            onChange={(e) => setSolde(e.target.value)}
            required
            placeholder="Ex: 5000.00"
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="compte-type" className="block text-sm font-medium text-gray-700 mb-1">
              Type de compte
            </label>
            <select
              id="compte-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={TypeCompte.COURANT}>COURANT</option>
              <option value={TypeCompte.EPARGNE}>EPARGNE</option>
            </select>
          </div>

          <div>
            <label htmlFor="compte-date" className="block text-sm font-medium text-gray-700 mb-1">
              Date de création
            </label>
            <input
              id="compte-date"
              type="date"
              value={dateCreation}
              onChange={(e) => setDateCreation(e.target.value)}
              required
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
        >
          {loading ? 'Création en cours...' : 'Créer un compte'}
        </button>
      </form>
    </div>
  );
};

export default CreateCompte;
