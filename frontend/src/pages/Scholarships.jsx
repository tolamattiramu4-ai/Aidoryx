function Scholarships() {
  const scholarships = [
    {
      name: "National Scholarship Portal",
      eligibility: "Students from eligible categories and income groups",
      benefit: "Central and state scholarship schemes",
      website: "https://scholarships.gov.in",
    },
    {
      name: "PM Scholarship Scheme",
      eligibility: "Eligible students from specific categories",
      benefit: "Financial support for higher education",
      website: "https://scholarships.gov.in",
    },
    {
      name: "National Means-cum-Merit Scholarship",
      eligibility: "Class 8 to 12 students from low-income families",
      benefit: "Annual scholarship support",
      website: "https://scholarships.gov.in",
    },
    {
      name: "AICTE Pragati Scholarship",
      eligibility: "Girl students pursuing technical education",
      benefit: "Scholarship support for diploma/degree courses",
      website: "https://www.aicte-india.org",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Scholarships</h1>
      <p className="page-subtitle">
        Explore student scholarships, financial aid, and education support.
      </p>

      <div className="grid">
        {scholarships.map((item, index) => (
          <div className="card" key={index}>
            <h3>{item.name}</h3>
            <p>
              <b>Eligibility:</b> {item.eligibility}
            </p>
            <p>
              <b>Benefit:</b> {item.benefit}
            </p>
            <a href={item.website} target="_blank" rel="noreferrer">
              Visit Website
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Scholarships;