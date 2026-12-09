import React, { useState } from 'react';
import { ApolloProvider } from '@apollo/client';
import { client } from './apollo/client';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import './App.css';

function App() {
  const [selectedCompteId, setSelectedCompteId] = useState('');

  return (
    <ApolloProvider client={client}>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <header className="text-center mb-8">
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wide uppercase bg-blue-100 text-blue-800 rounded-full mb-2">
              TP 16 — React • GraphQL • Apollo Client
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
              Gestion des Comptes et Transactions
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              Connecté à l&apos;API GraphQL via Apollo Client (<code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs">/graphql</code> → <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs">localhost:8082</code>)
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <CreateCompte />
              <CompteList
                selectedCompteId={selectedCompteId}
                onSelectCompte={setSelectedCompteId}
              />
            </div>
            <div className="space-y-6">
              <TransactionForm selectedCompteId={selectedCompteId} />
              <TransactionList
                selectedCompteId={selectedCompteId}
                onClearFilter={() => setSelectedCompteId('')}
              />
            </div>
          </div>
        </div>
      </div>
    </ApolloProvider>
  );
}

export default App;
