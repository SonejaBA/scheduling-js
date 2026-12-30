import { supabase } from '../../lib/supabase.js'
import { createScheduleRepository } from './scheduleRepositoryCore.js'

const scheduleRepository = createScheduleRepository(supabase)

export const getSchedule = scheduleRepository.getSchedule
export const saveSchedule = scheduleRepository.saveSchedule
