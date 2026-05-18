import { User } from '../types';

export const users: User[] = [
  {
    id: 'user_free_1',
    name: 'Alex Doe',
    plan: 'free',
    role: 'member'
  },
  {
    id: 'user_prof_1',
    name: 'Dra. Ana García',
    plan: 'professional',
    role: 'member'
  },
  {
    id: 'user_team_1',
    name: 'Carla Rossi',
    plan: 'team',
    role: 'member',
    teamId: 'team_hospital_x'
  },
  {
    id: 'user_team_2',
    name: 'Pedro Mardones',
    plan: 'team',
    role: 'member',
    teamId: 'team_hospital_x'
  },
  {
    id: 'user_admin_1',
    name: 'Dr. Rivera',
    plan: 'team',
    role: 'admin',
    teamId: 'team_hospital_x'
  }
];