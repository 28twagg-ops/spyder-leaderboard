/** "Is it safe?" quick reference. Every answer is a verbatim excerpt from a US public-health source
 * (public domain), shown with its organization, link and date. Everwell adds no verdicts of its own;
 * nothing here is clinically reviewed guidance, and it must never feed rankings or automation. */
export type SafetyCategory = 'food' | 'drinks' | 'substances' | 'medicines' | 'activity'
export interface SafetySource { org: string; title: string; url: string; date: string }
export interface SafetyList { intro: string; items: readonly string[] }
export interface SafetyEntry {
  id: string
  question: string
  category: SafetyCategory
  aliases: readonly string[]
  quotes: readonly string[]
  lists?: readonly SafetyList[]
  note?: string
  help?: { label: string; href: string }
  related?: { to: string; label: string }
  source: SafetySource
}

export const safetyCategories: readonly (readonly [SafetyCategory, string])[] = [
  ['food', 'Food'], ['drinks', 'Drinks'], ['substances', 'Smoking & drugs'], ['medicines', 'Medicines'], ['activity', 'Activity & travel'],
]

export const SAFETY_INTRO = 'Answers are quoted word for word from US public-health agencies, with the date of each source. Everwell adds no verdicts of its own, and a clinician has not reviewed this page. Advice from your own care team comes first.'

