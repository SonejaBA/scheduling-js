import { supabase } from '../../lib/supabase.js'
import { createStaffRepository } from './staffRepositoryCore.js'

const staffRepository = createStaffRepository(supabase)

export const getStaff = staffRepository.getStaff
export const addStaff = staffRepository.addStaff
export const renameStaff = staffRepository.renameStaff
export const deleteStaff = staffRepository.deleteStaff
export const saveStaffOrder = staffRepository.saveStaffOrder
