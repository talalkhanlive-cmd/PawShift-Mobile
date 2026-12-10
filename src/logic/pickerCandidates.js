// Who appears in the coordinator's volunteer list (UI-DET-17).
// Pure function so it can be unit-tested without rendering.
//
// Coordinators are never listed. When reassigning, the volunteer being
// replaced is left out: the eligibility check treats them as already
// gone, so listing them would wrongly show "Can take".
export function getPickerCandidates(allVolunteers, picker) {
  return allVolunteers.filter(
    (v) => v.role !== 'coordinator' && !(picker.mode === 'reassign' && v.id === picker.fromId),
  );
}