const FOOD: SafetySource = { org: 'FoodSafety.gov (US HHS)', title: 'People at Risk: Pregnant Women', url: 'https://www.foodsafety.gov/people-at-risk/pregnant-women', date: 'Last reviewed October 5, 2026' }
const SUBSTANCES: SafetySource = { org: 'CDC', title: 'Substance Use During Pregnancy', url: 'https://www.cdc.gov/maternal-infant-health/pregnancy-substance-abuse/index.html', date: 'Accessed November 29, 2026' }
const MEDICINE: SafetySource = { org: 'CDC', title: 'Medicine and Pregnancy: An Overview', url: 'https://www.cdc.gov/medicine-and-pregnancy/about/index.html', date: 'Updated September 17, 2026' }
const CAFFEINE: SafetySource = { org: 'US FDA', title: 'Spilling the Beans: How Much Caffeine is Too Much?', url: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much', date: 'Accessed November 29, 2026' }
const ACTIVITY: SafetySource = { org: 'CDC', title: 'Pregnant & Postpartum Activity: An Overview', url: 'https://www.cdc.gov/physical-activity-basics/guidelines/healthy-pregnant-or-postpartum-women.html', date: 'December 4, 2025' }
const TRAVEL: SafetySource = { org: 'CDC Yellow Book', title: 'Pregnant Travelers', url: 'https://www.cdc.gov/yellow-book/hcp/family-travel/pregnant-travelers.html', date: 'Accessed November 29, 2026' }

const MOTHER_TO_BABY = { label: 'MotherToBaby medicine questions: 1-866-626-6847', href: 'tel:18666266847' }

export const safetyEntries: readonly SafetyEntry[] = [
  { id: 'sushi', question: 'Sushi, sashimi and raw shellfish', category: 'food', source: FOOD, related: { to: '/research/EV-ART-015', label: 'Food safety reading' },
    aliases: ['sushi', 'sashimi', 'raw fish', 'poke', 'oysters', 'oyster', 'raw oysters', 'clams', 'scallops', 'ceviche', 'raw seafood', 'shellfish'],
    quotes: ['Cook seafood thoroughly: All seafood dishes should be cooked to 145°F (63°C). Raw seafood may contain parasites or germs, including Listeria, that can make pregnant women sick and could potentially harm their babies.'],
    lists: [{ intro: 'This means that you should avoid:', items: ['Raw sushi', 'Sashimi', 'Raw Oysters', 'Raw Clams', 'Raw Scallops', 'Ceviche'] }] },
  { id: 'smoked-seafood', question: 'Smoked salmon and lox', category: 'food', source: FOOD,
    aliases: ['smoked salmon', 'lox', 'nova', 'smoked fish', 'smoked seafood', 'kippered', 'smoked trout'],
    quotes: ['Refrigerated smoked seafood presents a real threat of Listeria. Don’t eat refrigerated smoked seafood unless it’s in a cooked dish, such as a casserole, that reaches an internal temperature of 165°F (74°C) to kill harmful germs.', 'It is OK to eat smoked seafood during pregnancy if it is canned, shelf stable, or an ingredient in a casserole or other cooked dish.'] },
  { id: 'fish', question: 'Fish and mercury', category: 'food', source: FOOD, related: { to: '/research/EV-ART-007', label: 'Fish oil and seafood reading' },
    aliases: ['fish', 'tuna', 'canned tuna', 'salmon', 'mercury', 'swordfish', 'shark', 'king mackerel', 'tilefish', 'seafood'],
    quotes: ['Fish is one source of high-quality protein, minerals, and vitamins that are beneficial to overall health. However, it is important to choose fish that are safe to eat and offer health benefits.'],
    note: 'FoodSafety.gov points to the FDA and EPA chart “Advice about Eating Fish” (fda.gov) for which fish to choose.' },
  { id: 'cheese', question: 'Soft cheese, queso fresco and feta', category: 'food', source: FOOD,
    aliases: ['cheese', 'cheeses', 'soft cheese', 'queso fresco', 'queso blanco', 'requeson', 'feta', 'mozzarella', 'brie', 'camembert', 'goat cheese', 'blue cheese', 'cream cheese', 'cottage cheese', 'unpasteurized cheese', 'raw milk cheese'],
    quotes: ['Avoid Queso Fresco-Type Cheeses and Any Cheeses Made with Raw Milk'],
    lists: [
      { intro: 'Avoid:', items: ['Any type of cheese made with unpasteurized (raw) milk', 'Any unheated queso fresco-type cheeses, when made with pasteurized or unpasteurized (raw) milk, or similar fresh, soft cheeses such as queso blanco and requesón'] },
      { intro: 'Choose these instead:', items: ['Hard cheeses, when made with pasteurized milk, such as Asiago, Cheddar, Parmesan, or Swiss/Gruyere/Emmental', 'Cottage cheese, cream cheese, string cheese, feta, and mozzarella, when made with pasteurized milk', 'Heated queso fresco-type cheeses or heated unpasteurized (raw) milk cheeses, when heated to 165°F or until steaming hot'] },
    ] },
  { id: 'raw-milk', question: 'Raw (unpasteurized) milk', category: 'food', source: FOOD,
    aliases: ['raw milk', 'unpasteurized milk', 'farm milk', 'unpasteurized dairy', 'dairy'],
    quotes: ['Raw milk is milk from any animal that has not been pasteurized to kill harmful bacteria. Raw milk may contain germs such as Campylobacter, E. coli, Listeria, Salmonella, or even the bacteria that causes tuberculosis. To avoid getting these foodborne illnesses, only consume pasteurized milk and milk products, including yogurt and ice cream.'] },
  { id: 'deli-meat', question: 'Deli meat, hot dogs and cold cuts', category: 'food', source: FOOD, related: { to: '/research/EV-ART-015', label: 'Food safety reading' },
    aliases: ['deli meat', 'deli meats', 'lunch meat', 'luncheon meat', 'cold cuts', 'hot dog', 'hot dogs', 'sandwich meat', 'salami', 'pepperoni', 'charcuterie', 'turkey sandwich', 'sausage', 'listeria'],
    quotes: ['Reheat these meats to steaming hot or 165°F (74°C) before eating, even though the label says precooked. These meat items may contain Listeria and are unsafe to eat if they have not been thoroughly reheated.'],
    lists: [{ intro: 'This includes:', items: ['Hot dogs', 'Luncheon (deli) meats', 'Cold cuts', 'Fermented or dry sausage', 'Any other deli-style meat and poultry'] }] },
  { id: 'deli-salads', question: 'Premade chicken, tuna or ham salad', category: 'food', source: FOOD,
    aliases: ['chicken salad', 'tuna salad', 'ham salad', 'seafood salad', 'deli salad', 'egg salad'],
    quotes: ['Don’t buy or eat premade ham salad, chicken salad, or seafood salad which may contain Listeria. These items are commonly found in delis.'] },
  { id: 'pate', question: 'Pâté and meat spreads', category: 'food', source: FOOD,
    aliases: ['pate', 'paté', 'pâté', 'meat spread', 'liver pate', 'terrine'],
    quotes: ['Do not eat refrigerated pâtés or meat spreads from a deli or meat counter, or from the refrigerated section of a store. They can contain Listeria. Meat spreads and pâté that do not need refrigeration before opening, such as products in cans, jars, or sealed pouches, are a safer choice. Refrigerate these foods after opening.'] },
  { id: 'eggs', question: 'Runny eggs and raw-egg foods', category: 'food', source: FOOD,
    aliases: ['egg', 'eggs', 'runny eggs', 'runny egg', 'raw egg', 'raw eggs', 'soft boiled egg', 'over easy', 'eggnog', 'tiramisu', 'caesar dressing', 'hollandaise', 'eggs benedict', 'homemade mayonnaise', 'mayo'],
    quotes: ['Undercooked eggs may contain Salmonella. Cook eggs until the yolks and whites are firm to kill germs.', 'Make sure that foods that contain raw or lightly cooked eggs are made only with pasteurized eggs.'],
    lists: [{ intro: 'Do not eat foods that may contain raw eggs, such as:', items: ['Homemade eggnog', 'Raw batter', 'Homemade Caesar salad dressing', 'Tiramisu', 'Eggs Benedict', 'Homemade ice cream', 'Freshly made or homemade hollandaise sauce'] }] },
  { id: 'sprouts', question: 'Raw sprouts', category: 'food', source: FOOD,
    aliases: ['sprouts', 'raw sprouts', 'alfalfa sprouts', 'bean sprouts', 'mung bean sprouts'],
    quotes: ['Raw or undercooked sprouts, such as alfalfa, clover, mung bean, and radish may contain E. coli or Salmonella. Cook sprouts thoroughly.'] },
  { id: 'meat', question: 'Rare or undercooked meat', category: 'food', source: FOOD,
    aliases: ['rare steak', 'medium rare', 'steak', 'undercooked meat', 'rare meat', 'pink chicken', 'burger', 'burgers', 'toxoplasmosis', 'toxoplasma'],
    quotes: ['All meat and poultry should be thoroughly cooked before eating. A food thermometer should be used to ensure that the meat has reached the USDA-recommended safe minimum internal temperature.'],
    lists: [{ intro: 'CDC recommends the following preventive measures to reduce the risk of contracting toxoplasmosis from eating meat:', items: ['Cook meat to the USDA-recommended minimum safe internal temperature.', 'Freeze meat for several days at sub-zero (0°F (-18°C)) temperatures before cooking to greatly reduce chance of infection.', 'Wash cutting boards, dishes, counters and utensils with hot, soapy water after contact with raw meat, poultry, seafood, or unwashed fruits or vegetables.', 'Wash hands with soap and water.'] }] },
  { id: 'raw-dough', question: 'Raw cookie dough and batter', category: 'food', source: FOOD,
    aliases: ['cookie dough', 'raw dough', 'cake batter', 'brownie batter', 'raw flour', 'batter', 'dough'],
    quotes: ['Unbaked (raw) dough or batter can make you sick. Flour hasn’t been treated to kill germs like E. coli. Raw eggs can contain Salmonella. Make sure batter is thoroughly baked or cooked before eating.'] },
  { id: 'juice', question: 'Fresh-squeezed juice and cider', category: 'drinks', source: FOOD,
    aliases: ['juice', 'fresh juice', 'fresh squeezed juice', 'cold pressed juice', 'cider', 'apple cider', 'unpasteurized juice'],
    quotes: ['Unpasteurized juice, even fresh-squeezed juice, and cider can cause foodborne illness. These beverages have been linked to outbreaks caused by E. coli and other harmful germs. To prevent infection, either choose a pasteurized version or bring unpasteurized juice or cider to a rolling boil and boil for at least 1 minute before drinking.'] },
  { id: 'caffeine', question: 'Coffee, tea and caffeine', category: 'drinks', source: CAFFEINE,
    aliases: ['coffee', 'caffeine', 'tea', 'espresso', 'latte', 'cappuccino', 'cold brew', 'energy drink', 'energy drinks', 'soda', 'cola', 'soft drink', 'decaf', 'matcha', 'chocolate'],
    quotes: ['If you are concerned about a condition or medication, or if you’re pregnant, trying to become pregnant, or breastfeeding, we recommend talking to your health care provider about whether you need to limit caffeine consumption.', 'Decaffeinated coffees and teas have less caffeine than their regular counterparts, but still contain some caffeine.'],
    lists: [{ intro: 'Typical caffeine content in 12-fluid-ounce drinks:', items: ['Caffeinated soft drink: 23 to 83 milligrams', 'Green tea: 37 milligrams', 'Black tea: 71 milligrams', 'Coffee, regular brewed non-specialty: 113 to 247 milligrams', 'Energy drink: 41 to 246 milligrams'] }] },
  { id: 'alcohol', question: 'Alcohol: wine, beer and spirits', category: 'drinks', source: SUBSTANCES,
    aliases: ['alcohol', 'wine', 'glass of wine', 'red wine', 'beer', 'drinking', 'drink alcohol', 'cocktail', 'liquor', 'spirits', 'champagne', 'booze'],
    quotes: ['There is no known safe amount of alcohol use during pregnancy or while trying to get pregnant. There is also no safe time during pregnancy to drink. All types of alcohol are equally harmful, including all wines and beer. If a woman is drinking alcohol during pregnancy, it is never too late to stop.'] },
  { id: 'smoking', question: 'Smoking and vaping', category: 'substances', source: SUBSTANCES, help: { label: 'Free quit support: 1-800-QUIT-NOW', href: 'tel:18007848669' },
    aliases: ['smoking', 'smoke', 'cigarette', 'cigarettes', 'vaping', 'vape', 'e cigarette', 'e cigarettes', 'nicotine', 'tobacco', 'juul'],
    quotes: ['Smoking during pregnancy increases the risk of health problems for developing babies. These include preterm birth, low birth weight, and birth defects of the mouth and lip. Smoking during and after pregnancy also increases the risk of sudden infant death syndrome (SIDS).', 'Additionally, e-cigarettes and other tobacco products containing nicotine are not safe during pregnancy.'] },
  { id: 'cannabis', question: 'Marijuana and cannabis', category: 'substances', source: SUBSTANCES,
    aliases: ['marijuana', 'cannabis', 'weed', 'thc', 'edibles', 'pot', 'joint'],
    quotes: ['Consistent with guidance from the American College of Obstetricians and Gynecologists, CDC discourages using marijuana during pregnancy. If you’re using marijuana and are pregnant or are planning to become pregnant, talk to your health care provider.'] },
  { id: 'opioids', question: 'Opioids and prescription pain medicine', category: 'substances', source: SUBSTANCES, help: { label: 'SAMHSA National Helpline: 1-800-662-HELP', href: 'tel:18006624357' },
    aliases: ['opioid', 'opioids', 'oxycodone', 'hydrocodone', 'vicodin', 'percocet', 'codeine', 'fentanyl', 'heroin', 'methadone', 'buprenorphine', 'suboxone', 'pain pills'],
    quotes: ['Talk to your provider before starting or stopping prescription opioids or opioid use disorder medications. This will help you understand all of the risks and make the safest choice.'] },
  { id: 'medicines', question: 'Medicines in general', category: 'medicines', source: MEDICINE, help: MOTHER_TO_BABY,
    aliases: ['medicine', 'medicines', 'medication', 'medications', 'prescription', 'over the counter', 'otc', 'ibuprofen', 'advil', 'motrin', 'aspirin', 'antidepressant', 'antidepressants', 'allergy medicine', 'cold medicine', 'antibiotics', 'herbal supplements'],
    quotes: ['If you’re pregnant or thinking of getting pregnant, talk to your healthcare providers before starting or stopping any medicines.', 'Many need to take medicines during pregnancy to treat health conditions. In some cases, avoiding or stopping a medicine during pregnancy may be more harmful than taking it.', 'Use caution when consulting online sources about medicine safety in pregnancy. Instead, use the information you find to start a conversation with a healthcare professional.'] },
  { id: 'acetaminophen', question: 'Acetaminophen (Tylenol)', category: 'medicines', source: MEDICINE, help: MOTHER_TO_BABY,
    aliases: ['acetaminophen', 'tylenol', 'paracetamol', 'fever reducer', 'pain reliever', 'headache medicine'],
    quotes: ['Some studies of acetaminophen during pregnancy have shown an association with neurological conditions such as autism and ADHD, particularly when taken chronically throughout pregnancy. Although a direct causal relationship between acetaminophen and autism or ADHD has not been established, pregnant women should consider avoiding acetaminophen use during pregnancy as a precaution. Although high fevers have been shown to be associated with birth defects, low-grade fevers generally do not require any medication. If a pregnant woman is ever in doubt about fevers, she should consult with a physician about treatment options.', 'If you’re pregnant or thinking of getting pregnant, talk to your healthcare providers before starting or stopping any medicines.'],
    note: 'A fever of 100.4°F or higher is on the CDC list of urgent maternal warning signs.' },
  { id: 'exercise', question: 'Exercise and staying active', category: 'activity', source: ACTIVITY, related: { to: '/research/EV-ART-016', label: 'Exercise in pregnancy reading' },
    aliases: ['exercise', 'exercising', 'workout', 'work out', 'running', 'jogging', 'yoga', 'swimming', 'walking', 'gym', 'lifting', 'weights', 'cycling', 'physical activity'],
    quotes: ['Moderate-intensity physical activity is safe for you during pregnancy if you are generally healthy.', 'Get at least 150 minutes (for example, 30 minutes 5 days a week) of moderate-intensity aerobic activity a week during pregnancy and the postpartum period.', 'After the first trimester, try to avoid activities that require lying flat on your back.', 'Women who already do vigorous-intensity aerobic physical activity, such as running, can continue doing so during and after their pregnancy.', 'Consult your doctor about whether or how to adjust your physical activity during and after your pregnancy.'] },
  { id: 'flying', question: 'Flying and air travel', category: 'activity', source: TRAVEL,
    aliases: ['flying', 'fly', 'flight', 'flights', 'airplane', 'plane', 'air travel', 'airport', 'airport scanner', 'airport security', 'travel', 'traveling'],
    quotes: ['Most commercial airlines allow pregnant travelers to fly until 36 weeks’ gestation. Some limit international travel earlier in pregnancy, and some require documentation of gestational age. Pregnant travelers should check with the airline for specific requirements or guidance and should consider the gestational age of the fetus on both departure and return dates.', 'To help prevent DVT, pregnant travelers should stay hydrated, stretch frequently, walk and perform isometric leg exercises, and wear graduated compression stockings.', 'Cosmic radiation during air travel poses little threat to the fetus but might be a consideration for pregnant travelers who fly frequently.'] },
  { id: 'seat-belts', question: 'Seat belts and car travel', category: 'activity', source: TRAVEL,
    aliases: ['seat belt', 'seatbelt', 'seat belts', 'car travel', 'driving', 'road trip'],
    quotes: ['A diagonal shoulder strap with a lap belt provides the best protection. The shoulder belt should be worn between the breasts with the lap belt low across the upper thighs. When only a lap belt is available, it should be worn low, between the gravid abdomen and across the upper thighs, not above or across the gravid abdomen.'] },
  { id: 'cruise', question: 'Cruises', category: 'activity', source: TRAVEL,
    aliases: ['cruise', 'cruises', 'cruise ship'],
    quotes: ['Most cruise lines restrict travel beyond 24 weeks’ gestation. Cruise lines may require pregnant travelers to carry a physician’s note stating that they are fit to travel and the pregnancy is not high-risk (must include the estimated date of delivery).'] },
  { id: 'zika', question: 'Travel to areas with Zika', category: 'activity', source: TRAVEL,
    aliases: ['zika', 'mosquito', 'mosquitoes', 'international travel', 'tropical travel'],
    quotes: ['Birth defects caused by Zika virus infection during pregnancy include brain, eye, and neurodevelopmental abnormalities. Pregnant women should reconsider travel to areas with a Zika outbreak, and, for the duration of the pregnancy, avoid sex or use condoms with anyone who has traveled to a risk area.'] },
]

const filler = new Set('can could should would is are am it its ok okay safe safely to i we you eat eating ate drink drinking have having take taking use using do does while when during in on pregnant pregnancy a an the of my for with and or any some much how about allowed bad good'.split(' '))
const normalize = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const singular = (w: string) => w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w

export function safetyEntry(id: string): SafetyEntry | undefined {
  return safetyEntries.find((entry) => entry.id === id)
}

/** Plain phrase matching for navigation; returns entries whose question or aliases match the query. */
export function searchSafety(query: string): SafetyEntry[] {
  const words = normalize(query.slice(0, 200)).split(' ').filter((w) => w && !filler.has(w))
  if (!words.length) return []
  const core = ' ' + words.join(' ') + ' '
  const coreSingular = ' ' + words.map(singular).join(' ') + ' '
  const scored = safetyEntries.map((entry) => {
    let score = 0
    for (const term of [entry.question, ...entry.aliases].map(normalize)) {
      if (!term) continue
      if (core.trim() === term) score = Math.max(score, 100)
      else if (core.includes(' ' + term + ' ') || coreSingular.includes(' ' + singular(term) + ' ')) score = Math.max(score, 50 + term.length)
      else if (words.length === 1 && words[0].length > 3 && (' ' + term + ' ').includes(' ' + words[0] + ' ')) score = Math.max(score, 20)
    }
    return { entry, score }
  })
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.entry.question.localeCompare(b.entry.question)).map((s) => s.entry)
}
