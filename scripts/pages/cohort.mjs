// Keep links available in the initial HTML, including when the tracker script cannot load.
export function causeAnchor(category) {
  return 'cause-' + encodeURIComponent(category).replaceAll('_', '%5F').replaceAll('%', '_');
}

export function profileDescription(profile) {
  return 'Preliminary assessment. ' + profile.summary.trim().replace(/\s+/g, ' ');
}

export function cohortIndex(profiles, esc) {
  const groups = new Map();
  for (const profile of profiles) {
    if (!groups.has(profile.category)) groups.set(profile.category, []);
    groups.get(profile.category).push(profile);
  }
  const causes = [...groups.keys()].sort((a,b) => a.localeCompare(b, 'en'));
  const links = causes.map(cause =>
    `<li><a href="#${causeAnchor(cause)}">${esc(cause)} (${groups.get(cause).length})</a></li>`
  ).join('');
  const sections = causes.map(cause => {
    const rows = groups.get(cause)
      .sort((a,b) => a.name.localeCompare(b.name, 'en'))
      .map(c => {
        const note = c.externalEvaluator ? esc(c.externalEvaluator) : 'illustrative inclusion';
        return `<li><a href="/charities/${esc(c.id)}/">${esc(c.name)}</a> · ${note}</li>`;
      }).join('');
    return `<section><h3 id="${causeAnchor(cause)}" tabindex="-1">${esc(cause)}</h3><ul>${rows}</ul><a href="#cohort">Back to all causes ↑</a></section>`;
  }).join('');
  return `<h2 id="cohort" tabindex="-1">Browse the cohort</h2>
    <p>Choose a cause to see the preliminary profiles in alphabetical order. Each profile includes sources and evidence gaps.</p>
    <nav aria-label="Browse profiles by cause"><ul>${links}</ul></nav>${sections}`;
}
