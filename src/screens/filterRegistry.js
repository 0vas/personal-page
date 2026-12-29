const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function filterRegistry(groups, query, lang) {
  if (!query.trim()) return groups;
  const terms = normalize(query.trim()).split(/\s+/);
  return groups.map(group => ({
    ...group,
    certs: group.certs.filter(cert => {
      const text = normalize([group.name[lang], cert.name, cert.issuer, cert.year, cert.level].join(" "));
      return terms.every(term => text.includes(term));
    }),
  })).filter(group => group.certs.length);
}
