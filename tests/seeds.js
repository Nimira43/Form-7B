// Saved games at the start of each incident, so each test can jump straight in.

const base = () => ({
  scene: 'office',
  incident: '4471',
  inv: ['moustache', 'kilo'],
  stamps: ['APPROVED'],
  tea: false,
  f: {},
  hints: {},
  seen: {},
  retorts: [],
  // keep the satsuma's random appearance out of the way unless a test wants it
  satsuma2: 'nowhere',
})

const save = (st, px = 440, py = 488) => ({ v: 1, px, py, st })

export const fresh = () => save(base())

export const after4471 = () => {
  const st = base()
  st.incident = '4471'
  st.inv.push('report', 'form7a')
  st.stamps.push('DENIED')
  Object.assign(st.f, {
    report: true,
    form12: true,
    f12ok: true,
    been: true,
    denied: true,
    calm: true,
    sign: true,
    solved: true,
    ack4471: true,
  })
  st.seen['satsuma-1'] = st.seen['satsuma-3'] = true
  return save(st)
}

export const after5502 = () => {
  const s = after4471()
  const st = s.st
  st.incident = '5502'
  st.inv.push('report5502', 'memory')
  st.stamps.push('TRANSFERRED')
  Object.assign(st.f, {
    c_report: true,
    c_been: true,
    c_doubt: true,
    c_cave: true,
    c_socks: true,
    c_solved: true,
    ack5502: true,
  })
  return s
}

export const after6603 = () => {
  const s = after5502()
  const st = s.st
  st.incident = '6603'
  st.inv.push('report6603', 'indexcard')
  st.stamps.push('PENDING')
  Object.assign(st.f, {
    o_report: true,
    o_been: true,
    o_licensed: true,
    o_light: true,
    o_solved: true,
    ack6603: true,
  })
  return s
}

export const after7704 = () => {
  const s = after6603()
  const st = s.st
  st.incident = '7704'
  st.inv.push('report7704', 'slip')
  // the comebacks a full playthrough has overheard by now
  st.retorts = ['latin', 'triplicate', 'noWrong', 'beanie', 'inside', 'post', 'pending']
  Object.assign(st.f, {
    m_report: true,
    m_been: true,
    m_met: true,
    m_danced: true,
    m_assentGiven: true,
    m_refGiven: true,
    m_permit: true,
    m_upright: true,
    c_up: 'used',
    m_solved: true,
    ack7704: true,
  })
  return s
}

export const after8805 = () => {
  const s = after7704()
  const st = s.st
  st.incident = '8805'
  st.inv.push('report8805', 'ticket78', 'form7b')
  st.retorts.push('normal', 'offon', 'hold')
  Object.assign(st.f, {
    h_report: true,
    h_been: true,
    h_called: true,
    h_first: true,
    h_forms: true,
    h_reality: true,
    h_exist: true,
    h_pending: true,
    h_through: true,
    h_solved: true,
    ack8805: true,
    c_queue: 'used',
  })
  return s
}
