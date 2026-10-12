'use client';

import { useState, useEffect } from 'react';
import { foneZoneStore } from '../lib/supabase/store';
import { RepairJob } from '../lib/types/database';

export function useRealtimeRepairs(searchQuery = '') {
  const [repairs, setRepairs] = useState<RepairJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const update = () => {
      const data = searchQuery
        ? foneZoneStore.searchRepairsByCustomerOrTicket(searchQuery)
        : foneZoneStore.getRepairs();
      setRepairs([...data]);
      setLoading(false);
    };

    update();
    const unsubscribe = foneZoneStore.subscribe(update);
    return () => unsubscribe();
  }, [searchQuery]);

  return { repairs, loading };
}

export function useRealtimeSingleRepair(ticketIdOrUuid: string) {
  const [repair, setRepair] = useState<RepairJob | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const update = () => {
      if (!ticketIdOrUuid) {
        setRepair(undefined);
        setLoading(false);
        return;
      }
      const data = foneZoneStore.getRepairById(ticketIdOrUuid);
      setRepair(data ? { ...data } : undefined);
      setLoading(false);
    };

    update();
    const unsubscribe = foneZoneStore.subscribe(update);
    return () => unsubscribe();
  }, [ticketIdOrUuid]);

  return { repair, loading };
}
