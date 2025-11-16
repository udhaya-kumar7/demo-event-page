// Minimal mock data for frontend-only demo
export const users = [
  { id: 'demo_user_1', email: 'demo@local', password: 'password' }
];

export const calendars = [
  { _id: 'cal_1', name: 'Community Events', description: 'Local happenings', color: '#ef4444', visibility: 'Public', createdBy: { _id: 'demo_user_1', email: 'demo@local' } },
  { _id: 'cal_2', name: 'Tech Meetups', description: 'Tech community events', color: '#0ea5e9', visibility: 'Public', createdBy: { _id: 'demo_user_1', email: 'demo@local' } }
];

export const events = [
  { _id: 'evt_1', title: 'Live Music Night', description: 'Local band performs', date: new Date().toISOString(), time: '19:00', location: 'Main Hall', calendarId: 'cal_1', createdBy: { _id: 'demo_user_1', email: 'demo@local' }, image: '/images/event1.jpg', category: 'music', createdAt: new Date().toISOString() },
  { _id: 'evt_2', title: 'React Meetup', description: 'Discuss React 19 features', date: new Date(Date.now() + 86400000).toISOString(), time: '18:00', location: 'Tech Hub', calendarId: 'cal_2', createdBy: { _id: 'demo_user_1', email: 'demo@local' }, image: '/images/event2.jpg', category: 'tech', createdAt: new Date().toISOString() }
];
