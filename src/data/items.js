// Inventory items. n = name, d = description (spoken by the Inspector).
// Optional `stamp` handlers run when a stamp is used on the item in the pocket.

export default {
  report: {
    n: () => 'Incident Report 4471',
    d: () =>
      '"Valley of Incorrect Weather. Rain falling upward. Thunder apologetic. Please restore order, or at least file something."',
    // Approving the report itself is the fourth-wall cheat (see the incident file).
    stamp: {
      APPROVED: (g) => g.cheat(),
      DENIED: (g) =>
        g.look(
          "Denying an incident doesn't make it go away. I've tried. Ask my last three line managers.",
        ),
    },
  },
  form12: {
    n: (st) => (st.f.f12ok ? 'Form 12 (approved)' : 'Form 12'),
    d: (st) =>
      st.f.f12ok
        ? 'Form 12: Application for a Stamp. Approved, by me, for me. Airtight.'
        : 'Form 12: Application for a Stamp. It has to be APPROVED before the Stamp-O-Matic will accept it.',
    stamp: {
      APPROVED: (g) => {
        if (g.st.f.f12ok)
          return g.look('Already approved. Approving it twice would be showing off.')
        g.st.f.f12ok = true
        g.say('You approve your own application.', [
          'Inspector',
          'Highly irregular. Totally standard.',
        ])
      },
      DENIED: (g) =>
        g.look(
          'If I deny my own application, I need another application to appeal it. Better not.',
        ),
    },
  },
  moustache: {
    n: () => 'Emergency moustache',
    d: () => 'For emergencies of a moustache nature.',
  },
  kilo: {
    n: () => 'One confused kilogram',
    d: () => "It definitely weighs a kilogram. It just isn't sure of what.",
  },
  sheep: {
    n: () => 'Snowflake (sheep)',
    d: () => 'A tiny sheep. Technically a snowflake. It baas softly at zero degrees.',
  },
  form7a: {
    n: () => 'Form 7A',
    d: () =>
      "Form 7A. Not to be confused with Form 7B. Nobody has ever seen Form 7B. Some say it doesn't exist. Others say it's in the City of Forgotten Ideas.",
  },
  report5502: {
    n: () => 'Incident Report 5502',
    d: () =>
      '"City of Forgotten Ideas. Unfinished thoughts piling up in the streets. The Door of Unfinished Thoughts is jammed. Please finish something."',
    stamp: {
      APPROVED: (g) =>
        g.look(
          "Approving my own report again? They've closed that loophole. There's a memo. I approved it.",
        ),
    },
  },
  newspaper: {
    n: () => "Yesterday's News",
    d: () =>
      'Front page: "PROFESSOR SANDWICH: OPEN ABOUT NOTHING." The photograph shows a famous inventor without his top slice. Scandalous, for a sandwich.',
  },
  memory: {
    n: () => 'Half a memory of Form 7B',
    d: () => "Half a memory of Form 7B. Something to do with plumbing? And then... no. It's gone.",
  },
  report6603: {
    n: () => 'Incident Report 6603',
    d: () =>
      '"Ocean of Administrative Forms. A form that does not exist has been reported missing. Please find it." The paper is damp.',
    stamp: {
      APPROVED: (g) =>
        g.look("Approving my own report? That loophole's closed. Also it's wet, and the ink runs."),
    },
  },
  indexcard: {
    n: () => 'Form 7B index card (pending)',
    d: () =>
      "The form that doesn't exist, now pending: the index card for Form 7B. CATEGORY: FACILITIES. The rest is smudged. It smells faintly of bleach.",
  },
  report7704: {
    n: () => 'Incident Report 7704',
    d: () =>
      '"Mount Bureaucracy. The Summit Permit Office is closed until someone submits a Summit Permit, which can only be obtained at the Summit. Please climb it."',
    stamp: {
      APPROVED: (g) => g.look('Approving my own report needs a permit. Which needs a permit. No.'),
    },
  },
  assent: {
    n: () => 'Royal Assent (a feather)',
    d: () =>
      'Royal Assent from the Queen of Pigeons: one grey feather, officially danced. It outranks every permit on the mountain.',
  },
  reference: {
    n: () => "Colin's reference",
    d: () =>
      '"To whom it may concern. The Inspector is perfectly normal. Signed, Colin (also normal)."',
  },
  climbpermit: {
    n: () => 'Climbing Permit (singed)',
    d: () =>
      'A Climbing Permit, issued by Human Resources and dried with dragon breath. Valid for one ascent, or one small fire.',
  },
  slip: {
    n: () => 'Master index slip: Form 7B',
    d: () =>
      'MASTER INDEX. FORM 7B. Filed under: FACILITIES. Location: ROOM 7, CUBICLE B. I have a terrible feeling about this.',
  },
  report8805: {
    n: () => 'Incident Report 8805',
    d: () =>
      '"The Helpdesk. Room 7 is closed. Facilities may be contacted by telephone only, via the Helpdesk. Calls may be recorded, ignored, or both."',
    // Trying to cheat at the Helpdesk only gets the cheat transferred.
    stamp: {
      APPROVED: (g) => g.cheat(),
    },
  },
  ticket78: {
    n: () => 'Queue ticket (78? 7B?)',
    d: () =>
      'A queue ticket. Number 78. Or 7B. The ink has run. Squint one way and it is a seventy-eight. Squint the other and it is the Holy Grail.',
  },
  form7b: {
    n: () => 'The Holy Form 7B',
    d: () =>
      'Form 7B: Toilet Risk Assessment. Risks identified: the floor, mostly. Recommendation: wash hands. Approved by Facilities, Cubicle B.',
  },
  form78: {
    n: () => 'Form 78',
    d: () => 'Form 78. It was in my in-tray all along.',
  },
}
