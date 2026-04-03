'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchInventory();
    
    // Unique channel name
    const channelName = `inventory-changes-${Math.random()}`;
    const channel = supabase.channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventory' },
        (payload) => {
          fetchInventory();
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchInventory = async () => {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching inventory:', error.message || error);
        return;
      }

      if (data && data.length > 0) {
        const formattedItems = data.map(item => ({
          id: item.id,
          name: item.name,
          quantity: Number(item.quantity),
          price: Number(item.price)
        }));
        setItems(formattedItems);
      } else {
        // Fallback or empty state setup (like if dummy items were needed)
        // If data is genuinely empty, this just sets an empty array
        setItems([]);
      }
    } catch (e) {
      console.error('Failed to fetch from supabase', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const addItem = async (name: string, quantity: number, price: number) => {
    // Optimistic update
    const tempItem: InventoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      quantity,
      price,
    };
    setItems((prev) => [tempItem, ...prev]);

    try {
       const { error } = await supabase
        .from('inventory')
        .insert([{ name, quantity, price }]);

       if (error) {
         console.error('Error inserting item:', error);
       }
    } catch (e) {
      console.error('Save failed', e);
    }
  };

  const updateQuantity = async (id: string, delta: number) => {
    // Find item
    const itemToUpdate = items.find(item => item.id === id);
    if (!itemToUpdate) return;
    
    const newQty = Math.max(0, itemToUpdate.quantity + delta);

    // Optimistic update
    setItems((prev) => prev.map(item => 
      item.id === id ? { ...item, quantity: newQty } : item
    ));

    try {
      const { error } = await supabase
        .from('inventory')
        .update({ quantity: newQty })
        .eq('id', id);

      if (error) {
         console.error('Error updating quantity:', error);
      }
    } catch (e) {
       console.error('Update failed', e);
    }
  };

  return {
    items,
    addItem,
    updateQuantity,
    isLoaded
  };
}
