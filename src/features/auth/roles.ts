import type { Role } from '../../types/database';

const homes: Record<Role, string> = { student: '/etudiant', manager: '/responsable', admin: '/admin' };

export const homeFor = (role: Role) => homes[role];
