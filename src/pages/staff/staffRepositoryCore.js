const LOCAL_STAFF_STORAGE_KEY = 'scheduling-js.staff-manager.v1'

export function createStaffRepository(client, getStorage = () => globalThis.localStorage) {
  function getClient() {
    if (!client) {
      throw new Error('Supabase is not configured.')
    }

    return client
  }

  async function getStaff() {
    const { data, error } = await getClient()
      .from('staff')
      .select('id, name, sort_order')
      .order('sort_order', { ascending: true })

    if (error) throw error
    if (data.length > 0) return data

    const storage = getStorage()
    const savedStaff = storage.getItem(LOCAL_STAFF_STORAGE_KEY)
    if (!savedStaff) return data

    let localStaff
    try {
      localStaff = JSON.parse(savedStaff)
    } catch {
      return data
    }

    if (!Array.isArray(localStaff) || localStaff.length === 0) return data

    const staffToImport = localStaff.map((person, sortOrder) => ({
      id: person.id,
      name: person.name,
      sort_order: sortOrder,
    }))
    const { data: importedStaff, error: importError } = await getClient()
      .from('staff')
      .insert(staffToImport)
      .select('id, name, sort_order')
      .order('sort_order', { ascending: true })

    if (importError) throw importError

    storage.removeItem(LOCAL_STAFF_STORAGE_KEY)
    return importedStaff
  }

  async function addStaff(name, sortOrder) {
    const { data, error } = await getClient()
      .from('staff')
      .insert({ name, sort_order: sortOrder })
      .select('id, name, sort_order')
      .single()

    if (error) throw error
    return data
  }

  async function renameStaff(staffId, name) {
    const { data, error } = await getClient()
      .from('staff')
      .update({ name })
      .eq('id', staffId)
      .select('id, name, sort_order')
      .single()

    if (error) throw error
    return data
  }

  async function deleteStaff(staffId) {
    const { error } = await getClient()
      .from('staff')
      .delete()
      .eq('id', staffId)

    if (error) throw error
  }

  async function saveStaffOrder(staff) {
    const updates = staff.map((person, sortOrder) => (
      getClient()
        .from('staff')
        .update({ sort_order: sortOrder })
        .eq('id', person.id)
    ))

    const results = await Promise.all(updates)
    const failedUpdate = results.find(result => result.error)

    if (failedUpdate) throw failedUpdate.error
  }

  return { getStaff, addStaff, renameStaff, deleteStaff, saveStaffOrder }
}
