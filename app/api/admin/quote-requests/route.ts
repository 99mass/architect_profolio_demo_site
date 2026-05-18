import { createServiceRoleClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceRoleClient()
    const { data, error } = await supabase
      .from('quote_requests')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error (GET requests):', error)
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ data }, { status: 200 })
  } catch (err) {
    console.error('Error fetching requests:', err)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
