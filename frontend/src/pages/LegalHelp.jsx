function LegalHelp() {
  const legalServices = [
    {
      title: "Free Legal Aid",
      description: "Citizens from eligible categories can get legal support through legal services authorities.",
      contact: "District Legal Services Authority",
    },
    {
      title: "Women Legal Support",
      description: "Support for harassment, domestic violence, workplace safety, and legal guidance.",
      contact: "Women Helpline: 1091",
    },
    {
      title: "Cyber Crime Complaint",
      description: "Report online fraud, UPI scams, cyber bullying, and digital crime.",
      contact: "Cyber Helpline: 1930",
    },
    {
      title: "Consumer Complaint",
      description: "Help for product/service complaints, refund issues, and consumer rights.",
      contact: "Consumer Helpline: 1915",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Legal Help & Citizen Rights</h1>

      <div className="grid">
        {legalServices.map((item, index) => (
          <div className="card" key={index}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p><b>Contact:</b> {item.contact}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LegalHelp;