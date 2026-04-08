import { createClient } from '@/lib/supabase/server';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Saved Addresses' };

export default async function AddressesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: addresses } = await supabase
    .from('addresses')
    .select('*')
    .eq('profile_id', user!.id)
    .order('is_default', { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Saved Addresses</h1>

      {(addresses?.length ?? 0) === 0 ? (
        <p className="text-gray-400">No saved addresses yet. Add one during checkout.</p>
      ) : (
        <div className="space-y-3">
          {addresses!.map((addr) => (
            <div
              key={addr.id}
              className="rounded-xl border border-gray-200 p-4 space-y-1"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900">{addr.label}</span>
                {addr.is_default && (
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                    Default
                  </span>
                )}
              </div>
              <p className="text-gray-700">
                {addr.full_name} · {addr.phone}
              </p>
              <p className="text-gray-500 text-sm">
                {addr.address_line1}
                {addr.address_line2 && `, ${addr.address_line2}`},{' '}
                {addr.city}, {addr.state}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
