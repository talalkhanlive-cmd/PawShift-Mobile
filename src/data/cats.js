/**
 * cats.js
 * ------------------------------------------------------------------
 * Hard-coded cat information and DEMONSTRATION clinic information.
 * The shelter has about 30 cats; this prototype includes 5.
 *
 * FACTS FROM THE PROJECT BRIEF vs. INVENTED DEMO DATA
 * Only two cat facts come from the project brief:
 *   - Miro bites when picked up.
 *   - Pätkä has medicine at 18:00.
 * These are the ONLY entries in `alerts`, and `fromBrief: true` marks
 * them. Everything else — the other cats, descriptions and care notes
 * (`demoDetails`) — is invented to make the prototype look realistic,
 * and the Cat care screen labels it as demonstration data.
 * No medication dose or administration method is given, because the
 * brief does not specify one.
 *
 * `alerts` are shown with a text label ("Handling warning",
 * "Medication"), never with colour alone.
 */

export const cats = [
  {
    id: 'cat-miro',
    name: 'Miro',
    alerts: [{ type: 'caution', text: 'Bites when picked up.', fromBrief: true }],
    demoDetails: 'Grey tabby, 6 years. Friendly when left on the floor.',
  },
  {
    id: 'cat-patka',
    name: 'Pätkä',
    alerts: [{ type: 'medicine', text: 'Medicine at 18:00.', fromBrief: true }],
    demoDetails: 'Black and white, 11 years.',
  },
  {
    id: 'cat-viiru',
    name: 'Viiru',
    alerts: [],
    demoDetails: 'Orange tabby, 2 years. Calm; goes into the carrier easily.',
  },
  {
    id: 'cat-lumi',
    name: 'Lumi',
    alerts: [],
    demoDetails: 'White, 4 years. Shy; approach slowly and let her come to you.',
  },
  {
    id: 'cat-kittens',
    name: 'Kitten litter (4 kittens)',
    alerts: [],
    demoDetails: '7 weeks old, going to a foster home. Foster kit is packed in Box F.',
  },
];

// ---------------------------------------------------------------------
// DEMONSTRATION DATA — these clinics and addresses are INVENTED for the
// prototype. They are not real businesses. The UI shows this clearly.
// ---------------------------------------------------------------------
export const clinics = {
  'clinic-a': {
    id: 'clinic-a',
    name: 'Demo Paws Veterinary Clinic',
    address: 'Esimerkkikatu 12, 70100 Kuopio (invented address)',
    phone: '000 000 0000 (demo)',
    isDemo: true,
  },
  'clinic-b': {
    id: 'clinic-b',
    name: 'Sample Cat Care Clinic',
    address: 'Testitie 3 B, 70600 Kuopio (invented address)',
    phone: '000 000 0001 (demo)',
    isDemo: true,
  },
};

// Where drivers collect the cat and carrier (also demo data).
export const SHELTER_PICKUP = 'PawShift demo shelter, back door, Demokuja 1 (invented address)';

/** Find one cat by id. */
export function getCat(id) {
  return cats.find((c) => c.id === id);
}
