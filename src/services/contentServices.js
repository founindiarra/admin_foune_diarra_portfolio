import { createListService } from './listService'

export const experiencesService = createListService('/experiences')
export const educationService = createListService('/education')
export const milestonesService = createListService('/milestones')
export const skillsService = createListService('/skills')
export const categoriesService = createListService('/skill-categories')
