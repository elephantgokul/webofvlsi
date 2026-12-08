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
      researchInterests: ["VLSI Design", "Embedded Systems", "Signal Processing"],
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
        name: "Mrs. P. Priscillasophia",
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
        name: "Mrs. R. Vasanthi",
        designation: "Assistant Professor",
        qualification: "M.E.",
        department: "EE – VLSI Design and Technology",
        specialization: "VLSI Design and Technology",
        email: null,
        orcid: "",
        image: "vasanthi.jpg",
        photoUrl: "vasanthi.jpg"
      }
    ],
    students: [
      {
        id: "Gokul P",
        name: "Gokul P",
        programme: "B.E. ECE (VLSI Design and Technology), SIET, Coimbatore",
        year: "III Year",
        batch: "2024 - 2028",
        achievementTitle: "Lead Maintainer · VLSI Portal | Verilog RTL, Synopsys ASIC Flow & RTL-to-GDSII",
        achievement: [
          "- Code to Chip: RTL-to-GDSII using Synopsys Tools (5-day workshop, VLSIMINDS, Bangalore)",
          "- Semiconductor & Manufacturing workshop, IIT Tirupati (Sep 2026)",
          "- Semiconductor & Manufacturing workshop, IIT Madras (Apr 2025)",
          "- Attended SEMICON 2026"
        ].join("\n"),
        description: [
          "Role: Lead maintainer of the VLSI department website (Batch 2024-2028, expected graduation 2028).",
          "",
          "Third-year ECE student specializing in VLSI Design and Technology, with hands-on academic experience in Verilog RTL design, FSM-based datapaths, functional simulation, RTL lint/CDC checks, synthesis, static timing analysis and physical implementation. Interests: low-power digital IC design, computer architecture, ASIC architecture, hardware accelerators.",
          "",
          "Skills:",
          "- RTL & Verification: Verilog HDL, FSM and datapath design, Synopsys VCS, SpyGlass (RTL lint / CDC), ModelSim",
          "- ASIC Implementation: Synopsys Design Compiler, IC Compiler II; synthesis, floorplanning, placement, CTS, routing",
          "- Design Analysis: STA (setup/hold, WNS/TNS), DRC/LVS, RTL-to-GDSII flow",
          "- Other: Proteus, PCB design; HTML, CSS, JavaScript, React, Tailwind CSS, Node.js, MongoDB",
          "",
          "Training and publications: Completed training courses in VLSI Layout Design (Chip Crafts), PCB Design & Fabrication (Enthu-EdTech), and Arduino GPIO (Embuzz); co-authored an IEEE-format manuscript (16-bit MAC Unit ASIC flow, unpublished)."
        ].join("\n"),
        projectsOverview: [
          "16-bit MAC Unit, ECG Signal-Processing Accelerator (SKY130), Low-Power Pothole Detection Accelerator, Security-Aware NoC Router",
          "",
          "- 16-bit MAC Unit (ASIC team project): Verilog RTL for 16x16 multiplier, 32-bit accumulator and 4-state Moore FSM. Synopsys VCS, SpyGlass, Design Compiler, IC Compiler II RTL-to-GDSII flow; 1 GHz clock target, zero DRC/LVS violations. Co-authored an IEEE-format paper.",
          "- ECG Signal-Processing Accelerator (SKY130): Verilog RTL-to-GDSII flow. Typical-corner setup WNS +2.731 ns, hold WNS +0.235 ns, TNS 0, zero DRC/LVS violations.",
          "- Low-Power Pothole Detection Accelerator: Verilog RTL hardware accelerator, low-power design and ASIC flow.",
          "- Security-Aware NoC Router with Lightweight Error Detection: Verilog RTL NoC router with lightweight error-detection logic, RTL-to-GDSII flow.",
          "",
          "Note: Results are from academic flows; no fabricated silicon is claimed."
        ].join("\n"),
        image: "gokul.jpg",
        photoUrl: "assets/images/students/gokul.jpg",
        linkedin: "https://www.linkedin.com/in/gokul-p-19a214339",
        github: "https://github.com/elephantgokul"
      }
    ]
  };

  window.DEPT_FALLBACK_DATA = FALLBACK_DATA;
})(typeof window !== 'undefined' ? window : this);
