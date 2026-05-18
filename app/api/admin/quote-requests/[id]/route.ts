import { createServiceRoleClient } from '@/lib/supabase/server'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return Response.json({ error: 'Missing id' }, { status: 400 })
    }

    const supabase = createServiceRoleClient()
    const { error } = await supabase
      .from('quote_requests')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase delete error:', error)
      return Response.json({ error: 'Delete failed' }, { status: 500 })
    }

    console.log('✓ Request deleted:', id)
    return Response.json({ success: true }, { status: 200 })
  } catch (err) {
    console.error('Delete error:', err)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()

    if (!id || !status) {
      return Response.json({ error: 'Missing id or status' }, { status: 400 })
    }

    const supabase = createServiceRoleClient()
    const { error } = await supabase
      .from('quote_requests')
      .update({ status })
      .eq('id', id)

    if (error) {
      console.error('Supabase update error:', error)
      return Response.json({ error: 'Update failed' }, { status: 500 })
    }

    console.log('✓ Status updated:', id, '→', status)
    return Response.json({ success: true }, { status: 200 })
  } catch (err) {
    console.error('Update error:', err)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
