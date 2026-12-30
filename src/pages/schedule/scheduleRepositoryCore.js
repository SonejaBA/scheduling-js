export function createScheduleRepository(client) {
  function getClient() {
    if (!client) {
      throw new Error('Supabase is not configured.')
    }

    return client
  }

  async function getSchedule(date) {
    const { data, error } = await getClient()
      .from('schedule_days')
      .select('schedule')
      .eq('schedule_date', date)
      .maybeSingle()

    if (error) throw error

    return data?.schedule ?? {}
  }

  async function saveSchedule(date, schedule) {
    const { error } = await getClient()
      .from('schedule_days')
      .upsert(
        { schedule_date: date, schedule },
        { onConflict: 'schedule_date' },
      )

    if (error) throw error
  }

  return { getSchedule, saveSchedule }
}
