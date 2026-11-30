// data/fallback-data.js - Authoritative static fallback data for SIET VLSI website
// Used strictly as a fallback when Supabase connection fails.

(function (window) {
  'use strict';

  var FALLBACK_DATA = {
    hod: {
      id: 1,
      name: "Dr. P. Dhilipkumar",
      designation: "Associate Professor & Head",
      qualification: "M.E., Ph.D.",
      department: "Department of Electronics Engineering (VLSI Design and Technology)",
      message: "Welcome to the Department of Electronics Engineering (VLSI Design and Technology) at Sri Shakthi Institute of Engineering and Technology. Established in 2024, our department is committed to building strong fundamentals in digital electronics, semiconductor devices, VLSI architecture, RTL design, verification, and physical design.",
      contact: "dhilipkumarece@siet.ac.in",
      phone: "+91 96295 61731",
      researchInterests: ["VLSI Design", "Embedded Systems", "Semiconductor Design"],
      photoUrl: "dhilipkumar.jpg",
      image: "dhilipkumar.jpg"
    },
    faculty: [
      {
        id: 1,
        name: "Dr. P. Dhilipkumar",
        designation: "Associate Professor & Head",
        qualification: "M.E., Ph.D.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: "dhilipkumarece@siet.ac.in",
        orcid: "",
        image: "dhilipkumar.jpg",
        photoUrl: "dhilipkumar.jpg"
      },
      {
        id: 2,
        name: "Mrs. T. Renita Pearlin",
        designation: "Assistant Professor",
        qualification: "M.E.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: "Trenitacdc@siet.ac.in",
        orcid: "",
        image: "renita.jpg",
        photoUrl: "renita.jpg"
      },
      {
        id: 3,
        name: "Mrs. Priscilla Sophia",
        designation: "Assistant Professor",
        qualification: "M.E.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: null,
        orcid: "",
        image: "priscillasophia.jpg",
        photoUrl: "priscillasophia.jpg"
      },
      {
        id: 4,
        name: "Mrs. C. Prema",
        designation: "Assistant Professor",
        qualification: "M.E., Ph.D.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: null,
        orcid: "",
        image: "prema.jpg",
        photoUrl: "prema.jpg"
      },
      {
        id: 5,
        name: "Mrs. Vasanthi",
        designation: "Assistant Professor",
        qualification: "M.E.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: null,
        orcid: "",
        image: "vasanthi.jpg",
        photoUrl: "vasanthi.jpg"
      }
    ]
  };

  window.DEPT_FALLBACK_DATA = FALLBACK_DATA;
})(typeof window !== 'undefined' ? window : this);
