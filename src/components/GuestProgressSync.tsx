'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { syncGuestProgressAfterAuth } from '@/lib/guest-progress';

export default function GuestProgressSync() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    void syncGuestProgressAfterAuth().then((synced) => {
      if (active && synced) router.refresh();
    });
    return () => {
      active = false;
    };
  }, [router]);

  return null;
}
