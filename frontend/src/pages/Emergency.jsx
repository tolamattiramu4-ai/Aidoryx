import { useState } from "react";
import "../App.css";

function Emergency() {
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [message, setMessage] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [familyContacts, setFamilyContacts] = useState(() => {
    const saved = localStorage.getItem("civix_family_contacts");
    return saved ? JSON.parse(saved) : [];
  });

  const addFamilyMember = () => {
    if (!contactName.trim() || !contactPhone.trim()) {
      alert("Please enter family member name and phone number");
      return;
    }

    const newContact = {
      id: Date.now(),
      name: contactName.trim(),
      phone: contactPhone.replace(/\s+/g, ""),
    };

    const updatedContacts = [newContact, ...familyContacts];

    setFamilyContacts(updatedContacts);
    localStorage.setItem(
      "civix_family_contacts",
      JSON.stringify(updatedContacts)
    );

    setContactName("");
    setContactPhone("");
  };

  const deleteFamilyMember = (id) => {
    const updatedContacts = familyContacts.filter((person) => person.id !== id);

    setFamilyContacts(updatedContacts);
    localStorage.setItem(
      "civix_family_contacts",
      JSON.stringify(updatedContacts)
    );
  };

  const getLiveLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve("Location not supported by this browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
          resolve(mapUrl);
        },
        () => {
          resolve("Location permission denied. Please share location manually.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const buildSOSMessage = (location) => {
    return `EMERGENCY SOS

I need urgent help. Please call me immediately or contact emergency services.

My live location:
${location}

Emergency numbers:
112 - National Emergency
108 - Ambulance
100 - Police
101 - Fire`;
  };

  const startEmergencySOS = async () => {
    if (familyContacts.length === 0) {
      alert("Please add at least one family member first");
      return;
    }

    setLoadingLocation(true);

    const location = await getLiveLocation();
    const sosMessage = buildSOSMessage(location);

    setLocationLink(location);
    setMessage(sosMessage);
    setLoadingLocation(false);

    const primaryPhone = familyContacts[0].phone;
    window.open(`tel:${primaryPhone}`, "_self");
  };

  const sendSMS = () => {
    if (familyContacts.length === 0) {
      alert("Please add at least one family member first");
      return;
    }

    if (!message) {
      alert("Please press Emergency SOS first to generate live location message");
      return;
    }

    const phoneNumbers = familyContacts.map((person) => person.phone).join(",");

    window.open(
      `sms:${phoneNumbers}?body=${encodeURIComponent(message)}`,
      "_self"
    );
  };

  const sendWhatsApp = () => {
    if (!message) {
      alert("Please press Emergency SOS first to generate live location message");
      return;
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  const callPerson = (phone) => {
    const cleanPhone = String(phone).replace(/\s+/g, "");
    window.open(`tel:${cleanPhone}`, "_self");
  };

  return (
    <div>
      <div className="section-header">
        <h2>Smart Emergency SOS</h2>
        <p>
          One powerful emergency button to call family and send SMS or WhatsApp
          alert with live location.
        </p>
      </div>

      <div className="mega-sos-card">
        <div className="sos-pulse-circle">
          <span>🚨</span>
        </div>

        <h2>Emergency SOS</h2>

        <p>
          Press this button during danger. It will get your live location,
          generate an emergency message, and open a call to your primary family
          contact.
        </p>

        <button
          type="button"
          className="mega-sos-btn"
          onClick={startEmergencySOS}
          disabled={loadingLocation}
        >
          {loadingLocation ? "GETTING LIVE LOCATION..." : "EMERGENCY SOS"}
        </button>

        <div className="sos-action-row">
          <button type="button" className="sms-btn" onClick={sendSMS}>
            Send SMS With Location
          </button>

          <button type="button" className="whatsapp-btn" onClick={sendWhatsApp}>
            Send WhatsApp With Location
          </button>
        </div>
      </div>

      <div className="emergency-panel">
        <h3>Add Family Member</h3>

        <div className="form-grid">
          <input
            className="input-box"
            placeholder="Family member name, example: Father"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />

          <input
            className="input-box"
            placeholder="Phone number, example: 9876543210"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </div>

        <button type="button" className="primary-btn" onClick={addFamilyMember}>
          Add Family Member
        </button>
      </div>

      {familyContacts.length > 0 ? (
        <div className="places-grid">
          {familyContacts.map((person, index) => (
            <div className="place-card emergency-card" key={person.id}>
              <h3>
                {person.name}
                {index === 0 && (
                  <span className="main-contact">Primary</span>
                )}
              </h3>
              <h3 className="family-member-name">{person.name}</h3>
              <p>Phone: {person.phone}</p>

              <button
                type="button"
                className="call-btn"
                onClick={() => callPerson(person.phone)}
              >
                Call Now
              </button>

              <button
                type="button"
                className="delete-btn"
                onClick={() => deleteFamilyMember(person.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-box">
          Add at least one family member to activate Emergency SOS.
        </div>
      )}

      <div className="result-grid">
        <EmergencyCard
          title="National Emergency"
          value="112"
          desc="All emergencies"
        />
        <EmergencyCard title="Ambulance" value="108" desc="Medical emergency" />
        <EmergencyCard title="Fire" value="101" desc="Fire emergency" />
        <EmergencyCard title="Police" value="100" desc="Police help" />
      </div>

      {locationLink && (
        <div className="result-box">
          <h3>Live Location Link</h3>
          <p>{locationLink}</p>
        </div>
      )}

      {message && (
        <div className="result-box">
          <h3>Generated SOS Message</h3>
          <p>{message}</p>
        </div>
      )}
    </div>
  );
}

function EmergencyCard({ title, value, desc }) {
  return (
    <div className="info-card emergency-card">
      <p>{title}</p>
      <h3>{value}</h3>
      <small>{desc}</small>
    </div>
  );
}

export default Emergency;