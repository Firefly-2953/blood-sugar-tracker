import type { User } from '@supabase/supabase-js';
import { LogOut } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

type UserBarProps = {
  user: User;
};

export function UserBar({ user }: UserBarProps) {
  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <section className="user-bar" aria-label="Signed in user">
      <div>
        <span>Signed in</span>
        <strong>{user.email}</strong>
      </div>
      <button className="secondary-button" type="button" onClick={handleSignOut}>
        <LogOut aria-hidden="true" size={16} />
        <span>Sign out</span>
      </button>
    </section>
  );
}
