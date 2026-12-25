
export function normalizeSkillMap(skills) {
  const map = new Map();

  if (!Array.isArray(skills)) return map;

  for (const raw of skills) {
    if (typeof raw !== 'string') continue;

    const trimmed = raw.trim();
    if (!trimmed) continue;

    const key = trimmed.toLowerCase();

    if (!map.has(key)) {
      map.set(key, trimmed);
    }
  }

  return map;
}

export function calculateSkillMatch(currentStudent, candidateStudent) {
  if (!currentStudent || !candidateStudent) {
    return {
      score: 0,
      theyCanTeachYou: [],
      theyWantFromYou: [],
      explanation: 'Insufficient profile information to compute a match.',
    };
  }

  const myTeach = normalizeSkillMap(currentStudent.skillsToTeach);
  const myLearn = normalizeSkillMap(currentStudent.skillsToLearn);
  const theirTeach = normalizeSkillMap(candidateStudent.skillsToTeach);
  const theirLearn = normalizeSkillMap(candidateStudent.skillsToLearn);

  const theyCanTeachYou = [];

  for (const [key] of myLearn.entries()) {
    if (theirTeach.has(key)) {
      theyCanTeachYou.push(theirTeach.get(key));
    }
  }

  const theyWantFromYou = [];

  for (const [key, label] of theirLearn.entries()) {
    if (myTeach.has(key)) {
      theyWantFromYou.push(label);
    }
  }

  const matchedRequirements = theyCanTeachYou.length + theyWantFromYou.length;
  const totalLearningRequirements = myLearn.size + theirLearn.size;

  if (totalLearningRequirements === 0 || matchedRequirements === 0) {
    return {
      score: 0,
      theyCanTeachYou: [],
      theyWantFromYou: [],
      explanation: 'No overlapping teaching and learning skill requirements yet.',
    };
  }

  const score = Math.round(
    (matchedRequirements / totalLearningRequirements) * 100
  );

  const parts = [];

  if (theyCanTeachYou.length > 0) {
    parts.push(`can teach you ${theyCanTeachYou.join(', ')}`);
  }

  if (theyWantFromYou.length > 0) {
    parts.push(`wants to learn ${theyWantFromYou.join(', ')} from you`);
  }

  const explanation = `${candidateStudent.name} ${parts.join(' and ')}.`;

  return {
    score,
    theyCanTeachYou,
    theyWantFromYou,
    explanation,
  };
}

export function getSmartMatches(currentStudent, allStudents = []) {
  if (!currentStudent || !Array.isArray(allStudents)) return [];

  return allStudents
    .filter((student) => student._id !== currentStudent._id)
    .map((student) => {
      const match = calculateSkillMatch(currentStudent, student);

      return {
        student,
        ...match,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}
