/* GreenBridge PH: content data (targets, budget, schedule, references) */

window.GB = {};

/* SDG 17 targets: United Nations (n.d.-a), https://sdgs.un.org/goals/goal17 */
GB.targets = [
  { id: '17.1', area: 'Finance', text: 'Strengthen domestic resource mobilization, including through international support to developing countries, to improve domestic capacity for tax and other revenue collection.' },
  { id: '17.2', area: 'Finance', text: 'Developed countries to implement fully their official development assistance commitments, including the commitment by many developed countries to achieve the target of 0.7 per cent of gross national income for official development assistance (ODA/GNI) to developing countries and 0.15 to 0.20 per cent of ODA/GNI to least developed countries; ODA providers are encouraged to consider setting a target to provide at least 0.20 per cent of ODA/GNI to least developed countries.' },
  { id: '17.3', area: 'Finance', text: 'Mobilize additional financial resources for developing countries from multiple sources.' },
  { id: '17.4', area: 'Finance', text: 'Assist developing countries in attaining long-term debt sustainability through coordinated policies aimed at fostering debt financing, debt relief and debt restructuring, as appropriate, and address the external debt of highly indebted poor countries to reduce debt distress.' },
  { id: '17.5', area: 'Finance', text: 'Adopt and implement investment promotion regimes for least developed countries.' },
  { id: '17.6', area: 'Technology', text: 'Enhance North-South, South-South and triangular regional and international cooperation on and access to science, technology and innovation and enhance knowledge sharing on mutually agreed terms, including through improved coordination among existing mechanisms, in particular at the United Nations level, and through a global technology facilitation mechanism.' },
  { id: '17.7', area: 'Technology', ours: true, text: 'Promote the development, transfer, dissemination and diffusion of environmentally sound technologies to developing countries on favourable terms, including on concessional and preferential terms, as mutually agreed.' },
  { id: '17.8', area: 'Technology', text: 'Fully operationalize the technology bank and science, technology and innovation capacity-building mechanism for least developed countries by 2017 and enhance the use of enabling technology, in particular information and communications technology.' },
  { id: '17.9', area: 'Capacity building', text: 'Enhance international support for implementing effective and targeted capacity-building in developing countries to support national plans to implement all the Sustainable Development Goals, including through North-South, South-South and triangular cooperation.' },
  { id: '17.10', area: 'Trade', text: 'Promote a universal, rules-based, open, non-discriminatory and equitable multilateral trading system under the World Trade Organization, including through the conclusion of negotiations under its Doha Development Agenda.' },
  { id: '17.11', area: 'Trade', text: "Significantly increase the exports of developing countries, in particular with a view to doubling the least developed countries' share of global exports by 2020." },
  { id: '17.12', area: 'Trade', text: 'Realize timely implementation of duty-free and quota-free market access on a lasting basis for all least developed countries, consistent with World Trade Organization decisions, including by ensuring that preferential rules of origin applicable to imports from least developed countries are transparent and simple, and contribute to facilitating market access.' },
  { id: '17.13', area: 'Systemic issues', text: 'Enhance global macroeconomic stability, including through policy coordination and policy coherence.' },
  { id: '17.14', area: 'Systemic issues', text: 'Enhance policy coherence for sustainable development.' },
  { id: '17.15', area: 'Systemic issues', text: "Respect each country's policy space and leadership to establish and implement policies for poverty eradication and sustainable development." },
  { id: '17.16', area: 'Systemic issues', text: 'Enhance the Global Partnership for Sustainable Development, complemented by multi-stakeholder partnerships that mobilize and share knowledge, expertise, technology and financial resources, to support the achievement of the Sustainable Development Goals in all countries, in particular developing countries.' },
  { id: '17.17', area: 'Systemic issues', text: 'Encourage and promote effective public, public-private and civil society partnerships, building on the experience and resourcing strategies of partnerships.' },
  { id: '17.18', area: 'Systemic issues', text: 'By 2020, enhance capacity-building support to developing countries, including for least developed countries and small island developing States, to increase significantly the availability of high-quality, timely and reliable data disaggregated by income, gender, age, race, ethnicity, migratory status, disability, geographic location and other characteristics relevant in national contexts.' },
  { id: '17.19', area: 'Systemic issues', text: 'By 2030, build on existing initiatives to develop measurements of progress on sustainable development that complement gross domestic product, and support statistical capacity-building in developing countries.' }
];

