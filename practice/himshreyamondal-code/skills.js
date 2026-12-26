export function uniqueSkills(skills) {
  const normalized = skills.map((skill) => skill.trim()).filter(Boolean);
  return [...new Set(normalized)];
}
