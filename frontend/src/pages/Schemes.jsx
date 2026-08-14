function Schemes() {
  const schemes = [
    {
      name: "PM Scholarship Scheme",
      category: "Education",
      eligibility: "Students from eligible families",
      benefit: "Financial assistance for education",
      website: "https://scholarships.gov.in",
    },
    {
      name: "Ayushman Bharat",
      category: "Health",
      eligibility: "Eligible low-income families",
      benefit: "Health insurance support",
      website: "https://pmjay.gov.in",
    },
    {
      name: "PM Kisan Samman Nidhi",
      category: "Farmer",
      eligibility: "Eligible farmers",
      benefit: "Income support for farmers",
      website: "https://pmkisan.gov.in",
    },
    {
      name: "PM Awas Yojana",
      category: "Housing",
      eligibility: "Eligible citizens needing housing support",
      benefit: "Housing subsidy and assistance",
      website: "https://pmaymis.gov.in",
    },
  ];

  return (
    <>
      <h1 className="section-title">Government Schemes & Benefits</h1>

      <div className="grid">
        {schemes.map((scheme, index) => (
          <div className="card" key={index}>
            <h3>{scheme.name}</h3>
            <p><b>Category:</b> {scheme.category}</p>
            <p><b>Eligibility:</b> {scheme.eligibility}</p>
            <p><b>Benefit:</b> {scheme.benefit}</p>
            <p>
              <b>Website:</b>{" "}
              <a href={scheme.website} target="_blank" rel="noreferrer">
                Visit
              </a>
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

export default Schemes;