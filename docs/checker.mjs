export const states = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CT: "Chhattisgarh",
  CG: "Chhattisgarh",
  DD: "Daman and Diu",
  DN: "Dadra and Nagar Haveli",
  DH: "Dadra and Nagar Haveli and Daman and Diu",
  DL: "Delhi",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  JH: "Jharkhand",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MP: "Madhya Pradesh",
  MH: "Maharashtra",
  PN: "Maharashtra",
  MN: "Manipur",
  ML: "Meghalaya",
  MZ: "Mizoram",
  NL: "Nagaland",
  OR: "Odisha",
  OD: "Odisha",
  PY: "Puducherry",
  PB: "Punjab",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TG: "Telangana",
  TS: "Telangana",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UR: "Uttarakhand",
  UT: "Uttarakhand",
  UA: "Uttarakhand",
  WB: "West Bengal",
};
export const types = {
  PLC: "Public limited company",
  PTC: "Private limited company",
  OPC: "One-person company",
  GOI: "Central government company",
  SGC: "State government company",
  FTC: "Foreign company subsidiary",
  FLC: "Foreign public limited company",
  NPL: "Not-for-profit company",
  GAP: "General association (public)",
  GAT: "General association (private)",
  ULL: "Public company (unlimited liability)",
  ULT: "Private company (unlimited liability)",
};
export function check(input, yearNow = new Date().getFullYear()) {
  const id = input.trim().replace(/[a-z]/g, (c) => c.toUpperCase());
  const errors = [];
  const result = { id, errors };
  if (!id) errors.push("Enter a CIN or LLPIN.");
  else if (/\s/.test(id))
    errors.push(
      "Remove internal spaces or put each identifier on a separate line.",
    );
  else if (
    id.length < 16 &&
    (id.includes("-") || id.length === 8 || /^[A-Z]{3}\d/.test(id))
  ) {
    if (id.length !== 8)
      errors.push(
        "An LLPIN needs 8 characters including the hyphen. Found " +
          id.length +
          ".",
      );
    const parts = id.split("-");
    if (parts.length !== 2 || parts[0].length !== 3)
      errors.push(
        "Use one hyphen after the first three letters, as in AAA-1234.",
      );
    if (!/^[A-Z]{3}$/.test(parts.length > 1 ? parts[0] : id.slice(0, 3)))
      errors.push("The LLPIN prefix must contain three letters A–Z.");
    if (
      !/^\d{4}$/.test(parts.length > 1 ? parts.slice(1).join("-") : id.slice(3))
    )
      errors.push("The LLPIN suffix must contain four digits.");
    if (!errors.length)
      Object.assign(result, {
        entity: "LLP",
        type: "Limited liability partnership",
      });
  } else if (id.length !== 21) {
    errors.push(
      "Found " +
        id.length +
        " characters. " +
        (id.length < 13
          ? "Use a 21-character CIN or an LLPIN like AAA-1234."
          : "A CIN needs exactly 21 characters."),
    );
  } else {
    const state = id.slice(6, 8),
      year = id.slice(8, 12),
      type = id.slice(12, 15);
    if (!/^[LU]/.test(id))
      errors.push("Position 1 must be L (listed) or U (unlisted).");
    if (!/^\d{5}$/.test(id.slice(1, 6)))
      errors.push("Industry code (2–6) must be five digits.");
    if (!Object.hasOwn(states, state))
      errors.push("Unknown state code “" + state + "” at positions 7–8.");
    if (!/^\d{4}$/.test(year) || +year < 1850 || +year > yearNow)
      errors.push(
        "Incorporation year (9–12) must be four digits from 1850 to " +
          yearNow +
          ".",
      );
    if (!Object.hasOwn(types, type))
      errors.push("Unknown company type “" + type + "” at positions 13–15.");
    if (!/^\d{6}$/.test(id.slice(15)))
      errors.push("Registration number (16–21) must be six digits.");
    if (!errors.length)
      Object.assign(result, {
        entity: "Company",
        listing: id[0] === "L" ? "Listed" : "Unlisted",
        state: states[state],
        year,
        type: types[type],
        industry: id.slice(1, 6),
        registration: id.slice(15),
      });
  }
  return result;
}
export function batch(text) {
  const rows = [];
  text.split(/\r\n?|\n/).forEach((line, i) => {
    if (line.trim()) rows.push({ line: i + 1, ...check(line) });
  });
  return rows;
}
export function csv(rows) {
  function quote(value = "") {
    const s = String(value);
    return '"' + (/^[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
  }
  return [
    "Line,Identifier,Format,Entity,Listing,State,Year,Type,Industry,Registration,Errors",
    ...rows.map((r) =>
      [
        r.line,
        r.id,
        r.errors.length ? "Invalid" : "Valid",
        r.entity,
        r.listing,
        r.state,
        r.year,
        r.type,
        r.industry,
        r.registration,
        r.errors.join(" "),
      ]
        .map(quote)
        .join(","),
    ),
  ].join("\r\n");
}
