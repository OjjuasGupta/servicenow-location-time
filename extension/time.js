const india = 'Asia/Kolkata';
const zones = Intl.supportedValuesOf('timeZone');
const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/_/g,' ').trim().toLowerCase();
const singleZoneCountries = {
  "AD": "Europe/Andorra",
  "AE": "Asia/Dubai",
  "AF": "Asia/Kabul",
  "AG": "America/Antigua",
  "AI": "America/Anguilla",
  "AL": "Europe/Tirane",
  "AM": "Asia/Yerevan",
  "AO": "Africa/Luanda",
  "AS": "Pacific/Pago_Pago",
  "AT": "Europe/Vienna",
  "AW": "America/Aruba",
  "AX": "Europe/Mariehamn",
  "AZ": "Asia/Baku",
  "BA": "Europe/Sarajevo",
  "BB": "America/Barbados",
  "BD": "Asia/Dhaka",
  "BE": "Europe/Brussels",
  "BF": "Africa/Ouagadougou",
  "BG": "Europe/Sofia",
  "BH": "Asia/Bahrain",
  "BI": "Africa/Bujumbura",
  "BJ": "Africa/Porto-Novo",
  "BL": "America/St_Barthelemy",
  "BM": "Atlantic/Bermuda",
  "BN": "Asia/Brunei",
  "BO": "America/La_Paz",
  "BQ": "America/Kralendijk",
  "BS": "America/Nassau",
  "BT": "Asia/Thimphu",
  "BW": "Africa/Gaborone",
  "BY": "Europe/Minsk",
  "BZ": "America/Belize",
  "CC": "Indian/Cocos",
  "CF": "Africa/Bangui",
  "CG": "Africa/Brazzaville",
  "CH": "Europe/Zurich",
  "CI": "Africa/Abidjan",
  "CK": "Pacific/Rarotonga",
  "CM": "Africa/Douala",
  "CO": "America/Bogota",
  "CR": "America/Costa_Rica",
  "CU": "America/Havana",
  "CV": "Atlantic/Cape_Verde",
  "CW": "America/Curacao",
  "CX": "Indian/Christmas",
  "CZ": "Europe/Prague",
  "DJ": "Africa/Djibouti",
  "DK": "Europe/Copenhagen",
  "DM": "America/Dominica",
  "DO": "America/Santo_Domingo",
  "DZ": "Africa/Algiers",
  "EE": "Europe/Tallinn",
  "EG": "Africa/Cairo",
  "EH": "Africa/El_Aaiun",
  "ER": "Africa/Asmara",
  "ET": "Africa/Addis_Ababa",
  "FI": "Europe/Helsinki",
  "FJ": "Pacific/Fiji",
  "FK": "Atlantic/Stanley",
  "FO": "Atlantic/Faroe",
  "FR": "Europe/Paris",
  "GA": "Africa/Libreville",
  "GB": "Europe/London",
  "GD": "America/Grenada",
  "GE": "Asia/Tbilisi",
  "GF": "America/Cayenne",
  "GG": "Europe/Guernsey",
  "GH": "Africa/Accra",
  "GI": "Europe/Gibraltar",
  "GM": "Africa/Banjul",
  "GN": "Africa/Conakry",
  "GP": "America/Guadeloupe",
  "GQ": "Africa/Malabo",
  "GR": "Europe/Athens",
  "GS": "Atlantic/South_Georgia",
  "GT": "America/Guatemala",
  "GU": "Pacific/Guam",
  "GW": "Africa/Bissau",
  "GY": "America/Guyana",
  "HK": "Asia/Hong_Kong",
  "HN": "America/Tegucigalpa",
  "HR": "Europe/Zagreb",
  "HT": "America/Port-au-Prince",
  "HU": "Europe/Budapest",
  "IE": "Europe/Dublin",
  "IL": "Asia/Jerusalem",
  "IM": "Europe/Isle_of_Man",
  "IN": "Asia/Kolkata",
  "IO": "Indian/Chagos",
  "IQ": "Asia/Baghdad",
  "IR": "Asia/Tehran",
  "IS": "Atlantic/Reykjavik",
  "IT": "Europe/Rome",
  "JE": "Europe/Jersey",
  "JM": "America/Jamaica",
  "JO": "Asia/Amman",
  "JP": "Asia/Tokyo",
  "KE": "Africa/Nairobi",
  "KG": "Asia/Bishkek",
  "KH": "Asia/Phnom_Penh",
  "KM": "Indian/Comoro",
  "KN": "America/St_Kitts",
  "KP": "Asia/Pyongyang",
  "KR": "Asia/Seoul",
  "KW": "Asia/Kuwait",
  "KY": "America/Cayman",
  "LA": "Asia/Vientiane",
  "LB": "Asia/Beirut",
  "LC": "America/St_Lucia",
  "LI": "Europe/Vaduz",
  "LK": "Asia/Colombo",
  "LR": "Africa/Monrovia",
  "LS": "Africa/Maseru",
  "LT": "Europe/Vilnius",
  "LU": "Europe/Luxembourg",
  "LV": "Europe/Riga",
  "LY": "Africa/Tripoli",
  "MA": "Africa/Casablanca",
  "MC": "Europe/Monaco",
  "MD": "Europe/Chisinau",
  "ME": "Europe/Podgorica",
  "MF": "America/Marigot",
  "MG": "Indian/Antananarivo",
  "MK": "Europe/Skopje",
  "ML": "Africa/Bamako",
  "MM": "Asia/Yangon",
  "MO": "Asia/Macau",
  "MP": "Pacific/Saipan",
  "MQ": "America/Martinique",
  "MR": "Africa/Nouakchott",
  "MS": "America/Montserrat",
  "MT": "Europe/Malta",
  "MU": "Indian/Mauritius",
  "MV": "Indian/Maldives",
  "MW": "Africa/Blantyre",
  "MZ": "Africa/Maputo",
  "NA": "Africa/Windhoek",
  "NC": "Pacific/Noumea",
  "NE": "Africa/Niamey",
  "NF": "Pacific/Norfolk",
  "NG": "Africa/Lagos",
  "NI": "America/Managua",
  "NL": "Europe/Amsterdam",
  "NO": "Europe/Oslo",
  "NP": "Asia/Kathmandu",
  "NR": "Pacific/Nauru",
  "NU": "Pacific/Niue",
  "OM": "Asia/Muscat",
  "PA": "America/Panama",
  "PE": "America/Lima",
  "PH": "Asia/Manila",
  "PK": "Asia/Karachi",
  "PL": "Europe/Warsaw",
  "PM": "America/Miquelon",
  "PN": "Pacific/Pitcairn",
  "PR": "America/Puerto_Rico",
  "PW": "Pacific/Palau",
  "PY": "America/Asuncion",
  "QA": "Asia/Qatar",
  "RE": "Indian/Reunion",
  "RO": "Europe/Bucharest",
  "RS": "Europe/Belgrade",
  "RW": "Africa/Kigali",
  "SA": "Asia/Riyadh",
  "SB": "Pacific/Guadalcanal",
  "SC": "Indian/Mahe",
  "SD": "Africa/Khartoum",
  "SE": "Europe/Stockholm",
  "SG": "Asia/Singapore",
  "SH": "Atlantic/St_Helena",
  "SI": "Europe/Ljubljana",
  "SJ": "Arctic/Longyearbyen",
  "SK": "Europe/Bratislava",
  "SL": "Africa/Freetown",
  "SM": "Europe/San_Marino",
  "SN": "Africa/Dakar",
  "SO": "Africa/Mogadishu",
  "SR": "America/Paramaribo",
  "SS": "Africa/Juba",
  "ST": "Africa/Sao_Tome",
  "SV": "America/El_Salvador",
  "SX": "America/Lower_Princes",
  "SY": "Asia/Damascus",
  "SZ": "Africa/Mbabane",
  "TC": "America/Grand_Turk",
  "TD": "Africa/Ndjamena",
  "TF": "Indian/Kerguelen",
  "TG": "Africa/Lome",
  "TH": "Asia/Bangkok",
  "TJ": "Asia/Dushanbe",
  "TK": "Pacific/Fakaofo",
  "TL": "Asia/Dili",
  "TM": "Asia/Ashgabat",
  "TN": "Africa/Tunis",
  "TO": "Pacific/Tongatapu",
  "TR": "Europe/Istanbul",
  "TT": "America/Port_of_Spain",
  "TV": "Pacific/Funafuti",
  "TW": "Asia/Taipei",
  "TZ": "Africa/Dar_es_Salaam",
  "UG": "Africa/Kampala",
  "UY": "America/Montevideo",
  "VA": "Europe/Vatican",
  "VC": "America/St_Vincent",
  "VE": "America/Caracas",
  "VG": "America/Tortola",
  "VI": "America/St_Thomas",
  "VN": "Asia/Ho_Chi_Minh",
  "VU": "Pacific/Efate",
  "WF": "Pacific/Wallis",
  "WS": "Pacific/Apia",
  "YE": "Asia/Aden",
  "YT": "Indian/Mayotte",
  "ZA": "Africa/Johannesburg",
  "ZM": "Africa/Lusaka",
  "ZW": "Africa/Harare"
};
const countryNames = new Intl.DisplayNames(["en"],{type:"region"});
// States with one standard civil time zone. Split-zone states need finer location data.
const usStateZones = new Map();
for (const [zone, names] of Object.entries({
  "America/New_York": "connecticut|ct|delaware|de|district of columbia|dc|georgia|ga|maine|me|maryland|md|massachusetts|ma|new hampshire|nh|new jersey|nj|new york|ny|north carolina|nc|ohio|oh|pennsylvania|pa|rhode island|ri|south carolina|sc|vermont|vt|virginia|va|west virginia|wv",
  "America/Chicago": "alabama|al|arkansas|ar|illinois|il|iowa|ia|louisiana|la|minnesota|mn|mississippi|ms|missouri|mo|oklahoma|ok|wisconsin|wi",
  "America/Denver": "colorado|co|montana|mt|new mexico|nm|utah|ut|wyoming|wy",
  "America/Los_Angeles": "california|ca|washington|wa",
  "Pacific/Honolulu": "hawaii|hi",
})) {
  for (const name of names.split("|")) usStateZones.set(name, zone);
}
function resolve(p) {
  if (p.zone) {
    for (const id of p.zone.match(/[A-Za-z_+-]+(?:\/[A-Za-z_0-9+-]+)+|\bUTC\b/g) || []) {
      try {new Intl.DateTimeFormat('en',{timeZone:id}); return id} catch {}
    }
  }
  const city = norm(p.city || p.name).split(',')[0].trim();
  const cities = {dallas:'America/Chicago',houston:'America/Chicago',austin:'America/Chicago',seattle:'America/Los_Angeles','san francisco':'America/Los_Angeles',bengaluru:india,mumbai:india};
  const state = norm(p.state || (!p.city ? p.name : ''));
  const country = norm(p.country);
  const code = Object.keys(singleZoneCountries).find(c => norm(c)===country || norm(countryNames.of(c))===country);
  if (code) return singleZoneCountries[code];
  const us = ['us','usa','united states','united states of america'].includes(country);
  // Two-letter codes require US context (for example, CA can also mean Canada).
  if (us || (!country && state.length > 2)) {
    const zone = usStateZones.get(state);
    if (zone) return zone;
  }
  const match = zones.filter(z => z.includes('/') && norm(z.split('/').pop()) === city);
  if (match.length === 1) return match[0];
  if (cities[city]) return cities[city];
  return '';
}
function parts(date,zone) {
  const f = new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  return Object.fromEntries(f.formatToParts(date).map(p=>[p.type,p.value]));
}
function schedule(now,zone) {
  const local = parts(now,zone);
  const target = Date.UTC(+local.year,+local.month-1,+local.day,9);
  let instant = target;
  for (let i=0;i<4;i++) {
    const p = parts(instant,zone);
    const delta = target-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);
    if (!delta) break;
    instant += delta;
  }
  const abbreviation = new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'short'}).formatToParts(instant).find(p=>p.type==='timeZoneName').value;
  const indian = parts(instant,india);
  const h = Number(indian.hour);
  return {instant,text:'9 am '+(zone===india?'ist':abbreviation.toLowerCase())+'/  '+(h%12||12)+(indian.minute==='00'?'':':'+indian.minute)+(h<12?'am':'pm')+' ist'};
}
