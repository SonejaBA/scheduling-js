import { supabase } from '../../lib/supabase.js'
import { createMasterScheduleRepository } from './masterScheduleRepositoryCore.js'

const masterScheduleRepository = createMasterScheduleRepository(supabase)

export const getMasterSchedule = masterScheduleRepository.getMasterSchedule
export const saveMasterSchedule = masterScheduleRepository.saveMasterSchedule
