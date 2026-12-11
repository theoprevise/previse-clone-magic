// Mortgage Learning Center content. Claims listed in `reviewFlags` must be
// confirmed by the lender / compliance before publishing.

export type LearnCategory = {
  id: "homebuying" | "refinancing" | "self-employed" | "real-estate-investing";
  name: string;
  blurb: string;
};

export const LEARN_CATEGORIES: LearnCategory[] = [
  { id: "homebuying", name: "Homebuying", blurb: "Plain-English answers for buyers, especially first-time buyers in Pennsylvania and Colorado." },
  { id: "refinancing", name: "Refinancing", blurb: "When refinancing can make sense, and what to compare before you apply." },
  { id: "self-employed", name: "Self-Employed Borrowers", blurb: "How business owners, 1099 earners and freelancers can document income." },
  { id: "real-estate-investing", name: "Real Estate Investing", blurb: "DSCR loans, rental property financing and building a portfolio." },
];

export type LearnLink = { label: string; to: string };
export type LearnSection = { heading: string; paragraphs: string[]; bullets?: string[]; links?: LearnLink[] };
export type LearnFaq = { q: string; a: string };

export type LearnArticle = {
  slug: string;
  category: LearnCategory["id"];
  title: string; // <title>
  description: string; // meta description
  h1: string;
  answer: string; // short answer shown first
  sections: LearnSection[];
  caveats: string[];
  faqs: LearnFaq[];
  related: LearnLink[];
  inquiry?: LearnLink;
  reviewFlags: string[]; // claims needing lender / compliance verification
};

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    slug: "what-is-a-dscr-loan-pennsylvania",
    category: "real-estate-investing",
    title: "What Is a DSCR Loan? How It Works in PA | Previse Mortgage",
    description: "Explore Pennsylvania DSCR loan requirements, rental-income calculations and purchase or refinance options. Request a review of your investment property deal.",
    h1: "What Is a DSCR Loan and How Does It Work in Pennsylvania?",
    answer:
      "A Pennsylvania DSCR loan is a business-purpose mortgage for a non-owner-occupied rental property. Qualification focuses mainly on the property's rental income compared with its monthly housing payment, rather than your personal employment income. Previse Mortgage's starting requirements are a $250,000 minimum loan, a 680+ credit score and a 1.25 DSCR. Purchase, rate-and-term refinance and cash-out refinance options depend on the property and lender guidelines; meeting these minimums is not a loan approval.",
    sections: [
      {
        heading: "How to calculate DSCR from monthly rent and PITIA",
        paragraphs: [
          "DSCR = lender-accepted gross monthly rent ÷ monthly PITIA. PITIA includes principal, interest, property taxes, property insurance and any association dues. Convert annual taxes and insurance to monthly amounts before adding them to the payment.",
          "Illustration only, not a rate quote: monthly principal and interest of $1,800, taxes of $400, insurance of $150 and association dues of $50 total $2,400 in PITIA. With $3,000 in monthly rent, $3,000 ÷ $2,400 = 1.25. Rent is 25% higher than the housing payment, but that does not mean a 25% profit margin.",
          "At the 1.25 target, $2,400 in PITIA requires $3,000 in accepted monthly rent. If PITIA rises to $2,600 while rent stays $3,000, the preliminary ratio drops to about 1.15. A lower loan amount may reduce principal and interest, but the lender must verify the full payment and accepted rent.",
          "This gross-rent ratio is not a complete cash-flow analysis: repairs, vacancy, management and other operating expenses still affect your investment. Multifamily and other lender programs may use a different underwriting method. An estimate is not preapproval, an offer or a commitment to lend.",
        ],
        links: [{ label: "Estimate your rental property's preliminary DSCR with our existing mortgage calculator", to: "/mortgage-calculator" }],
      },
      {
        heading: "Which rental income can a lender use?",
        paragraphs: [
          "For an occupied rental, have the current lease and rent information ready. For a vacant property or a new purchase, an appraisal rent schedule may help establish market rent. The lender decides which documentation and rent amount are acceptable; your advertised or projected rent is not automatically the qualifying figure.",
          "Short-term rentals may require rental history and additional documentation, depending on the program and location. Do not treat a seasonal peak month's revenue as guaranteed year-round qualifying income. Confirm the property's eligibility before relying on an estimate.",
        ],
      },
      {
        heading: "Why Pennsylvania details matter",
        paragraphs: [
          "Pennsylvania property taxes are set locally by county, municipality and school district, so two similar homes a few miles apart can carry very different tax bills. Because taxes are part of PITIA, they directly change your ratio.",
          "For a Pennsylvania deal, collect the property's actual tax bills, an insurance estimate and any association dues rather than relying on another property's costs. Property condition and repair needs also matter to the appraisal and your budget.",
        ],
      },
      {
        heading: "Who a DSCR loan usually fits",
        paragraphs: ["DSCR financing is commonly used by:"],
        bullets: [
          "Investors whose tax returns show low income after depreciation and write-offs",
          "Self-employed investors and those growing a portfolio of rentals",
          "Buyers who want to hold property in an LLC",
          "Investors doing a cash-out refinance on an existing rental",
        ],
      },
      {
        heading: "Pennsylvania DSCR loan qualification requirements",
        paragraphs: [
          "Previse Mortgage is a mortgage broker arranging loans through lending partners, not promising approval based on rental income alone. Start with these requirements, then have the full deal reviewed:",
        ],
        bullets: [
          "Loan request of at least $250,000 — this is the loan amount, not the property's purchase price.",
          "Credit score of 680 or higher; credit history is also reviewed.",
          "DSCR of 1.25 or higher using lender-accepted rent and the full monthly housing payment.",
          "Eligible non-owner-occupied investment property for business purposes, subject to property-type and lender requirements.",
          "Documented funds for the down payment or required equity, closing costs and reserves; exact amounts vary by lender.",
          "Appraisal, rent documentation and any required entity documents; LLC ownership does not remove credit or underwriting requirements.",
        ],
      },
      {
        heading: "Purchase, rate-and-term refinance or cash-out refinance?",
        paragraphs: [
          "Purchase: finance an eligible rental acquisition using the lender's accepted rent and proposed payment. Share the purchase price, requested loan amount, property type and estimated rent. Down payment, appraisal and reserve requirements depend on the program.",
          "Rate-and-term refinance: replace an existing rental-property mortgage to change its rate or term, rather than primarily to withdraw equity. Compare the new payment, closing costs and any existing prepayment penalty; a refinance does not automatically lower your costs or improve DSCR.",
          "Cash-out refinance: refinance an eligible rental and access some of its equity for purposes such as repairs, reserves or another acquisition. Available cash depends on appraised value, the existing payoff, closing costs, lender loan-to-value limits and ownership seasoning. A larger new loan can increase PITIA and reduce DSCR.",
        ],
        links: [{ label: "Request a Deal Review for a Pennsylvania rental purchase or refinance", to: "/dscr-loans#deal-review" }],
      },
      {
        heading: "What to send for an initial Pennsylvania deal review",
        paragraphs: [
          "Use the existing Investor Deal Review form and select Pennsylvania as the property state. Include your name, US phone number, email, transaction type, property type, estimated value or purchase price and target loan amount. Estimated monthly rent is optional, but including it helps us discuss a preliminary ratio.",
          "Have your lease or rent estimate, tax bill, insurance estimate, association dues and, for a refinance, the current mortgage payoff available for the follow-up discussion. The inquiry form does not ask for your SSN, date of birth or bank account numbers. A deal review is an initial discussion, not preapproval or a formal mortgage application.",
        ],
        links: [
          { label: "Request a Deal Review", to: "/dscr-loans#deal-review" },
          { label: "Schedule an Investor Financing Call", to: "/schedule" },
        ],
      },
    ],
    caveats: [
      "DSCR loans are for business-purpose, non-owner-occupied property only. You cannot live in the home.",
      "Approval is not guaranteed. Credit, reserves, property type, appraisal and lender guidelines all apply.",
      "Rates and down payments for DSCR loans can differ from owner-occupied mortgages. Ask for written terms and compare fees, reserves and any prepayment penalty.",
    ],
    faqs: [
      { q: "Do DSCR loans require tax returns?", a: "Most DSCR programs do not use personal tax returns or W-2s to calculate income. Lenders still review credit, assets, reserves and the property." },
      { q: "Can I close a DSCR loan in an LLC in Pennsylvania?", a: "Many DSCR lenders allow vesting in an LLC with a personal guarantee. Ask your attorney or tax advisor whether an LLC is right for you." },
      { q: "What if my property's DSCR is below 1.25?", a: "A larger down payment, a lower loan amount or a different property may raise the ratio. We can review options before you make an offer." },
      { q: "Can I use a DSCR loan for a short-term rental?", a: "Some lenders accept short-term rental income with specific documentation. Availability varies by lender and location." },
      { q: "Does a 1.25 DSCR mean I am approved?", a: "No. It meets the starting ratio requirement, but the lender must also review credit, assets, reserves, the appraisal, accepted rent and property eligibility. A calculator result or deal review is not preapproval." },
      { q: "Can I refinance a Pennsylvania rental without taking cash out?", a: "Rate-and-term refinance options may be available for eligible rentals. The lender reviews the new payment, rental income, equity and the full file. Compare closing costs and any existing prepayment penalty before deciding." },
    ],
    related: [
      { label: "DSCR Loans for LLCs and Investors", to: "/dscr-loans" },
      { label: "Free DSCR Loan Guide", to: "/dscr-loan-guide" },
      { label: "How to finance a rental property in Pennsylvania", to: "/learn/how-to-finance-a-rental-property-in-pennsylvania" },
      { label: "Compare investment property financing programs and eligible states", to: "/real-estate-investment-loans" },
    ],
    inquiry: { label: "Request a Deal Review", to: "/dscr-loans#deal-review" },
    reviewFlags: [
      "Previse DSCR minimums ($250K loan, 680+ credit, 1.25+ DSCR) — confirm current lender guidelines.",
      "Short-term rental income acceptance and LLC vesting with personal guarantee — confirm with partner lenders.",
      "Statement that DSCR programs usually do not use personal tax returns — confirm.",
    ],
  },
  {
    slug: "first-time-homebuyer-mortgage-york-county-pa",
    category: "homebuying",
    title: "York County First-Time Buyer Mortgages | Previse Mortgage",
    description: "What first-time homebuyers in York County, PA need to qualify: credit, income, debt-to-income, down payment options, and local programs to ask about.",
    h1: "How Can First-Time Homebuyers Qualify for a Mortgage in York County, PA?",
    answer:
      "First-time homebuyers in York County, PA generally qualify by showing steady, documented income, a credit score that meets the loan program's minimum, a manageable debt-to-income ratio, and enough money for the down payment and closing costs. Common options include FHA, conventional, VA (for eligible veterans) and USDA loans in eligible rural areas, and Pennsylvania offers state homebuyer programs through PHFA. The right program depends on your credit, savings and the home you choose.",
    sections: [
      {
        heading: "What lenders look at",
        paragraphs: ["Every mortgage application is reviewed on a few core factors:"],
        bullets: [
          "Income and employment: usually two years of history, verified with pay stubs, W-2s or tax returns",
          "Credit: your scores and payment history",
          "Debt-to-income (DTI): your monthly debts, including the new housing payment, divided by gross monthly income",
          "Assets: money for the down payment, closing costs and sometimes reserves",
          "The property: appraisal and, for some programs, condition and location requirements",
        ],
      },
      {
        heading: "Loan programs to compare",
        paragraphs: [
          "FHA loans are insured by the federal government and are often used by buyers with smaller down payments or lower credit scores. Conventional loans can offer low down payment options for qualified first-time buyers, with mortgage insurance that can be removed later. VA loans are available to eligible veterans and service members. USDA loans serve eligible rural areas; parts of York County may qualify, which you can check on the USDA eligibility map.",
          "The Pennsylvania Housing Finance Agency (PHFA) offers first-time buyer loan and down payment assistance programs with income and purchase price limits. Ask us which programs we can currently offer.",
        ],
      },
      {
        heading: "Steps to get ready",
        paragraphs: [],
        bullets: [
          "Check your credit reports for errors at annualcreditreport.com",
          "Avoid new debt or large unexplained deposits before applying",
          "Save for closing costs as well as the down payment",
          "Get pre-approved before you shop so you know your price range",
          "Consider a homebuyer education course, which some programs require",
        ],
      },
    ],
    caveats: [
      "Program minimums, limits and availability change. Not every borrower will qualify for every program.",
      "Down payment assistance has its own eligibility rules and may need to be repaid.",
      "Pre-qualification is not a loan approval or commitment to lend.",
    ],
    faqs: [
      { q: "Who counts as a first-time homebuyer?", a: "Many programs define a first-time buyer as someone who has not owned a home in the past three years, but definitions vary by program." },
      { q: "How much do I need to put down?", a: "It depends on the program. Some government and conventional options allow low down payments; you will also need funds for closing costs." },
      { q: "Is there down payment help in York County?", a: "Pennsylvania offers statewide assistance through PHFA, and local programs may exist. Eligibility and funding change, so check current availability." },
      { q: "Does Previse Mortgage lend in York County?", a: "Yes. Previse Mortgage arranges residential purchase and refinance loans in Pennsylvania and Colorado, including York County." },
    ],
    related: [
      { label: "First-Time Homebuyer Programs", to: "/first-time-homebuyer" },
      { label: "Mortgage Lender in York, PA", to: "/mortgage-lender-york-pa" },
      { label: "FHA vs. conventional mortgages", to: "/learn/fha-vs-conventional-mortgage" },
      { label: "Credit Score & Approval Tips", to: "/credit-score-mortgage-tips" },
      { label: "Free Homebuyers Guide", to: "/homebuyer-guide" },
    ],
    reviewFlags: [
      "Which PHFA programs Previse can currently originate — confirm before publishing.",
      "USDA eligibility of parts of York County — confirm on current USDA map.",
      "'Three-year' first-time buyer definition — confirm per program.",
    ],
  },
  {
    slug: "self-employed-mortgage-options",
    category: "self-employed",
    title: "Self-Employed & Bank Statement Loans | Previse Mortgage",
    description: "Self-employed mortgage options compared: tax-return, bank statement, 1099, P&L and asset-based loans, plus DSCR for rentals. Find the right program.",
    h1: "What Mortgage Options Are Available to Self-Employed Borrowers?",
    answer:
      "Self-employed borrowers can qualify for a conventional or government-backed mortgage using tax returns, or for non-QM programs that document income differently, such as bank statement loans, 1099-only loans, profit-and-loss statement loans and asset-based loans. Investors buying rentals can also use DSCR loans that rely on the property's rent. The best fit depends on how your income appears on paper and how long you have been in business.",
    sections: [
      {
        heading: "Option 1: Traditional loans using tax returns",
        paragraphs: [
          "Conventional, FHA and VA loans can work well for self-employed borrowers whose tax returns show strong, stable net income. Lenders typically look at your most recent two years of personal and business returns and average the qualifying income. Write-offs that lower your taxable income also lower your qualifying income.",
        ],
      },
      {
        heading: "Option 2: Non-QM alternative documentation",
        paragraphs: ["Non-QM loans are outside government-agency guidelines and may use other evidence of income:"],
        bullets: [
          "Bank statement loans: average deposits from 12 or 24 months of personal or business bank statements",
          "1099 loans: income from 1099 forms for independent contractors",
          "Profit-and-loss loans: a P&L statement, often prepared by a CPA or tax preparer",
          "Asset-based loans: qualifying income calculated from liquid assets",
        ],
      },
      {
        heading: "Option 3: DSCR loans for investment properties",
        paragraphs: [
          "If you are buying a rental rather than a home to live in, a DSCR loan qualifies mainly on the property's rental income compared with its payment, without using your personal income.",
        ],
      },
      {
        heading: "How to prepare",
        paragraphs: [],
        bullets: [
          "Keep business and personal accounts separate",
          "Gather two years of tax returns, year-to-date figures and business license or CPA letter",
          "Be ready to explain large or irregular deposits",
          "Talk with your tax preparer before filing if you plan to buy soon",
        ],
      },
    ],
    caveats: [
      "Non-QM loans often have higher rates, larger down payments or reserve requirements than conventional loans.",
      "Documentation requirements vary by lender and program. Approval is not guaranteed.",
      "DSCR loans are for business-purpose investment property only, not a primary residence.",
    ],
    faqs: [
      { q: "How long do I need to be self-employed?", a: "Many lenders prefer two years of self-employment history. Some programs consider less with prior experience in the same field." },
      { q: "Will lenders use my gross revenue?", a: "Tax-return loans use net income after expenses. Bank statement programs apply an expense factor to deposits instead." },
      { q: "Can I get a bank statement loan in Pennsylvania or Colorado?", a: "Previse Mortgage can review bank statement options for primary homes in Pennsylvania and Colorado. Availability depends on the lender and your file." },
    ],
    related: [
      { label: "Mortgage Solutions for Complex Income", to: "/mortgage-solutions" },
      { label: "What is a DSCR loan?", to: "/learn/what-is-a-dscr-loan-pennsylvania" },
      { label: "Conventional Loans", to: "/conventional-loans" },
      { label: "How the Mortgage Process Works", to: "/how-the-mortgage-process-works" },
    ],
    reviewFlags: [
      "Which non-QM programs (bank statement, 1099, P&L, asset-based) Previse can currently offer — confirm.",
      "Self-employment history requirements — confirm with current lender guidelines.",
    ],
  },
  {
    slug: "fha-vs-conventional-mortgage",
    category: "homebuying",
    title: "FHA vs. Conventional Loans Explained | Previse Mortgage",
    description: "Compare FHA and conventional mortgages: down payment, credit, mortgage insurance, loan limits and property rules, so you can see which may fit you.",
    h1: "What Is the Difference Between FHA and Conventional Mortgages?",
    answer:
      "An FHA loan is insured by the Federal Housing Administration and is designed to help borrowers with smaller down payments or lower credit scores, but it carries FHA mortgage insurance that often lasts longer. A conventional loan is not government-insured; it usually rewards stronger credit, and its private mortgage insurance can be removed once you build enough equity. Which costs less overall depends on your credit, down payment and how long you plan to keep the loan.",
    sections: [
      {
        heading: "Side-by-side comparison",
        paragraphs: [],
        bullets: [
          "Backing: FHA is insured by HUD/FHA; conventional loans follow Fannie Mae or Freddie Mac guidelines or the lender's own rules",
          "Down payment: FHA allows 3.5% down with a 580+ credit score; some conventional programs allow 3% down for qualified buyers",
          "Credit: FHA is generally more flexible on credit; conventional pricing improves more with higher scores",
          "Mortgage insurance: FHA has an upfront and annual premium; conventional PMI applies below 20% down and can be cancelled later",
          "Property: FHA appraisals include minimum property standards; the home must be your primary residence",
          "Loan limits: both have county-based limits that change yearly",
        ],
      },
      {
        heading: "Mortgage insurance in more detail",
        paragraphs: [
          "FHA loans charge an upfront mortgage insurance premium that can be financed into the loan, plus an annual premium paid monthly. With less than 10% down, the annual premium generally stays for the life of the loan unless you refinance.",
          "Conventional PMI is paid monthly when you put less than 20% down. Under federal law you can request cancellation once your balance reaches 80% of the original value, and it ends automatically at 78% if you are current on payments.",
        ],
      },
      {
        heading: "Which one fits?",
        paragraphs: [
          "FHA often fits buyers with lower credit scores, higher debt-to-income ratios or limited savings. Conventional often fits buyers with stronger credit or larger down payments, or who want to remove mortgage insurance later. The fair way to decide is to compare Loan Estimates for both on the same home.",
        ],
      },
    ],
    caveats: [
      "Program limits, premiums and minimums are set by FHA, Fannie Mae, Freddie Mac and lenders and change over time.",
      "Lender overlays may require higher credit scores than program minimums.",
      "This page is educational and is not a commitment to lend.",
    ],
    faqs: [
      { q: "Can I switch from FHA to conventional later?", a: "Yes, by refinancing, which some borrowers do to remove FHA mortgage insurance once they have enough equity and qualify." },
      { q: "Are FHA rates lower?", a: "Sometimes the interest rate is lower, but mortgage insurance can make the total cost higher. Compare the APR and total monthly payment." },
      { q: "Can I use FHA for an investment property?", a: "No. FHA requires owner occupancy, though you can buy a 2–4 unit home, live in one unit and rent the others." },
    ],
    related: [
      { label: "FHA Loans", to: "/fha-loans" },
      { label: "Conventional Loans", to: "/conventional-loans" },
      { label: "First-time buyers in York County", to: "/learn/first-time-homebuyer-mortgage-york-county-pa" },
      { label: "Mortgage Calculator", to: "/mortgage-calculator" },
      { label: "Thinking about buying a rental property? Explore DSCR loans", to: "/dscr-loans" },
    ],
    reviewFlags: [
      "FHA 3.5% down with 580+ credit and conventional 3% down programs — confirm current guidelines.",
      "FHA annual MIP life-of-loan rule under 10% down; PMI 80%/78% cancellation — confirm wording with compliance.",
    ],
  },
  {
    slug: "how-to-finance-a-rental-property-in-pennsylvania",
    category: "real-estate-investing",
    title: "How to Finance a Rental Property in PA | Previse Mortgage",
    description: "How to finance a Pennsylvania rental property: conventional, DSCR, multi-unit owner-occupied, cash-out refinance and portfolio loans. Compare your options.",
    h1: "How Can I Finance a Rental Property in Pennsylvania?",
    answer:
      "You can finance a Pennsylvania rental property with a conventional investment property loan, a DSCR loan qualified on the property's rent, an owner-occupied 2–4 unit loan where you live in one unit, a cash-out refinance or home equity loan on property you already own, or a portfolio or blanket loan for multiple properties. Investment loans usually need a larger down payment and reserves than a primary-home mortgage, so start by comparing which option fits your income documentation and goals.",
    sections: [
      {
        heading: "Common financing options",
        paragraphs: [],
        bullets: [
          "Conventional investment loan: uses your personal income, credit and tax returns",
          "DSCR loan: qualifies mainly on the property's rental income versus its payment; can often close in an LLC",
          "Owner-occupied 2–4 unit: live in one unit and rent the others, using FHA, VA or conventional financing",
          "Cash-out refinance or home equity: use equity in property you already own toward a down payment",
          "Portfolio or blanket loans: finance several rentals together",
          "Fix-and-flip or bridge loans: short-term financing for properties needing renovation",
        ],
      },
      {
        heading: "Pennsylvania factors to budget for",
        paragraphs: [
          "Property taxes vary widely by county and school district, and Pennsylvania charges realty transfer tax at closing, which local municipalities and school districts may add to. Some municipalities require rental registration or inspections. Factor these costs into your cash flow before you make an offer.",
        ],
      },
      {
        heading: "Steps to get started",
        paragraphs: [],
        bullets: [
          "Decide whether you will live in the property or hold it purely as an investment",
          "Estimate rent with comparable listings and the property's full monthly payment",
          "Gather proof of down payment funds and reserves",
          "Talk with a loan officer about which programs match your documentation",
        ],
      },
    ],
    caveats: [
      "Owner-occupied programs require you to actually live in the home as required by the loan.",
      "Investment loan terms, rates and down payments vary by lender and file. Approval is not guaranteed.",
      "Consult a tax professional and attorney about LLCs, taxes and local rental rules.",
    ],
    faqs: [
      { q: "How much down do I need for a rental property?", a: "Investment loans typically need a larger down payment than primary-home loans. The amount depends on the program, credit and property." },
      { q: "Can rental income help me qualify?", a: "Yes. Conventional loans may count a portion of documented rent, and DSCR loans qualify mainly on the rent." },
      { q: "What are Previse Mortgage's minimums for investor loans?", a: "Investor loans through Previse typically require a $250,000 minimum loan, 680+ credit score and, for DSCR loans, a 1.25+ ratio." },
    ],
    related: [
      { label: "What is a DSCR loan?", to: "/learn/what-is-a-dscr-loan-pennsylvania" },
      { label: "Investor Loans", to: "/investors" },
      { label: "DSCR loans for LLCs and rental investors", to: "/dscr-loans" },
      { label: "Refinance Options", to: "/refinance" },
      { label: "Pennsylvania Mortgages", to: "/pennsylvania-mortgage" },
    ],
    reviewFlags: [
      "Pennsylvania realty transfer tax description and local rental registration — confirm wording.",
      "Investor minimums and which portfolio, blanket, fix-and-flip programs are currently available — confirm.",
    ],
  },
  {
    slug: "delayed-financing-investment-property",
    category: "real-estate-investing",
    title: "Delayed Financing for Rental Properties | Previse Mortgage",
    description: "Bought a rental with cash? Learn how delayed financing and DSCR cash-out refinancing can return your funds, what lenders check and what documents to gather.",
    h1: "What Is Delayed Financing for an Investment Property?",
    answer:
      "Delayed financing lets an investor who bought a property with cash take out a mortgage soon after closing to recover some of that cash, instead of waiting for a long seasoning period that a standard cash-out refinance may require. Lenders typically want proof of where the purchase funds came from, a clean settlement statement and an arm's-length purchase. Through Previse Mortgage, DSCR investment loans start at a $250,000 loan amount, a 680+ credit score and a 1.25 DSCR. Eligibility, timing and the amount you can recover depend on the lender program.",
    sections: [
      {
        heading: "How delayed financing works",
        paragraphs: [
          "You buy a rental property with cash or funds that are not a mortgage on that property, close, and then apply for a new loan on it. The new loan is underwritten like a refinance, and the proceeds can reimburse part of what you paid.",
          "Conventional agency guidelines and DSCR lender programs each set their own rules for how soon after purchase you can apply, how much can be financed and how purchase costs are counted. Ask which program applies before you buy, so your cash plan matches the rules.",
        ],
      },
      {
        heading: "What lenders usually review",
        paragraphs: [],
        bullets: [
          "The final settlement statement showing no mortgage financing was used for the purchase",
          "Bank statements documenting the source of the purchase funds",
          "That the purchase was arm's-length (not from a related party), unless the program allows otherwise",
          "An appraisal and, for a DSCR loan, the lease or market rent compared with the new monthly payment",
          "Title held in your name or an eligible LLC",
        ],
      },
      {
        heading: "Delayed financing versus a DSCR cash-out refinance",
        paragraphs: [
          "Delayed financing is aimed at recent cash purchases. A DSCR cash-out refinance is for rentals you have owned longer, or properties with an existing loan you want to replace while taking equity out. Both are qualified mainly on the property's rent versus its payment for a DSCR program.",
        ],
        links: [
          { label: "DSCR cash-out refinance guide", to: "/learn/dscr-cash-out-refinance" },
          { label: "DSCR loans for LLCs and investors", to: "/dscr-loans" },
        ],
      },
    ],
    caveats: [
      "Seasoning periods, loan-to-value limits and recoverable amounts vary by lender program and property.",
      "Meeting minimum requirements is not a loan approval or commitment to lend.",
      "Consult a tax professional about how a refinance affects your investment.",
    ],
    faqs: [
      { q: "Can I use delayed financing if I bought in an LLC?", a: "Many DSCR programs allow the property to be held in an LLC. Confirm vesting rules with the specific program before closing." },
      { q: "How soon after buying can I apply?", a: "It depends on the program. Some allow an application shortly after closing; ask before you buy so you know the window." },
      { q: "Can I recover renovation costs too?", a: "Some programs consider documented improvements, others limit proceeds to the purchase price and closing costs. The lender decides." },
    ],
    related: [
      { label: "DSCR cash-out refinance", to: "/learn/dscr-cash-out-refinance" },
      { label: "LLC investment property loans", to: "/learn/llc-investment-property-loans" },
      { label: "What is a DSCR loan?", to: "/learn/what-is-a-dscr-loan-pennsylvania" },
      { label: "DSCR loans for LLCs and investors", to: "/dscr-loans" },
    ],
    inquiry: { label: "Request a DSCR deal review", to: "/dscr-loans#deal-review" },
    reviewFlags: ["Delayed financing timing and proceeds rules for current lender programs — confirm."],
  },
  {
    slug: "dscr-cash-out-refinance",
    category: "real-estate-investing",
    title: "DSCR Cash-Out Refinance for Rentals | Previse Mortgage",
    description: "How a DSCR cash-out refinance lets you pull equity from a rental using its rent, not your tax returns. Requirements, LTV, seasoning and documents explained.",
    h1: "How Does a DSCR Cash-Out Refinance Work?",
    answer:
      "A DSCR cash-out refinance replaces the loan on a rental property (or finances a free-and-clear one) with a larger loan, and you receive the difference in cash. Qualification is based mainly on the property's accepted rent compared with the new monthly payment (PITIA), not your personal income. Through Previse Mortgage, the starting requirements are a $250,000 minimum loan, a 680+ credit score and a 1.25 DSCR. The maximum cash out depends on the appraised value, lender loan-to-value limits and how long you have owned the property.",
    sections: [
      {
        heading: "Example: how the new payment affects DSCR",
        paragraphs: [
          "Illustration only, not a quote: a rental earns $3,500 a month. A larger cash-out loan raises PITIA to $2,800. $3,500 ÷ $2,800 = 1.25, at the review target. Borrowing more would raise the payment and push the ratio below 1.25, so the rent often sets a practical cap on the cash you can take out.",
        ],
        links: [{ label: "Estimate your DSCR", to: "/dscr-loans" }],
      },
      {
        heading: "What lenders look at",
        paragraphs: [],
        bullets: [
          "Appraised value and the program's maximum loan-to-value for cash-out",
          "Seasoning: how long you have owned the property (recent cash purchases may fit delayed financing instead)",
          "Lease or market rent and the full new PITIA",
          "Credit score, reserves and the payoff of any existing loan",
          "Vesting: your name or an eligible LLC",
        ],
      },
      {
        heading: "Common uses",
        paragraphs: [],
        bullets: [
          "Replacing a hard-money or bridge loan after a renovation",
          "Pulling equity for a down payment on the next rental",
          "Funding repairs or improvements",
        ],
      },
    ],
    caveats: [
      "Loan-to-value, seasoning and reserve rules vary by lender and property.",
      "An estimate is not preapproval, an offer or a commitment to lend.",
    ],
    faqs: [
      { q: "Do I need tax returns for a DSCR cash-out refinance?", a: "DSCR programs qualify mainly on the property's rent, so personal tax returns are usually not the basis of approval. Credit, assets and property documents are still reviewed." },
      { q: "Can I cash out a short-term rental?", a: "Some programs accept short-term rental income with documented history. Eligibility depends on the program and location." },
    ],
    related: [
      { label: "Delayed financing for cash purchases", to: "/learn/delayed-financing-investment-property" },
      { label: "LLC investment property loans", to: "/learn/llc-investment-property-loans" },
      { label: "DSCR loans for LLCs and investors", to: "/dscr-loans" },
      { label: "Refinance options", to: "/refinance" },
    ],
    inquiry: { label: "Request a DSCR deal review", to: "/dscr-loans#deal-review" },
    reviewFlags: ["Cash-out LTV and seasoning ranges for current lender programs — confirm before adding numbers."],
  },
  {
    slug: "llc-investment-property-loans",
    category: "real-estate-investing",
    title: "LLC Investment Property Loans & DSCR | Previse Mortgage",
    description: "Can you get a mortgage in an LLC? How DSCR loans let investors close rentals in an LLC, what documents lenders need and what a personal guarantee means.",
    h1: "Can I Get an Investment Property Loan in an LLC?",
    answer:
      "Yes. Many DSCR loan programs let real estate investors close a rental property in an LLC, which conventional loans usually do not. The lender reviews the LLC's documents and typically requires the members to personally guarantee the loan, so credit is still checked. Through Previse Mortgage, DSCR loans start at a $250,000 loan amount, a 680+ credit score and a 1.25 DSCR, for business-purpose, non-owner-occupied properties.",
    sections: [
      {
        heading: "Documents lenders usually ask for",
        paragraphs: [],
        bullets: [
          "Articles of organization and operating agreement",
          "EIN letter and certificate of good standing",
          "Identification of members and their ownership percentages",
          "Personal guarantee from the qualifying members",
        ],
      },
      {
        heading: "Why investors use an LLC",
        paragraphs: [
          "Investors often hold rentals in an LLC to keep business and personal assets organized. Whether an LLC offers legal or tax benefits for you is a question for an attorney and tax professional, not your lender.",
          "A personal guarantee means you remain responsible for the loan even though the LLC owns the property.",
        ],
      },
      {
        heading: "Moving a property into an LLC",
        paragraphs: [
          "Transferring a property with an existing loan into an LLC can conflict with that loan's terms. Refinancing into a DSCR loan in the LLC's name is one way investors handle it; ask before you transfer title.",
        ],
        links: [{ label: "DSCR cash-out refinance guide", to: "/learn/dscr-cash-out-refinance" }],
      },
    ],
    caveats: [
      "LLC eligibility and guarantee rules vary by lender program.",
      "Previse Mortgage does not give legal or tax advice.",
    ],
    faqs: [
      { q: "Can a brand-new LLC get a DSCR loan?", a: "Many programs accept a newly formed LLC because qualification is based on the property and the guarantors. Confirm with the specific program." },
      { q: "Can I buy a primary residence in an LLC?", a: "No. DSCR loans are for business-purpose, non-owner-occupied investment properties." },
    ],
    related: [
      { label: "DSCR loans for LLCs and investors", to: "/dscr-loans" },
      { label: "Delayed financing for cash purchases", to: "/learn/delayed-financing-investment-property" },
      { label: "What is a DSCR loan?", to: "/learn/what-is-a-dscr-loan-pennsylvania" },
      { label: "Investor loan options", to: "/investors" },
    ],
    inquiry: { label: "Request a DSCR deal review", to: "/dscr-loans#deal-review" },
    reviewFlags: ["LLC documentation and personal guarantee requirements for current lender programs — confirm."],
  },
];

export const getLearnArticle = (slug: string) => LEARN_ARTICLES.find((a) => a.slug === slug);