/* Budget (PHP). Estimates for a 12-month pilot. */
GB.budget = [
  { cat: 'Technology', color: '#3EE4A0', items: [
    { name: 'GreenBridge Hub hosting, domain and services', calc: '₱3,000 × 12 months', amt: 36000 },
    { name: 'Testing devices (Android phones)', calc: '2 × ₱12,000', amt: 24000 },
    { name: 'IoT sensor nodes (ESP32 + PZEM-004T + enclosure)', calc: '36 nodes × ₱1,200', amt: 43200 },
    { name: 'Wi-Fi gateways with 1-year mobile data', calc: '3 schools × ₱8,000', amt: 24000 }
  ]},
  { cat: 'Infrastructure', color: '#5BB6FF', items: [
    { name: 'Rooftop solar PV, 5 kWp grid-tied, installed', calc: '3 schools × 5 kWp × ₱45,000', amt: 675000 },
    { name: 'Electrical safety upgrades and roof assessment', calc: '3 schools × ₱15,000', amt: 45000 }
  ]},
  { cat: 'Capacity building', color: '#F6C453', items: [
    { name: 'Bootcamp trainers’ honoraria', calc: '4 cohorts × ₱15,000', amt: 60000 },
    { name: 'Training kits and materials', calc: '4 cohorts × ₱9,000', amt: 36000 },
    { name: 'Meals for participants', calc: '150 trainees × ₱360', amt: 54000 },
    { name: 'Assessments and certificates', calc: '150 × ₱100', amt: 15000 }
  ]},
  { cat: 'Campaign', color: '#FF8A65', items: [
    { name: 'Digital campaign (video, social media ads)', calc: 'Lump sum', amt: 40000 },
    { name: 'School roadshows and GreenTech Expo', calc: '3 roadshows + 1 expo', amt: 60000 }
  ]},
  { cat: 'M&E and admin', color: '#B39DFF', items: [
    { name: 'Surveys, data analysis and quarterly reports', calc: '4 reports × ₱5,000', amt: 20000 },
    { name: 'Transportation, communication and supplies', calc: '₱2,500 × 12 months', amt: 30000 }
  ]}
];
GB.contingencyRate = 0.10;

/* Gantt: months are 1–12 (January–December 2027) */
GB.months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
GB.gantt = [
  { group: 'Planning', task: 'Partnership building and agreements', bars: [[1, 2]], color: '#B39DFF' },
  { group: 'Planning', task: 'Baseline energy audit of 3 schools', bars: [[2, 3]], color: '#B39DFF' },
  { group: 'Technology', task: 'GreenBridge Hub design and development', bars: [[1, 4]], milestone: 4, mlabel: 'Hub launch', color: '#3EE4A0' },
  { group: 'Technology', task: 'IoT sensor installation', bars: [[4, 5]], color: '#3EE4A0' },
  { group: 'Infrastructure', task: 'Solar PV installation and net metering', bars: [[5, 8]], milestone: 8, mlabel: 'All systems live', color: '#5BB6FF' },
  { group: 'Capacity', task: 'GreenTech Skills Bootcamp (4 cohorts)', bars: [[3, 3], [5, 5], [7, 7], [9, 9]], color: '#F6C453' },
  { group: 'Campaign', task: 'Awareness campaign and roadshows', bars: [[2, 12]], milestone: 10, mlabel: 'GreenTech Expo', color: '#FF8A65' },
  { group: 'M&E', task: 'Quarterly open-data reports', bars: [[3, 3], [6, 6], [9, 9], [12, 12]], color: '#19C3B1' },
  { group: 'M&E', task: 'Midterm evaluation', bars: [[6, 6]], milestone: 6, mlabel: 'Midterm review', color: '#19C3B1' },
  { group: 'M&E', task: 'Final evaluation and handover', bars: [[11, 12]], milestone: 12, mlabel: 'Final report', color: '#19C3B1' }
];

