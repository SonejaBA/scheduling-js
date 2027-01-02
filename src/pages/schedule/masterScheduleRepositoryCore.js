export function createMasterScheduleRepository(client) {
  function getClient() {
    if (!client) {
      throw new Error('Supabase is not configured.')
    }

    return client
  }

  async function getMasterSchedule(weekday) {
    const { data, error } = await getClient()
      .from('master_schedule_days')
      .select('schedule')
      .eq('weekday', weekday)
      .maybeSingle()

    if (error) throw error

    return data?.schedule ?? {}
  }

  async function saveMasterSchedule(weekday, schedule) {
    const { error } = await getClient()
      .from('master_schedule_days')
      .upsert(
        { weekday, schedule },
        { onConflict: 'weekday' },
      )

    if (error) throw error
  }

  return { getMasterSchedule, saveMasterSchedule }
}
