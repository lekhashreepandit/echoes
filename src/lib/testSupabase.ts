import { supabase } from './supabase';

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('workspaces')
    .select('id, name')
    .limit(1);

  if (error) {
    console.error('Supabase connection failed:', error.message);
    return;
  }

  console.log('Supabase connected successfully!');
  console.log('Workspace data:', data);
}