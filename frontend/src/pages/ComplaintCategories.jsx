function ComplaintCategories() {
  const categories = [
    {
      title: "Road Damage",
      description: "Report potholes, broken roads, unsafe streets, and damaged footpaths.",
      priority: "Medium",
      department: "Public Works Department",
    },
    {
      title: "Water Problem",
      description: "Report no water supply, leakage, contaminated water, or broken pipelines.",
      priority: "High",
      department: "Water Supply Department",
    },
    {
      title: "Garbage Issue",
      description: "Report uncollected garbage, dirty public places, and waste dumping.",
      priority: "Medium",
      department: "Municipal Corporation",
    },
    {
      title: "Street Light Issue",
      description: "Report non-working street lights, dark roads, and electrical pole problems.",
      priority: "High",
      department: "Electricity / Municipal Department",
    },
    {
      title: "Electricity Problem",
      description: "Report power cuts, damaged wires, transformer issues, and unsafe electrical faults.",
      priority: "High",
      department: "Electricity Board",
    },
    {
      title: "Drainage Problem",
      description: "Report blocked drains, sewage overflow, bad smell, and flooding issues.",
      priority: "High",
      department: "Drainage Department",
    },
    {
      title: "Traffic Issue",
      description: "Report traffic signal problems, road blockage, illegal parking, and accident-prone zones.",
      priority: "Medium",
      department: "Traffic Police",
    },
    {
      title: "Public Safety",
      description: "Report unsafe public areas, suspicious activity, broken public property, and security concerns.",
      priority: "High",
      department: "Police / Local Authority",
    },
  ];

  return (
    <div>
      <h1 className="section-title">Complaint Categories</h1>
      <p className="page-subtitle">
        Choose the correct issue category so the complaint can be routed to the right department.
      </p>

      <div className="grid">
        {categories.map((item, index) => (
          <div className="card" key={index}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p>
              <b>Priority:</b> {item.priority}
            </p>
            <p>
              <b>Department:</b> {item.department}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ComplaintCategories;