import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';
import { formatAmount, formatDate } from '../utils/formatters';

const CompteList = ({ selectedCompteId, onSelectCompte }) => {
  const [filterType, setFilterType] = useState('ALL');

  const { loading, error, data, refetch } = useQuery(GET_ALL_COMPTES);
  const { data: statsData } = useQuery(GET_TOTAL_SOLDE);

  const comptes = data?.allComptes ?? [];
  const filteredComptes =
    filterType === 'ALL'
      ? comptes
      : comptes.filter((c) => c.type === filterType);

  const totalStats = statsData?.totalSolde;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-800">Liste des Comptes</h2>
        <div className="flex items-center gap-2">
          <select
            aria-label="Filtrer par type de compte"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tous les types</option>
            <option value={TypeCompte.COURANT}>COURANT</option>
            <option value={TypeCompte.EPARGNE}>EPARGNE</option>
          </select>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Actualiser
          </button>
        </div>
      </div>

      {/* Statistiques globales (Query totalSolde) */}
      {totalStats && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-slate-500">Nombre</p>
            <p className="text-lg font-bold text-slate-800">{totalStats.count}</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-600">Solde Total</p>
            <p className="text-base font-bold text-blue-800 truncate">
              {formatAmount(totalStats.sum)}
            </p>
          </div>
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
            <p className="text-xs text-indigo-600">Moyenne</p>
            <p className="text-base font-bold text-indigo-800 truncate">
              {formatAmount(totalStats.average)}
            </p>
          </div>
        </div>
      )}

      {loading && (
        <div className="py-8 text-center text-sm text-gray-500">
          Chargement des comptes...
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          Erreur lors du chargement : {error.message}
        </div>
      )}

      {!loading && !error && filteredComptes.length === 0 && (
        <div className="py-8 text-center text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg">
          Aucun compte trouvé.
        </div>
      )}

      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {filteredComptes.map((compte) => {
          const isSelected = String(selectedCompteId) === String(compte.id);
          const isCourant = compte.type === TypeCompte.COURANT;

          return (
            <div
              key={compte.id}
              onClick={() => onSelectCompte && onSelectCompte(isSelected ? '' : compte.id)}
              className={`p-4 rounded-lg border transition-all ${
                onSelectCompte ? 'cursor-pointer' : ''
              } ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-700">
                    Compte #{compte.id}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      isCourant
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {compte.type}
                  </span>
                </div>
                <span className="text-base font-bold text-gray-900">
                  {formatAmount(compte.solde)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Créé le : {formatDate(compte.dateCreation)}</span>
                {onSelectCompte && (
                  <span className="text-blue-600 font-medium">
                    {isSelected ? 'Sélectionné ✓' : 'Voir transactions →'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CompteList;
