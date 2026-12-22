// Public skeleton only. Real content lives in the private data repo.
const names = ['Literature review', 'Questionnaire design', 'Round 1 internal review', 'Round 2 expert panels', 'Cognitive interviews', 'Flying system build', 'Group A study (EFA)', 'Group B study (CFA and SEM)', 'ISMAR paper', 'Full study', 'CHI paper'];
export function defaultWorkspace() {
  const sections = {}; const stages = [];
  names.forEach((t, i) => {
    const id = `stage_${i + 1}`;
    stages.push(id);
    sections[id] = { id, title: t, parent: null, children: [], status: 'todo', target: '', overview: '', blocks: [] };
  });
  return { schema: 1, title: 'Flight Plan', subtitle: 'Perception of flying in VR', stages, sections, updatedAt: null };
}
