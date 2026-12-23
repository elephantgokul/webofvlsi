// js/scoring.js - Project-Based Points & Leaderboard Scoring Engine
// Department of VLSI Design and Technology, SIET
// This file contains structured project data, category definitions,
// and scoring logic for the VLSI Student Leaderboard.

(function (window) {
  'use strict';

  /* =========================================================================
     1. PROJECT CATEGORY DEFINITIONS & POINT VALUES
     ========================================================================= */
  var PROJECT_CATEGORIES = {
    'basic':        { label: 'Basic Academic',            points: 10, color: 'var(--ink-muted)' },
    'hardware':     { label: 'Hardware / Embedded',       points: 15, color: 'var(--warning)' },
    'fpga':         { label: 'FPGA Implementation',       points: 20, color: 'var(--success)' },
    'rtl':          { label: 'RTL / Verilog / SV',        points: 25, color: 'var(--ink-secondary)' },
    'verification': { label: 'Verification',              points: 25, color: 'var(--ink)' },
    'asic':         { label: 'ASIC / VLSI Design',        points: 30, color: 'var(--accent)' },
    'rtl-to-gdsii': { label: 'RTL-to-GDSII',             points: 40, color: 'var(--accent-hover)' },
    'silicon':      { label: 'Silicon / Real Hardware',   points: 45, color: 'var(--warning)' },
    'software':     { label: 'Software / Web / AI',       points: 10, color: 'var(--ink-muted)' }
  };

  var QUALITY_BONUSES = {
    'working-demo':    { label: 'Working Hardware/Demo',       points: 5 },
    'simulation':      { label: 'Simulation/Verification',     points: 5 },
    'github':          { label: 'GitHub/Source Code',           points: 3 },
    'documentation':   { label: 'Technical Documentation',     points: 3 },
    'presentation':    { label: 'Project Presentation/Demo',   points: 2 },
    'publication':     { label: 'Published Paper/Patent',      points: 10 }
  };

  var ACHIEVEMENT_POINTS = {
    'internship':   5,
    'workshop':     3,
    'hackathon':    8,
    'certification': 4,
    'paper':        10,
    'rank-holder':  10,
    'ncc':          5
  };

  /* =========================================================================
     2. STRUCTURED PROJECT DATA PER STUDENT (by public name)
     ========================================================================= */
  var STUDENT_PROJECTS = {
    // ---- Original 10 students ----
    'harini d': [
      { title: 'High-Speed AMBA AXI4 Interconnect for SoC', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Designed and implemented a High-Speed AMBA AXI4 Interconnect for SoC applications covering RTL design and complete ASIC physical design flow using Synopsys tools.' },
      { title: 'FPGA Implementation', category: 'fpga', bonuses: [], description: 'Digital Hardware Implementation with Altera (Intel) FPGA.' }
    ],
    'tharun m': [
      { title: '16-bit RISC Processor', category: 'rtl', bonuses: ['simulation'], description: 'Designed a 16-bit RISC Processor using Verilog HDL.' },
      { title: 'UART Controller', category: 'rtl', bonuses: ['simulation'], description: 'Implemented UART serial communication controller.' },
      { title: '6T SRAM Cell', category: 'asic', bonuses: [], description: 'Designed a 6-Transistor Static RAM memory cell.' }
    ],
    'nithikkannan j s': [
      { title: 'Custom IC Design using Cadence EDA Tools', category: 'asic', bonuses: ['simulation'], description: 'Custom IC Design Mastery using Cadence EDA Tools.' },
      { title: 'VLSI Layout Design', category: 'asic', bonuses: [], description: 'VLSI Layout Design with Chip Crafts.' }
    ],
    'suman': [
      { title: 'Cadence ASIC Design', category: 'asic', bonuses: [], description: 'ASIC Design project during 15-day Cadence Workshop.' }
    ],
    'anand k': [
      { title: 'RTL-to-Gate-Level Synthesis Flow', category: 'rtl', bonuses: ['simulation'], description: 'RTL translation, optimization, and technology mapping flow.' },
      { title: 'Static Timing Analysis', category: 'verification', bonuses: ['documentation'], description: 'Setup time, hold time, timing constraints, and timing violation analysis.' }
    ],
    'udhaya r': [
      { title: 'DDR Controller', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'DDR Memory Controller implemented through RTL-to-GDSII flow using Synopsys.' },
      { title: 'Mini RISC-V Processor', category: 'rtl', bonuses: ['simulation'], description: 'Mini RISC-V Processor Core design.' }
    ],
    'tharum r.m': [
      { title: 'NoC Router', category: 'rtl', bonuses: ['simulation'], description: 'Network-on-Chip Router design.' },
      { title: 'AMBA APB Controller', category: 'rtl', bonuses: ['simulation'], description: 'AMBA APB Bus Protocol Controller.' },
      { title: 'Systolic AI Accelerator', category: 'asic', bonuses: ['simulation'], description: 'AI Accelerator / Matrix Multiplication Processing Unit using systolic-array architecture.' },
      { title: 'Automotive ADAS Processing Unit', category: 'asic', bonuses: [], description: 'Automotive Advanced Driver Assistance System Processing Unit.' }
    ],
    'tharun r': [
      { title: 'Real-time Synopsys VLSI Architectures', category: 'rtl-to-gdsii', bonuses: ['simulation', 'presentation'], description: '3 real-time VLSI projects using Synopsys EDA tools.' },
      { title: 'Digital FPGA Hardware', category: 'fpga', bonuses: ['working-demo'], description: 'Digital Hardware Implementation using Altera (Intel) FPGAs.' }
    ],
    'kamalesh vk': [
      { title: 'IoT & Embedded VLSI RTL Subsystems', category: 'hardware', bonuses: [], description: 'IoT and Embedded VLSI RTL Subsystems development.' }
    ],
    'gokul p': [
      { title: '16-bit MAC Unit', category: 'rtl-to-gdsii', bonuses: ['simulation', 'documentation'], description: 'ASIC team project: Verilog RTL for 16x16 multiplier, 32-bit accumulator and 4-state Moore FSM. Synopsys VCS, SpyGlass, Design Compiler, IC Compiler II RTL-to-GDSII flow; 1 GHz clock target, zero DRC/LVS violations. Co-authored an IEEE-format paper (academic flow).' },
      { title: 'ECG Signal-Processing Accelerator (SKY130)', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Verilog RTL-to-GDSII flow on SKY130. Typical-corner setup WNS +2.731 ns, hold WNS +0.235 ns, TNS 0, zero DRC/LVS violations (academic flow).' },
      { title: 'Low-Power Pothole Detection Accelerator', category: 'asic', bonuses: ['simulation'], description: 'Verilog RTL hardware accelerator, low-power design and ASIC flow (academic flow).' },
      { title: 'Security-Aware NoC Router with Lightweight Error Detection', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Verilog RTL NoC router with lightweight error-detection logic, RTL-to-GDSII flow (academic flow).' }
    ],

    // ---- New 18 students ----
    'sankames vs': [
      { title: 'Digital Clock Simulation', category: 'basic', bonuses: ['simulation'], description: 'Designed and developed a digital clock system displaying hours, minutes, and seconds accurately.' }
    ],
    'v t raghul vasun': [
      { title: '8-bit ALU', category: 'rtl', bonuses: ['simulation'], description: 'Design an 8-bit Arithmetic Logic Unit capable of performing arithmetic and logical operations using synthesizable RTL.' },
      { title: 'Booth Multiplier', category: 'rtl', bonuses: ['simulation'], description: 'Design a signed Booth Multiplier for efficient binary multiplication.' },
      { title: 'TCAM', category: 'rtl', bonuses: ['simulation'], description: 'Ternary Content-Addressable Memory for parallel pattern matching.' }
    ],
    'kavya m': [
    ],
    'subhashini n': [
      { title: 'Low-Power Edge-AI Safety Monitoring SoC', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'RTL-to-GDSII Implementation of a Low-Power Edge-AI Safety Monitoring SoC for Real-Time Emergency Detection Using Synopsys ASIC Flow.' },
      { title: 'Edge-AI SoC for ADAS', category: 'asic', bonuses: [], description: 'Design and FPGA/ASIC Implementation of an Edge-AI SoC for Advanced Driver Assistance Systems (Group Project).' }
    ],
    'varsha v r': [
      { title: 'Adaptive Dynamic-Precision Sparse Neural Network Accelerator', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Designed a neural network accelerator utilizing dynamic precision scaling and sparsity techniques. Developed using Verilog HDL and the Synopsys RTL-to-GDSII ASIC design flow.' },
      { title: 'AMBA AXI4-Lite Master and Slave Interface', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Designed AMBA AXI4-Lite compliant Master and Slave interface. Synthesized through the Synopsys RTL-to-GDSII ASIC flow.' },
      { title: 'SPI Protocol Controller', category: 'silicon', bonuses: ['simulation', 'working-demo'], description: 'SPI controller using Verilog HDL. Completed ASIC implementation using the Tiny Tapeout flow, generating final GDSII chip layout and 3D visualization.' }
    ],
    'winston churchil': [
      { title: '3D Portfolio Website', category: 'software', bonuses: ['working-demo'], description: '3D interactive portfolio website.' },
      { title: 'AI Career Roadmap Generator', category: 'software', bonuses: ['working-demo'], description: 'AI-powered career roadmap generator web application.' }
    ],
    'k.r.nitin': [
      { title: '16-bit Multiply-Accumulate Unit', category: 'rtl-to-gdsii', bonuses: ['simulation', 'documentation'], description: 'RTL-to-GDSII Design and Physical Implementation of a 16-bit MAC unit using Synopsys ASIC Design Flow with Moore FSM control.' }
    ],
    'sakthishree d': [
      { title: '32-bit RISC-V Adaptive Precision Accelerator', category: 'asic', bonuses: ['simulation'], description: '32-bit RISC V BASED ADAPTIVE PRECISION ACCELERATOR using AMBA APB protocol.' },
      { title: 'Multi-GPU Architecture', category: 'asic', bonuses: ['simulation'], description: 'Multi-GPU Architecture with Predictive Task Migration and Fault-Tolerant Resource Management.' },
      { title: 'BIST Controller for ALU', category: 'verification', bonuses: ['simulation'], description: 'Build In Self Test Controller For ALU Verification.' },
      { title: 'Communication Protocols', category: 'rtl', bonuses: ['simulation'], description: 'UART, SPI, MAC, BOOTH MULTIPLIER communication protocols implementation.' }
    ],
    'kiruthika s': [
      { title: 'Fault Controller for Medical Devices', category: 'rtl', bonuses: ['simulation'], description: 'Safety-oriented controller to monitor critical system signals, detect faults, and automatically switch to safe state.' },
      { title: 'Booth Multiplier', category: 'rtl', bonuses: ['simulation'], description: 'RTL-based Booth multiplier for efficient signed binary multiplication.' },
      { title: 'SPI Protocol', category: 'rtl', bonuses: ['simulation'], description: 'RTL-based SPI communication interface for serial data transfer.' },
      { title: 'BIST – Built-In Self-Test', category: 'verification', bonuses: ['simulation'], description: 'BIST architecture for testing digital circuits using test-pattern generation and response analysis.' },
      { title: 'UART Communication', category: 'rtl', bonuses: ['simulation'], description: 'RTL-based UART transmitter and receiver for asynchronous serial communication.' },
      { title: 'AXI4-Lite Interface', category: 'rtl', bonuses: ['simulation'], description: 'AXI4-Lite interface for register-level read and write communication.' },
      { title: 'MAC Unit', category: 'rtl', bonuses: ['simulation'], description: 'Multiply-Accumulate unit for digital signal-processing applications.' },
      { title: 'CAN Protocol', category: 'rtl', bonuses: ['simulation'], description: 'CAN communication module for reliable communication between multiple ECUs.' },
      { title: 'Pipelined Digital Design', category: 'rtl', bonuses: ['simulation'], description: 'Pipelined digital architecture by dividing computation into multiple stages.' },
      { title: 'Timetable Management System (Tcl)', category: 'software', bonuses: ['working-demo'], description: 'Automated timetable management system using Tcl/Tk.' },
      { title: 'Attendance Management System (Perl)', category: 'software', bonuses: ['working-demo'], description: 'Automated attendance management system using Perl.' }
    ],
    'roobashri s': [
      { title: 'Reconfigurable Neuromorphic Processor', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Reconfigurable neuromorphic processor with dynamic synaptic adaptation for energy-efficient edge AI using Synopsys.' },
      { title: 'STM32F446RE PCB Controller Board', category: 'hardware', bonuses: ['working-demo', 'documentation'], description: 'Custom multilayer STM32F446RE controller PCB for 6-Axis Robotic Arm with CAN communication.' },
      { title: 'Smart 3S BMS with AI-Based SOC/SOH Estimation', category: 'hardware', bonuses: ['simulation'], description: 'Dual-MCU PCB for 3S Li-ion battery management with AI-based state estimation (Ongoing).' }
    ],
    'soorya velaa p': [
      { title: 'Booth Multiplier', category: 'rtl', bonuses: ['simulation'], description: 'Signed binary multiplication using Booth\'s algorithm.' },
      { title: 'Pipeline Design', category: 'rtl', bonuses: ['simulation'], description: 'Pipelined digital architecture design.' },
      { title: 'SPI Protocol', category: 'rtl', bonuses: ['simulation'], description: 'SPI serial communication interface.' },
      { title: 'MFCC Accelerator', category: 'asic', bonuses: ['simulation'], description: 'Mel-Frequency Cepstral Coefficients hardware accelerator.' }
    ],
    'sri vatsan p': [
      { title: 'AXI4-Stream Sparse Matrix Acceleration Engine', category: 'asic', bonuses: ['simulation'], description: 'Configurable Dynamic Memory-Aware AXI4-Stream Sparse Matrix Acceleration Engine with dual-bank ping-pong memory and adaptive clock gating.' },
      { title: 'DDR SDRAM Controller', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'DDR SDRAM controller using Verilog HDL and Synopsys ASIC design tools.' },
      { title: 'AXI Bus Protocol Controller', category: 'rtl', bonuses: ['simulation'], description: 'AXI-based bus protocol controller using SystemVerilog.' },
      { title: 'QoS-Aware AXI4 Interconnect', category: 'rtl', bonuses: ['simulation'], description: 'QoS-aware AXI4 interconnect with adaptive arbitration using SystemVerilog.' },
      { title: 'ECC-Based Self-Scrubbing SRAM Memory IP', category: 'asic', bonuses: ['simulation'], description: 'SRAM memory IP with ECC and self-scrubbing functionality.' }
    ],
    'pratheep d': [
      { title: 'Sparse Multi-Head Attention Accelerator for LLM Inference', category: 'rtl-to-gdsii', bonuses: ['simulation', 'documentation'], description: 'RTL-to-GDSII Implementation of a Sparse Multi-Head Attention Accelerator for Transformer-Based Large Language Model Inference Using Cadence Flow.' }
    ],
    'pugazhendhi s': [
      { title: 'RISC-V Processor with INT8 Systolic Array Accelerator', category: 'asic', bonuses: ['simulation'], description: 'RISC-V Processor with External Memory and INT8 Systolic Array Accelerator for Edge AI.' },
      { title: 'PPA Optimization of Hardware Accelerator', category: 'asic', bonuses: ['simulation', 'documentation'], description: 'PPA Optimization of a Hardware Accelerator for Real-Time Agricultural Drone Image Analysis.' },
      { title: 'Low Power 8-bit ALU', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Low Power 8-bit ALU – RTL-to-GDSII, 90nm process.' },
      { title: 'SPI Controller', category: 'rtl-to-gdsii', bonuses: ['simulation'], description: 'Serial Peripheral Interface Controller – RTL-to-GDSII, 90nm.' },
      { title: 'Traffic Flow Controller', category: 'rtl', bonuses: ['simulation'], description: 'Traffic Flow Controller using FSM / Digital Design.' },
      { title: '8:1 Multiplexer Layout', category: 'asic', bonuses: [], description: '8:1 Multiplexer - Schematic to Layout in CMOS / VLSI Layout.' }
    ],
    'mohammed ayman m': [
      { title: 'SEMIRESTORE-AI', category: 'software', bonuses: ['simulation', 'documentation'], description: 'AI-Based Restoration of Degraded Images for Semiconductor Inspection using Computer Vision and Deep Learning.' }
    ],
    's. thirumurugan': [
      { title: 'RISC-V CPU', category: 'rtl', bonuses: ['simulation'], description: 'Custom RISC-V processor RTL design with instruction execution and control logic.' },
      { title: 'Secure VPU', category: 'asic', bonuses: ['simulation'], description: 'Secure Vector Processing Unit with hardware security mechanisms.' },
      { title: '8-bit ALU', category: 'rtl', bonuses: ['simulation'], description: '8-bit Arithmetic Logic Unit with arithmetic and bitwise logic operations.' },
      { title: 'Booth Multiplier', category: 'rtl', bonuses: ['simulation'], description: 'Signed Booth Multiplier for efficient binary multiplication.' },
      { title: 'TCAM', category: 'rtl', bonuses: ['simulation'], description: 'Ternary Content-Addressable Memory for parallel pattern matching.' }
    ],
    'sanjeev gh': [
      { title: 'BatterySense X – ASIC', category: 'rtl-to-gdsii', bonuses: ['simulation', 'documentation', 'presentation'], description: 'Intelligent Battery Sensing & Health Monitoring ASIC. 91.94% core utilization, zero DRC violations, 0.0000 WNS after CTS optimization.' },
      { title: 'ECG Signal Power-Line Noise Removal', category: 'basic', bonuses: ['simulation'], description: 'MATLAB-based DSP project using notch filter.' },
      { title: 'SpaceEdgeX', category: 'basic', bonuses: ['documentation'], description: 'AI, edge computing, hardware acceleration, and space-based computing concept.' },
      { title: 'Embedded Systems Projects', category: 'hardware', bonuses: ['working-demo'], description: 'Multiple projects using Arduino, sensors, relays, and motors.' }
    ],
    'santhosh kumar s': [
      { title: 'EventLens AI – Selfie-Based Event Photo Finder', category: 'software', bonuses: ['working-demo', 'documentation'], description: 'AI-powered platform using FaceNet and facial recognition. Built with Next.js, FastAPI, PyTorch and OpenCV.' },
      { title: 'SGPA / CGPA Calculator Web App', category: 'software', bonuses: ['working-demo'], description: 'Student-focused web app for SGPA/CGPA calculation with login and saved history.' },
      { title: 'Health Buddy – AI-Driven Chatbot', category: 'software', bonuses: ['working-demo', 'publication'], description: 'AI chatbot for public health and disease awareness. Presented as paper at ICIES 2025.' }
    ]
  };

  /* =========================================================================
     3. ACHIEVEMENT COUNTING FROM TEXT
     ========================================================================= */
  function countAchievements(achievementText) {
    var text = String(achievementText || '').toLowerCase();
    var counts = {};
    var total = 0;

    // Count internships
    var internshipMatches = text.match(/internship/gi);
    var internshipNames = text.match(/(chip crafts?|career ladder|enthu|manfree|embuzz|mojo tech|maven silicon|sm ai)/gi);
    var internshipCount = internshipNames ? internshipNames.length : (internshipMatches ? internshipMatches.length : 0);
    if (internshipCount > 0) { counts.internships = internshipCount; total += internshipCount * ACHIEVEMENT_POINTS.internship; }

    // Count workshops
    var workshopMatches = text.match(/workshop/gi);
    var workshopCount = workshopMatches ? workshopMatches.length : 0;
    if (workshopCount > 0) { counts.workshops = workshopCount; total += workshopCount * ACHIEVEMENT_POINTS.workshop; }

    // Count hackathons
    var hackathonMatches = text.match(/hackathon/gi);
    var hackathonCount = hackathonMatches ? hackathonMatches.length : 0;
    if (hackathonCount > 0) { counts.hackathons = hackathonCount; total += hackathonCount * ACHIEVEMENT_POINTS.hackathon; }

    // Count certifications
    var certMatches = text.match(/certif/gi);
    var certCount = certMatches ? certMatches.length : 0;
    if (certCount > 0) { counts.certifications = certCount; total += certCount * ACHIEVEMENT_POINTS.certification; }

    // Count papers/publications
    var paperMatches = text.match(/paper|publication|published|icies/gi);
    var paperCount = paperMatches ? Math.min(paperMatches.length, 3) : 0;
    if (paperCount > 0) { counts.papers = paperCount; total += paperCount * ACHIEVEMENT_POINTS.paper; }

    // Rank holder
    if (/rank holder|rank 1|first rank|1st rank/i.test(text)) {
      counts.rankHolder = 1; total += ACHIEVEMENT_POINTS['rank-holder'];
    }

    // NCC
    if (/ncc/i.test(text)) {
      counts.ncc = 1; total += ACHIEVEMENT_POINTS.ncc;
    }

    return { counts: counts, total: total };
  }

  /* =========================================================================
     4. PROJECT SCORE CALCULATION
     ========================================================================= */
  function isSubstantialProject(project) {
    if (project.projectLevel === 'major') return true;
    if (project.projectLevel === 'small') return false;

    var title = (project.title || "").trim().toLowerCase();
    var desc = (project.description || "").trim().toLowerCase();
    var text = title + " " + desc;

    // 1. Explicitly basic / mini projects
    var basicTitles = [
      'traffic light', 'traffic flow', 'calculator', 'digital clock',
      'half adder', 'full adder', 'simple counter', 'basic led', 'led controller',
      'arduino', 'basic sensor', 'multiplexer', 'mux', 'decoder',
      'basic alu', '8-bit alu', 'low power 8-bit alu', 'practice', 'mini '
    ];

    for (var i = 0; i < basicTitles.length; i++) {
      if (title.indexOf(basicTitles[i]) !== -1) {
        // Exception: Full ASIC physical design tapeout might justify it
        if (text.indexOf('rtl-to-gdsii') !== -1 || text.indexOf('tapeout') !== -1) return true;
        return false;
      }
    }

    // 2. Assess complexity via scoring
    var complexity = 0;
    
    // Architectural scale
    if (/(soc|processor|cpu|accelerator|interconnect|router|controller board|bms|adas|neuromorphic|gpu|axi4|systolic|risc-v|processing unit|pcb)/.test(text)) complexity += 3;
    if (/(system|platform|management system|robot|drone|iot|web application|web app|portal|chatbot)/.test(text)) complexity += 2;
    
    // Implementation depth
    if (/(rtl-to-gdsii|asic design flow|asic physical design|tapeout|synopsys|cadence|eda tools|custom ic|full-stack|deployed)/.test(text)) complexity += 3;
    if (/(fpga|altera|xilinx|hardware implementation)/.test(text)) complexity += 2;

    // Advanced tech / Research
    if (/(ai|machine learning|deep learning|computer vision|sparse|dynamic precision|fault-tolerant|predictive)/.test(text)) complexity += 2;

    // 3. Check for isolated / standard academic modules
    var isolatedRegex = /^(uart( communication| controller)?|spi( protocol| controller)?|can( protocol)?|i2c|booth multiplier|multiplier|tcam|mac unit|axi4-lite interface|bist(\s*–\s*built-in self-test)?|sram cell|pipeline(d digital)? design)$/i;
    
    if (isolatedRegex.test(title)) {
      // It's a standard isolated module. To be substantial, it must have deep implementation (like ASIC flow) or complex architecture context
      if (complexity >= 3 || project.category === 'rtl-to-gdsii' || project.category === 'silicon') {
        return true;
      }
      return false;
    }

    // Very short descriptions for non-complex projects usually imply minor work
    var wordCount = desc.split(/\s+/).length;
    if (complexity < 2 && wordCount < 8) return false;

    // Default to true for anything else to avoid penalizing unique but undocumented major projects
    return true;
  }

  function calculateProjectScore(project) {
    var cat = PROJECT_CATEGORIES[project.category] || PROJECT_CATEGORIES['basic'];
    
    if (!isSubstantialProject(project)) {
      return {
        basePoints: 0,
        bonusPoints: 0,
        totalPoints: 0,
        categoryLabel: cat.label + ' (Small Project)',
        categoryColor: '#9ca3af', // Grayed out for small projects
        bonusDetails: []
      };
    }

    var basePoints = cat.points;
    var bonusPoints = 0;
    var bonusDetails = [];

    (project.bonuses || []).forEach(function(bonusKey) {
      var bonus = QUALITY_BONUSES[bonusKey];
      if (bonus) {
        bonusPoints += bonus.points;
        bonusDetails.push({ key: bonusKey, label: bonus.label, points: bonus.points });
      }
    });

    return {
      basePoints: basePoints,
      bonusPoints: bonusPoints,
      totalPoints: basePoints + bonusPoints,
      categoryLabel: cat.label,
      categoryColor: cat.color,
      bonusDetails: bonusDetails
    };
  }

  /* =========================================================================
     5. FULL STUDENT SCORING
     ========================================================================= */
  function computeStudentScore(student) {
    var studentKey = String(student.name || '').trim().toLowerCase();
    var projects = STUDENT_PROJECTS[studentKey] || [];
    var projectScores = [];
    var totalProjectPoints = 0;
    var advancedProjectCount = 0;

    projects.forEach(function(proj) {
      var score = calculateProjectScore(proj);
      projectScores.push({
        title: proj.title,
        category: proj.category,
        categoryLabel: score.categoryLabel,
        categoryColor: score.categoryColor,
        description: proj.description || '',
        basePoints: score.basePoints,
        bonusPoints: score.bonusPoints,
        bonusDetails: score.bonusDetails,
        totalPoints: score.totalPoints
      });
      totalProjectPoints += score.totalPoints;

      // Count advanced projects (ASIC, RTL-to-GDSII, Silicon)
      if (['asic', 'rtl-to-gdsii', 'silicon'].indexOf(proj.category) !== -1) {
        advancedProjectCount++;
      }
    });

    // Achievement points
    var achievementData = countAchievements(student.achievement);

    return {
      projects: projectScores,
      projectCount: projects.length,
      advancedProjectCount: advancedProjectCount,
      totalProjectPoints: totalProjectPoints,
      achievementPoints: achievementData.total,
      achievementCounts: achievementData.counts,
      totalPoints: totalProjectPoints + achievementData.total
    };
  }

  /* =========================================================================
     6. LEADERBOARD GENERATION
     ========================================================================= */
  function generateLeaderboard(students) {
    var scored = students.map(function(student) {
      var scoring = computeStudentScore(student);
      return Object.assign({}, student, {
        scoring: scoring,
        totalPoints: scoring.totalPoints,
        projectCount: scoring.projectCount,
        advancedProjectCount: scoring.advancedProjectCount
      });
    });

    // Sort: total points desc → advanced projects desc → project count desc → name asc
    scored.sort(function(a, b) {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.advancedProjectCount !== a.advancedProjectCount) return b.advancedProjectCount - a.advancedProjectCount;
      if (b.projectCount !== a.projectCount) return b.projectCount - a.projectCount;
      return (a.name || '').localeCompare(b.name || '');
    });

    // Assign ranks (handle ties)
    var currentRank = 1;
    scored.forEach(function(s, i) {
      if (i > 0 && s.totalPoints === scored[i - 1].totalPoints &&
          s.advancedProjectCount === scored[i - 1].advancedProjectCount &&
          s.projectCount === scored[i - 1].projectCount) {
        s.rank = scored[i - 1].rank;
      } else {
        s.rank = currentRank;
      }
      currentRank = i + 2;
    });

    return scored;
  }

  /* =========================================================================
     7. EXPORTS
     ========================================================================= */
  window.PROJECT_CATEGORIES = PROJECT_CATEGORIES;
  window.QUALITY_BONUSES = QUALITY_BONUSES;
  window.STUDENT_PROJECTS = STUDENT_PROJECTS;
  window.computeStudentScore = computeStudentScore;
  window.generateLeaderboard = generateLeaderboard;
  window.calculateProjectScore = calculateProjectScore;

})(typeof window !== 'undefined' ? window : this);
