import { getPickerCandidates } from '../src/logic/pickerCandidates';
import { volunteers } from '../src/data/volunteers';

describe('volunteer picker candidates (UI-DET-17)', () => {
  const nonCoordinators = volunteers.filter((v) => v.role !== 'coordinator');

  test('reassign leaves out the volunteer being replaced', () => {
    const from = nonCoordinators[0];
    const list = getPickerCandidates(volunteers, { mode: 'reassign', fromId: from.id });
    expect(list.map((v) => v.id)).not.toContain(from.id);
    expect(list).toHaveLength(nonCoordinators.length - 1);
  });

  test('assign lists every non-coordinator', () => {
    const list = getPickerCandidates(volunteers, { mode: 'assign' });
    expect(list).toHaveLength(nonCoordinators.length);
  });

  test('coordinators are never listed', () => {
    for (const picker of [{ mode: 'assign' }, { mode: 'reassign', fromId: nonCoordinators[0].id }]) {
      expect(getPickerCandidates(volunteers, picker).some((v) => v.role === 'coordinator')).toBe(false);
    }
  });
});
