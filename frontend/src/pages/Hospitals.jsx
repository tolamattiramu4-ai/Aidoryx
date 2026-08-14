function Hospitals() {
  const hospitals = [
    {
      name: "Government Hospital",
      location: "City Center",
      phone: "108",
      service: "Emergency and general healthcare",
    },
    {
      name: "Primary Health Centre",
      location: "Local Area",
      phone: "104",
      service: "Basic medical support",
    },
    {
      name: "District Hospital",
      location: "District HQ",
      phone: "108",
      service: "Emergency, surgery, and specialist care",
    },
  ];

  return (
    <>
      <h1 className="section-title">Hospitals & Health Support</h1>

      <div className="grid">
        {hospitals.map((hospital, index) => (
          <div className="card" key={index}>
            <h3>{hospital.name}</h3>
            <p><b>Location:</b> {hospital.location}</p>
            <p><b>Phone:</b> {hospital.phone}</p>
            <p><b>Service:</b> {hospital.service}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default Hospitals;