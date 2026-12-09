import React from 'react';
import { useQuery } from '@apollo/client';
import {
  GET_ALL_TRANSACTIONS,
  GET_COMPTE_TRANSACTIONS,
  GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';
import { formatAmount, formatDate } from '../utils/formatters';

const TransactionList = ({ selectedCompteId, onClearFilter }) => {
  const {
    loading: loadingAll,
    error: errorAll,
    data: dataAll,
    refetch: refetchAll,
  } = useQuery(GET_ALL_TRANSACTIONS, {
    skip: Boolean(selectedCompteId),
  });

  const {
    loading: loadingByCompte,
    error: errorByCompte,
    data: dataByCompte,
    refetch: refetchByCompte,
  } = useQuery(GET_COMPTE_TRANSACTIONS, {
    variables: { id: selectedCompteId },
    skip: !selectedCompteId,
  });

  const { data: statsData } = useQuery(GET_TRANSACTION_STATS);

  const loading = selectedCompteId ? loadingByCompte : loadingAll;
  const error = selectedCompteId ? errorByCompte : errorAll;
  const transactions = selectedCompteId
    ? dataByCompte?.compteTransactions ?? []
    : dataAll?.allTransactions ?? [];
  const stats = statsData?.transactionStats;

  const handleRefresh = () => {
    if (selectedCompteId) {
      refetchByCompte();
    } else {
      refetchAll();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Historique des Transactions</h2>
          {selectedCompteId && (
            <p className="text-xs text-blue-600 mt-0.5">
              Filtré pour le compte #{selectedCompteId}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedCompteId && onClearFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Voir tout
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Actualiser
          </button>
        </div>
      </div>

      {/* Statistiques des transactions (Query transactionStats) */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-slate-500">Opérations</p>
            <p className="text-lg font-bold text-slate-800">{stats.count}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <p className="text-xs text-emerald-700">Total Dépôts</p>
            <p className="text-base font-bold text-emerald-800 truncate">
              +{formatAmount(stats.sumDepots)}
            </p>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
            <p className="text-xs text-rose-700">Total Retraits</p>
            <p className="text-base font-bold text-rose-800 truncate">
              -{formatAmount(stats.sumRetraits)}
            </p>
          </div>
        </div>
      )}

      {loading && (
        <div className="py-8 text-center text-sm text-gray-500">
          Chargement des transactions...
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          Erreur lors du chargement : {error.message}
        </div>
      )}

      {!loading && !error && transactions.length === 0 && (
        <div className="py-8 text-center text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg">
          Aucune transaction enregistrée.
        </div>
      )}

      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {transactions.map((tx) => {
          const isDepot = tx.type === TypeTransaction.DEPOT;

          return (
            <div
              key={tx.id}
              className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      isDepot
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {tx.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    Transaction #{tx.id}
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Compte #{tx.compte?.id ?? '—'}{' '}
                  {tx.compte?.type ? `(${tx.compte.type})` : ''} • {formatDate(tx.date)}
                </p>
              </div>
              <span
                className={`text-base font-bold whitespace-nowrap ${
                  isDepot ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {isDepot ? '+' : '-'}
                {formatAmount(tx.montant)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TransactionList;
