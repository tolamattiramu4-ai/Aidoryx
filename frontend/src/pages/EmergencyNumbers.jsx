function EmergencyNumbers() {
  const numbers = [
    {
      service: "National Emergency",
      number: "112",
      description: "Common emergency helpline for urgent support.",
    },
    {
      service: "Ambulance",
      number: "108",
      description: "Medical emergency support.",
    },
    {
      service: "Police",
      number: "100",
      description: "Crime, safety, and public security.",
    },
    {
      service: "Fire",
      number: "101",
      description: "Fire accident and rescue support.",
    },
    {
      service: "Women Helpline",
      number: "1091",
      description: "Women safety and emergency help.",
    },
    {
      service: "Cyber Crime",
      number: "1930",
      description: "Online fraud and cyber crime complaint support.",
    },
    {
      service: "Child Helpline",
      number: "1098",
      description: "Emergency support for children.",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Emergency Numbers</h1>

      <div className="grid">
        {numbers.map((item, index) => (
          <div className="card" key={index}>
            <h3>{item.service}</h3>
            <p><b>Number:</b> {item.number}</p>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EmergencyNumbers;