/* References (APA 7) */
GB.refs = [
  { t: 'Asia News Network. (2026, October 20). <i>Solar rush: Why Filipino households are turning to the sun</i>.', u: 'https://asianews.network/?p=308997', type: 'News' },
  { t: 'Climate Technology Centre and Network. (n.d.). <i>About CTCN</i>.', u: 'https://www.ctc-n.org/about-ctcn', type: 'UN website' },
  { t: 'Department of Energy. (n.d.). <i>2015–2017 National Grid Emission Factor (NGEF)</i>.', u: 'https://legacy.doe.gov.ph/node/11258', type: 'Government data' },
  { t: 'Eco-Business. (2026). <i>The Philippines’ ‘solar surge’ leaves many Filipinos behind</i>.', u: 'https://www.eco-business.com/news/the-philippines-solar-surge-leaves-many-filipinos-behind/', type: 'News' },
  { t: 'Ember. (2026, May 28). <i>How the Philippines’ rooftop solar surge can flip the energy emergency script</i>.', u: 'https://ember-energy.org/latest-insights/how-the-philippines-rooftop-solar-surge-can-flip-the-energy-emergency-script/', type: 'Think-tank report' },
  { t: 'International Telecommunication Union &amp; United Nations Institute for Training and Research. (2024). <i>The Global E-waste Monitor 2024</i>.', u: 'https://www.itu.int/en/ITU-D/Environment/Pages/Publications/The-Global-E-waste-Monitor-2024.aspx', type: 'Report' },
  { t: 'Makerlab Electronics. (n.d.). <i>PZEM-004T AC multi-function electric energy metering power monitor watt meter</i>.', u: 'https://makerlab-electronics.com/products/pzem-004t-ac-multi-function-electric-energy-metering-power-monitor-watt-meter-1', type: 'Supplier listing' },
  { t: 'Manila Bulletin. (2026, November 13). <i>Meralco hikes November power rates by ₱0.49/kWh</i>.', u: 'https://mb.com.ph/2026/11/13/meralco-hikes-november-power-rates-by-049kwh', type: 'News' },
  { t: 'Republic Act No. 11285. (2019). <i>Energy Efficiency and Conservation Act</i>. Senate of the Philippines.', u: 'https://legacy.senate.gov.ph/republic_acts/ra%2011285.pdf', type: 'Law' },
  { t: 'United Nations. (n.d.-a). <i>Goal 17: Strengthen the means of implementation and revitalize the Global Partnership for Sustainable Development</i>. Department of Economic and Social Affairs, Sustainable Development.', u: 'https://sdgs.un.org/goals/goal17#targets_and_indicators', type: 'UN website' },
  { t: 'United Nations. (n.d.-b). <i>Sustainable Development</i>. Department of Economic and Social Affairs.', u: 'https://sdgs.un.org/', type: 'UN website' },
  { t: 'United Nations Conference on Trade and Development. (2023a). <i>Technology and Innovation Report 2023: Opening green windows – Technological opportunities for a low-carbon world</i>.', u: 'https://unctad.org/publication/technology-and-innovation-report-2023', type: 'Report' },
  { t: 'United Nations Conference on Trade and Development. (2023b). <i>Moving fast with frontier technologies</i> (Policy Brief No. 109).', u: 'https://unctad.org/publication/moving-fast-frontier-technologies', type: 'Policy brief' },
  { t: 'United Nations Environment Programme. (2025). <i>Indicator 17.7.1: Funding for environmentally sound technology</i>.', u: 'https://www.unep.org/indicator-1771', type: 'UN website' },
  { t: 'United Nations Statistics Division. (2025). <i>SDG indicator metadata: Indicator 17.7.1</i>.', u: 'https://unstats.un.org/sdgs/metadata/files/Metadata-17-07-01.pdf', type: 'Technical document' }
];
