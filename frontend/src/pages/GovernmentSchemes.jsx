function GovernmentSchemes() {
  const schemes = [
    {
      title: "PM Kisan Samman Nidhi",
      category: "Farmer",
      eligibility: "Eligible farmers",
      benefit: "Income support for farmers",
      website: "https://pmkisan.gov.in",
    },
    {
      title: "Ayushman Bharat PM-JAY",
      category: "Health",
      eligibility: "Eligible low-income families",
      benefit: "Health insurance support",
      website: "https://pmjay.gov.in",
    },
    {
      title: "PM Awas Yojana",
      category: "Housing",
      eligibility: "Eligible citizens needing housing support",
      benefit: "Housing subsidy and assistance",
      website: "https://pmaymis.gov.in",
    },
    {
      title: "National Scholarship Portal",
      category: "Education",
      eligibility: "Eligible students",
      benefit: "Central and state scholarship support",
      website: "https://scholarships.gov.in",
    },
    {
      title: "MGNREGA",
      category: "Employment",
      eligibility: "Rural households seeking wage employment",
      benefit: "Guaranteed rural employment support",
      website: "https://nrega.nic.in",
    },
    {
      title: "PM Ujjwala Yojana",
      category: "Social Security",
      eligibility: "Eligible women from low-income households",
      benefit: "LPG connection support",
      website: "https://www.pmuy.gov.in",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Government Schemes & Benefits</h1>
      <p className="page-subtitle">
        Discover useful government schemes for education, farming, health,
        housing, employment, and social security.
      </p>

      <div className="grid">
        {schemes.map((scheme, index) => (
          <div className="card" key={index}>
            <h3>{scheme.title}</h3>
            <p>
              <b>Category:</b> {scheme.category}
            </p>
            <p>
              <b>Eligibility:</b> {scheme.eligibility}
            </p>
            <p>
              <b>Benefit:</b> {scheme.benefit}
            </p>
            <a href={scheme.website} target="_blank" rel="noreferrer">
              Visit Official Website
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default GovernmentSchemes;