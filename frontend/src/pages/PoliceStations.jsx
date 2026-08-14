function PoliceStations() {
  const policeStations = [
    {
      name: "Local Police Station",
      location: "Main Road",
      phone: "100",
    },
    {
      name: "Women Helpline",
      location: "Available 24/7",
      phone: "1091",
    },
    {
      name: "Cyber Crime Helpline",
      location: "Online Support",
      phone: "1930",
    },
  ];

  return (
    <>
      <h1 className="section-title">Police Stations & Safety</h1>

      <div className="grid">
        {policeStations.map((station, index) => (
          <div className="card" key={index}>
            <h3>{station.name}</h3>
            <p><b>Location:</b> {station.location}</p>
            <p><b>Phone:</b> {station.phone}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default PoliceStations;