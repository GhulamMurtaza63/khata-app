'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export type TransactionType = 'income' | 'debt';

export interface Transaction {
  id: string;
  name: string;
  amount: number;
  type: TransactionType;
  timestamp: number;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchTransactions();
    
    // Unique channel name for each hook instance to prevent subscribe conflict
    const channelName = `transactions-changes-${Math.random()}`;
    const channel = supabase.channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions' },
        (payload) => {
          fetchTransactions();
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching transactions:', error.message || error);
        // Supabase error object comes with message
        return;
      }

      if (data) {
        const formattedTxs = data.map(item => ({
          id: item.id,
          name: item.name,
          amount: Number(item.amount),
          type: item.type as TransactionType,
          timestamp: new Date(item.created_at).getTime()
        }));
        setTransactions(formattedTxs);
      }
    } catch (e) {
      console.error('Failed to fetch from supabase', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const addTransaction = async (name: string, amount: number, type: TransactionType) => {
    // Optimistic update for speedy UI
    const tempTx: Transaction = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      amount,
      type,
      timestamp: Date.now(),
    };
    setTransactions((prev) => [tempTx, ...prev]);

    try {
      const { error } = await supabase
        .from('transactions')
        .insert([{ name, amount, type }]);

      if (error) {
        console.error('Error inserting transaction:', error);
        // Better error handling should revert optimistic update here, 
        // but skipping for simplicity
      }
    } catch (e) {
      console.error('Save failed', e);
    }
  };

  const getRecentTransactions = (limit: number = 5) => {
    return transactions.slice(0, limit);
  };

  const getTotalIncome = () => {
    return transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  };

  const getTotalDebt = () => {
    return transactions.filter(t => t.type === 'debt').reduce((sum, t) => sum + t.amount, 0);
  };

  const getCustomerBalances = () => {
    const balances: Record<string, number> = {};
    transactions.forEach((t) => {
      if (!balances[t.name]) balances[t.name] = 0;
      if (t.type === 'debt') {
        balances[t.name] += t.amount;
      } else if (t.type === 'income') {
        balances[t.name] -= t.amount;
      }
    });

    return Object.entries(balances).map(([name, balance]) => ({
      name,
      balance,
    }));
  };

  return {
    transactions,
    addTransaction,
    getRecentTransactions,
    getTotalIncome,
    getTotalDebt,
    getCustomerBalances,
    isLoaded
  };
}
