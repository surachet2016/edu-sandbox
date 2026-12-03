export interface SchoolDirectoryEntry {
  id: string;
  name: string;
}

/**
 * PDPA PII Masking helper: masks 13-digit Thai national IDs and Thai phone numbers.
 */
export function maskPii(input: string): { maskedText: string; maskedCount: number } {
  let count = 0;

  const idRegex = /\b\d-\d{4}-\d{5}-\d{2}-\d\b|\b\d{13}\b/g;
  let result = input.replace(idRegex, () => {
    count += 1;
    return '[ปกปิดเลขบัตร ปชช. ตาม PDPA]';
  });

  const phoneRegex = /\b0\d{1,2}[-\s]?\d{3}[-\s]?\d{3,4}\b/g;
  result = result.replace(phoneRegex, () => {
    count += 1;
    return '[ปกปิดเบอร์โทรตาม PDPA]';
  });

  return { maskedText: result, maskedCount: count };
}

/**
 * Detects whether a single-school user asks about another school outside their isolated scope.
 */
export function detectCrossSchoolMention(
  query: string,
  activeSchoolId: string,
  activeSchoolName: string,
  allSchools: SchoolDirectoryEntry[]
): SchoolDirectoryEntry | null {
  if (activeSchoolId === 'all_macro') return null;

  for (const school of allSchools) {
    if (school.id === activeSchoolId || school.name === activeSchoolName) {
      continue;
    }
    const shortName = school.name.replace(/^โรงเรียน/, '').replace(/\(.*?\)/g, '').trim();
    if (query.includes(school.name) || (shortName.length >= 4 && query.includes(shortName))) {
      return school;
    }
  }
  return null;
}
