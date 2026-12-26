// Everything that may change lives here. After a change run: node build.mjs
export default {
  site: 'https://akilrafuna.github.io/AgronQerimi', // change to the real domain once it is bought
  live: false,      // false = every page tells Google "do not index". Set to true only on the real domain.
  reviewed: false,  // set to true after Dr. Qerimi has read the medical pages: adds his name as reviewer
  hours: null,      // e.g. [{ days: ['Monday','Tuesday'], opens: '15:00', closes: '19:00', label: { sq: 'E hënë, e martë: 15:00-19:00', en: 'Mon, Tue: 3-7 pm', de: 'Mo, Di: 15-19 Uhr' } }]
  tel: '+38344417849', telShow: { sq: '044 417 849', en: '+383 44 417 849', de: '+383 44 417 849' },
  email: 'aq311@hotmail.com',
  facebook: 'https://www.facebook.com/dr.agronqerimikardiolog', instagram: 'https://www.instagram.com/dr.agronqerimi',
  updated: '2026-12-26',
};
