/**
 * SocietySync - Multi-Society Nagpur Database Configuration
 */

(function (global) {
  'use strict';

  const SocietyData = {
    activeSocietyKey: 'vardhaman',
    
    societies: {
      vardhaman: {
        metadata: {
          societyName: "Vardhaman Heights RWA",
          location: "Wardha Road, Nagpur, Maharashtra, India",
          pincode: "440015",
          totalFlats: 20
        },

        // 1. Resident Directory (A-101 to A-205, B-101 to B-205)
        residents: [
          { flat: "A-101", name: "Rajesh Sharma", role: "Owner", phone: "+91 98230 12345", email: "rajesh.sharma@gmail.com", members: 4, vehicle: "MH-31-AB-1234", occupancyStatus: "Occupied" },
          { flat: "A-102", name: "Priya Patel", role: "Tenant", phone: "+91 98230 23456", email: "priya.patel@yahoo.com", members: 2, vehicle: "MH-31-CD-5678", occupancyStatus: "Occupied" },
          { flat: "A-103", name: "Amit Deshmukh", role: "Owner", phone: "+91 98230 34567", email: "amit.desh@rediffmail.com", members: 5, vehicle: "MH-31-EF-9012", occupancyStatus: "Occupied" },
          { flat: "A-104", name: "Sneha Kulkarni", role: "Tenant", phone: "+91 98230 45678", email: "sneha.k@gmail.com", members: 3, vehicle: "MH-31-GH-3456", occupancyStatus: "Occupied" },
          { flat: "A-105", name: "Vikram Joshi", role: "Owner", phone: "+91 98230 56789", email: "vikram.joshi@outlook.com", members: 4, vehicle: "MH-31-IJ-7890", occupancyStatus: "Occupied" },
          { flat: "A-201", name: "Sunita Verma", role: "Owner", phone: "+91 98230 67890", email: "sunita.verma@gmail.com", members: 3, vehicle: "MH-31-KL-1234", occupancyStatus: "Occupied" },
          { flat: "A-202", name: "Ramesh Gond", role: "Tenant", phone: "+91 98230 78901", email: "ramesh.gond@gmail.com", members: 2, vehicle: "MH-31-MN-5678", occupancyStatus: "Occupied" },
          { flat: "A-203", name: "Anil Mahajan", role: "Owner", phone: "+91 98230 89012", email: "anil.mahajan@yahoo.com", members: 6, vehicle: "MH-31-OP-9012", occupancyStatus: "Occupied" },
          { flat: "A-204", name: "Meena Rao", role: "Tenant", phone: "+91 98230 90123", email: "meena.rao@outlook.com", members: 3, vehicle: "MH-31-QR-3456", occupancyStatus: "Occupied" },
          { flat: "A-205", name: "Sanjay Dubey", role: "Owner", phone: "+91 98230 01234", email: "sanjay.dubey@gmail.com", members: 5, vehicle: "MH-31-ST-7890", occupancyStatus: "Occupied" },
          { flat: "B-101", name: "Devendra Vyas", role: "Owner", phone: "+91 99230 11111", email: "devendra.vyas@gmail.com", members: 4, vehicle: "MH-31-UV-1111", occupancyStatus: "Occupied" },
          { flat: "B-102", name: "Shalini Mishra", role: "Owner", phone: "+91 99230 22222", email: "shalini.m@yahoo.com", members: 3, vehicle: "MH-31-WX-2222", occupancyStatus: "Occupied" },
          { flat: "B-103", name: "Harish Raut", role: "Tenant", phone: "+91 99230 33333", email: "harish.raut@gmail.com", members: 2, vehicle: "MH-31-YZ-3333", occupancyStatus: "Occupied" },
          { flat: "B-104", name: "Neha Gawande", role: "Owner", phone: "+91 99230 44444", email: "neha.gawande@gmail.com", members: 4, vehicle: "MH-31-AA-4444", occupancyStatus: "Occupied" },
          { flat: "B-105", name: "Ashish Tiwari", role: "Tenant", phone: "+91 99230 55555", email: "ashish.t@outlook.com", members: 3, vehicle: "MH-31-BB-5555", occupancyStatus: "Occupied" },
          { flat: "B-201", name: "Nitin Gokhale", role: "Owner", phone: "+91 99230 66666", email: "nitin.gokhale@gmail.com", members: 5, vehicle: "MH-31-CC-6666", occupancyStatus: "Occupied" },
          { flat: "B-202", name: "Kavita Borkar", role: "Tenant", phone: "+91 99230 77777", email: "kavita.b@yahoo.com", members: 2, vehicle: "MH-31-DD-7777", occupancyStatus: "Occupied" },
          { flat: "B-203", name: "Manoj Wankhede", role: "Owner", phone: "+91 99230 88888", email: "manoj.wankhede@gmail.com", members: 4, vehicle: "MH-31-EE-8888", occupancyStatus: "Occupied", dues: 4500 },
          { flat: "B-204", name: "Pooja Agrawal", role: "Tenant", phone: "+91 99230 99999", email: "pooja.a@gmail.com", members: 3, vehicle: "MH-31-FF-9999", occupancyStatus: "Occupied" },
          { flat: "B-205", name: "Sandeep Chawla", role: "Owner", phone: "+91 99230 00000", email: "sandeep.c@gmail.com", members: 4, vehicle: "MH-31-GG-0000", occupancyStatus: "Occupied" }
        ],

        // 2. Water Tanker Delivery Logs (with fraud/alert flags)
        waterTankers: [
          {
            id: "WT-2026-001",
            date: "2026-05-28",
            supplier: "Orange City Tankers",
            capacity: 10000,
            timestamp: "09:15 AM",
            duration: 35,
            actualVolume: 9800,
            flowRate: 280,
            status: "Normal",
            notes: "Timely delivery, correct pressure.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-2026-002",
            date: "2026-05-29",
            supplier: "Ambika Water Supply",
            capacity: 5000,
            timestamp: "02:30 PM",
            duration: 18,
            actualVolume: 4900,
            flowRate: 272,
            status: "Normal",
            notes: "Unloaded quickly, verified by guard.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-2026-003",
            date: "2026-05-30",
            supplier: "Orange City Tankers",
            capacity: 10000,
            timestamp: "07:45 PM",
            duration: 5,
            actualVolume: 1200,
            flowRate: 240,
            status: "Flagged",
            notes: "Left premises in 5 minutes. Gate log shows short stay.",
            flagged: true,
            flagReason: "Short Decanting Duration (Potential Invoice Padding / Ghost Delivery)"
          },
          {
            id: "WT-2026-004",
            date: "2026-05-31",
            supplier: "Narmada Water Supply",
            capacity: 12000,
            timestamp: "11:00 AM",
            duration: 45,
            actualVolume: 11900,
            flowRate: 264,
            status: "Normal",
            notes: "Full tank received.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-2026-005",
            date: "2026-06-01",
            supplier: "Ambika Water Supply",
            capacity: 5000,
            timestamp: "02:15 AM",
            duration: 22,
            actualVolume: 4800,
            flowRate: 218,
            status: "Flagged",
            notes: "Arrived past RWA operating hours (10 PM - 6 AM restriction).",
            flagged: true,
            flagReason: "Unscheduled Delivery Hours (Security Violation)"
          },
          {
            id: "WT-2026-006",
            date: "2026-06-01",
            supplier: "Orange City Tankers",
            capacity: 10000,
            timestamp: "11:45 AM",
            duration: 40,
            actualVolume: 7200,
            flowRate: 180,
            status: "Flagged",
            notes: "Digital flow meter registered 28% shortage. Driver claimed tank leak.",
            flagged: true,
            flagReason: "Shortage Alert (> 20% Volume Deficit)"
          },
          {
            id: "WT-2026-007",
            date: "2026-06-02",
            supplier: "Narmada Water Supply",
            capacity: 10000,
            timestamp: "04:30 PM",
            duration: 38,
            actualVolume: 9900,
            flowRate: 260,
            status: "Normal",
            notes: "RWA supervisor checked seals before unloading.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-2026-008",
            date: "2026-06-03",
            supplier: "Orange City Tankers",
            capacity: 10000,
            timestamp: "08:00 AM",
            duration: 95,
            actualVolume: 9700,
            flowRate: 102,
            status: "Flagged",
            notes: "Decanting took 1.5+ hours. Suspected diesel generator/pump failure on tanker.",
            flagged: true,
            flagReason: "Excessive Decanting Time (Potential Tanker Malfunction)"
          }
        ],

        // 3. Diesel Generator Consumption Logs
        dieselLogs: [
          {
            id: "DG-2026-01",
            date: "2026-05-25",
            type: "Purchase",
            quantity: 200,
            runningHours: 0,
            cost: 18400,
            consumptionRate: null,
            notes: "Procured from Indian Oil Petrol Pump, Wardha Road. Invoice #IOC-8821.",
            validated: true,
            validatedBy: "Ramesh Gokhale (Treasurer)",
            validationDate: "2026-05-25"
          },
          {
            id: "DG-2026-02",
            date: "2026-05-27",
            type: "Consumption",
            quantity: 42,
            runningHours: 6.0,
            cost: 0,
            consumptionRate: 7.0,
            notes: "Power outage from 2:00 PM to 8:00 PM due to local substation maintenance.",
            validated: true,
            validatedBy: "Ramesh Gokhale (Treasurer)",
            validationDate: "2026-05-28"
          },
          {
            id: "DG-2026-03",
            date: "2026-05-29",
            type: "Consumption",
            quantity: 28,
            runningHours: 4.0,
            cost: 0,
            consumptionRate: 7.0,
            notes: "Evening power cut caused by thunderstorm.",
            validated: true,
            validatedBy: "Ramesh Gokhale (Treasurer)",
            validationDate: "2026-05-30"
          },
          {
            id: "DG-2026-04",
            date: "2026-06-01",
            type: "Consumption",
            quantity: 65,
            runningHours: 5.5,
            cost: 0,
            consumptionRate: 11.8,
            notes: "Night backup. Log book reports 5.5 hours but fuel gauge indicates 65L consumed. High load or possible fuel siphoning.",
            validated: false,
            validatedBy: "",
            validationDate: "",
            status: "Flagged (Abnormal Consumption Rate)"
          },
          {
            id: "DG-2026-05",
            date: "2026-06-02",
            type: "Purchase",
            quantity: 150,
            runningHours: 0,
            cost: 13800,
            consumptionRate: null,
            notes: "Refilled generator buffer tank. Invoice #IOC-9011.",
            validated: false,
            validatedBy: "",
            validationDate: "",
            status: "Pending Validation"
          }
        ],

        // 4. Trust Directory
        trustDirectory: [
          {
            id: "TD-PL-01",
            category: "Plumber",
            name: "Ramesh Kumar",
            phone: "+91 91234 56789",
            availability: "09:00 AM - 06:00 PM",
            rating: 4.5,
            reviews: [
              { reviewer: "Rajesh (A-101)", rating: 5, comment: "Fixed bathroom flush leaks instantly. Clean work." },
              { reviewer: "Sneha (A-104)", rating: 4, comment: "Punctual and reliable plumber." }
            ]
          },
          {
            id: "TD-PL-02",
            category: "Plumber",
            name: "Sanjay Patil",
            phone: "+91 92234 56789",
            availability: "10:00 AM - 07:00 PM",
            rating: 3.8,
            reviews: [
              { reviewer: "Amit (A-103)", rating: 4, comment: "Reasonable rates. Resolved blockage." },
              { reviewer: "Priya (A-102)", rating: 3, comment: "A bit slow, arrived 45 minutes late." }
            ]
          },
          {
            id: "TD-EL-01",
            category: "Electrician",
            name: "Vinod Gawande",
            phone: "+91 93234 56789",
            availability: "08:00 AM - 08:00 PM",
            rating: 4.8,
            reviews: [
              { reviewer: "Vikram (A-105)", rating: 5, comment: "Excellent work setting up my home inverter. Very knowledgeable." },
              { reviewer: "Neha (B-104)", rating: 4.5, comment: "Quickly fixed the tripped DB board." }
            ]
          },
          {
            id: "TD-EL-02",
            category: "Electrician",
            name: "Anil Meshram",
            phone: "+91 94234 56789",
            availability: "09:00 AM - 07:00 PM",
            rating: 4.2,
            reviews: [
              { reviewer: "Harish (B-103)", rating: 4, comment: "Replaced burnt switches in kitchen. Good service." }
            ]
          },
          {
            id: "TD-DH-01",
            category: "Domestic Helper",
            name: "Asha Bai (Cleaning)",
            phone: "+91 95234 56789",
            availability: "06:00 AM - 11:00 AM",
            rating: 4.7,
            reviews: [
              { reviewer: "Shalini (B-102)", rating: 5, comment: "Extremely tidy, clean habits, and never takes unplanned leaves." },
              { reviewer: "Sanjay (A-205)", rating: 4.5, comment: "Very trustworthy helper." }
            ]
          },
          {
            id: "TD-DH-02",
            category: "Domestic Helper",
            name: "Lata Shinde (Cook)",
            phone: "+91 96234 56789",
            availability: "07:00 AM - 02:00 PM, 06:00 PM - 09:00 PM",
            rating: 4.6,
            reviews: [
              { reviewer: "Anil (A-203)", rating: 5, comment: "Makes excellent Vidarbha-style Saoji food, plus regular home food." },
              { reviewer: "Manoj (B-203)", rating: 4, comment: "Punctual cook, adjusts spice level on request." }
            ]
          },
          {
            id: "TD-CP-01",
            category: "Carpenter",
            name: "Santosh Sutar",
            phone: "+91 98234 56789",
            availability: "10:00 AM - 06:00 PM",
            rating: 4.3,
            reviews: [
              { reviewer: "Sandeep (B-205)", rating: 4.5, comment: "Polished and repaired our dining table set. Skillful craftsman." }
            ]
          }
        ],

        // 5. Rules
        rules: [
          { id: "R1", title: "Working Hours", content: "Domestic helpers and service providers are allowed inside the society only between 6:00 AM and 9:30 PM." },
          { id: "R2", title: "Police Verification", content: "All long-term maids, cooks, and helpers must have a valid police verification document submitted to the RWA office." },
          { id: "R3", title: "Gate Entry & Passes", content: "Service providers must check-in at the gate using the SocietySync QR Code or obtain a physical security pass." },
          { id: "R4", title: "Garbage Segregation", content: "Helpers must dump segregated waste (Wet vs Dry) in the designated wing dustbins between 7:00 AM and 9:00 AM." },
          { id: "R5", title: "Permissible Noise Hours", content: "Drilling or heavy carpentry/plumbing maintenance is strictly prohibited before 10:00 AM, between 1:00 PM - 4:00 PM, and after 7:00 PM. No heavy work allowed on Sundays." }
        ],

        // 6. Helper Attendance
        helperAttendance: [
          { id: "HA-001", name: "Asha Bai", role: "Domestic Helper (Cleaning)", flat: "B-102", checkIn: "06:15 AM", checkOut: "09:00 AM", status: "Checked Out", dpdpConsent: true },
          { id: "HA-002", name: "Lata Shinde", role: "Domestic Helper (Cook)", flat: "A-203", checkIn: "07:30 AM", checkOut: "—", status: "Present (Active)", dpdpConsent: true },
          { id: "HA-003", name: "Santosh Sutar", role: "Carpenter", flat: "B-205", checkIn: "10:15 AM", checkOut: "12:30 PM", status: "Checked Out", dpdpConsent: true },
          { id: "HA-004", name: "Vinod Gawande", role: "Electrician", flat: "A-105", checkIn: "08:30 AM", checkOut: "09:45 AM", status: "Checked Out", dpdpConsent: true }
        ],

        // 7. Helper Logs
        helperLogs: [
          { id: "HL-01", helperId: "TD-DH-01", name: "Asha Bai", role: "Cleaning", date: "2026-06-03", checkIn: "06:15 AM", checkOut: "10:30 AM", status: "Present" },
          { id: "HL-02", helperId: "TD-DH-02", name: "Lata Shinde", role: "Cook", date: "2026-06-03", checkIn: "07:30 AM", checkOut: "01:45 PM", status: "Present" },
          { id: "HL-03", helperId: "TD-DH-01", name: "Asha Bai", role: "Cleaning", date: "2026-06-02", checkIn: "06:05 AM", checkOut: "10:45 AM", status: "Present" },
          { id: "HL-04", helperId: "TD-DH-02", name: "Lata Shinde", role: "Cook", date: "2026-06-02", checkIn: "07:15 AM", checkOut: "02:00 PM", status: "Present" },
          { id: "HL-05", helperId: "TD-DH-01", name: "Asha Bai", role: "Cleaning", date: "2026-06-01", checkIn: "06:20 AM", checkOut: "10:15 AM", status: "Present" }
        ],

        // 8. Defaulters
        defaulters: [
          { flat: "A-102", name: "Priya Patel", dueAmount: 5000, paid: false, alertSent: false },
          { flat: "A-204", name: "Meena Rao", dueAmount: 7500, paid: false, alertSent: false },
          { flat: "B-103", name: "Harish Raut", dueAmount: 4500, paid: false, alertSent: false },
          { flat: "B-202", name: "Kavita Borkar", dueAmount: 6000, paid: false, alertSent: false },
          { flat: "B-203", name: "Manoj Wankhede", dueAmount: 4500, paid: false, alertSent: false }
        ],

        // 9. Config
        rulesConfig: {
          minTankerDuration: 30,
          minTankerDecantMinutes: 30,
          shortageRatio: 0.20,
          maxAllowedWaterShortagePercent: 20,
          safeHoursStart: "06:00",
          safeDeliveryStartHour: 6,
          safeHoursEnd: "22:00",
          safeDeliveryEndHour: 22,
          generatorFuelRateCap: 10.0,
          maxDgFuelRateLhr: 10.0
        },

        // 10. Vendor comparative audits (price, shortages, violations)
        vendorAudits: [
          { name: "Orange City Tankers", pricePerTanker: 1200, shortages: "2,800 L (3 Deliveries)", violations: 2, status: "Under Review" },
          { name: "Ambika Water Supply", pricePerTanker: 800, shortages: "100 L (1 Delivery)", violations: 1, status: "Preferred" },
          { name: "Narmada Water Supply", pricePerTanker: 1500, shortages: "100 L (0 Deliveries)", violations: 0, status: "Preferred" }
        ],

        // 11. Treasury Accounts & Reserves
        treasuryReserves: {
          cashInHand: 15420,
          bankBalance: 245000,
          totalReserves: 260420
        },

        // 12. Fixed Deposits list
        fixedDeposits: [
          { accNo: "FD-SBI-9912", bank: "State Bank of India (Nagpur)", principal: 100000, rate: 7.2, tenorMonths: 12, maturityDate: "2026-12-15", interestAccrued: 3200 },
          { accNo: "FD-HDFC-3482", bank: "HDFC Bank (Wardha Road)", principal: 150000, rate: 7.5, tenorMonths: 24, maturityDate: "2027-06-20", interestAccrued: 8750 }
        ],

        // 13. Monthly Cash Flow Ledger
        monthlyLedger: [
          { month: "May 2026", collections: 90000, operationalOutflow: 48200, netSavings: 41800 },
          { month: "April 2026", collections: 88500, operationalOutflow: 51000, netSavings: 37500 },
          { month: "March 2026", collections: 92000, operationalOutflow: 46000, netSavings: 46000 }
        ],

        // 14. Waste Logs & Violations
        wasteLogs: [
          { id: "WL-2026-01", date: "2026-06-03", flat: "B-105", resident: "Ashish Tiwari", violation: "Unsegregated Garbage", fineAmount: 200, paid: false, notes: "Wet and dry garbage mixed. Plastic bottles found in organic waste bin." },
          { id: "WL-2026-02", date: "2026-06-02", flat: "A-104", resident: "Sneha Kulkarni", violation: "Littering Corridor", fineAmount: 100, paid: true, notes: "Cardboard boxes left in common lobby." }
        ],

        // 14. Waste & Environmental Stats
        environmentalStats: {
          compostGeneratedKg: 450,
          recycledWasteKg: 1200,
          carbonSavingsKg: 850
        },
        wasteCompliance: {
          towerA: { wet: 85, dry: 78 },
          towerB: { wet: 90, dry: 82 }
        },
        wasteViolations: [
          { id: "WV-01", flat: "A-102", residentName: "Priya Patel", infraction: "Non-segregated garbage dumped in wet waste bin", fineAmount: 200, paid: false },
          { id: "WV-02", flat: "B-203", residentName: "Manoj Wankhede", infraction: "Plastic waste mixed with organic waste", fineAmount: 200, paid: true },
          { id: "WV-03", flat: "A-204", residentName: "Meena Rao", infraction: "Hazardous waste disposed in dry waste bin", fineAmount: 200, paid: false }
        ]
      },

      radheykrishna: {
        metadata: {
          societyName: "Radhey Krishna Township",
          location: "Manish Nagar, Nagpur, Maharashtra, India",
          pincode: "440015",
          totalFlats: 15
        },

        // 1. Resident Directory (15 residents with flat range A-101 to A-205, B-101 to B-205)
        residents: [
          { flat: "A-101", name: "Rajesh Gupta", role: "Owner", phone: "+91 94221 11223", email: "rajesh.gupta@rk.com", members: 3, vehicle: "MH-31-RK-1010", occupancyStatus: "Occupied" },
          { flat: "A-102", name: "Neha Sharma", role: "Tenant", phone: "+91 94221 22334", email: "neha.sharma@gmail.com", members: 2, vehicle: "MH-31-RK-1020", occupancyStatus: "Occupied" },
          { flat: "A-103", name: "Vijay Mishra", role: "Owner", phone: "+91 94221 33445", email: "vijay.mishra@yahoo.com", members: 4, vehicle: "MH-31-RK-1030", occupancyStatus: "Occupied" },
          { flat: "A-104", name: "Pooja Patel", role: "Tenant", phone: "+91 94221 44556", email: "pooja.patel@gmail.com", members: 3, vehicle: "MH-31-RK-1040", occupancyStatus: "Occupied" },
          { flat: "A-201", name: "Vikram Singh", role: "Owner", phone: "+91 94221 55667", email: "vikram.singh@outlook.com", members: 5, vehicle: "MH-31-RK-2010", occupancyStatus: "Occupied" },
          { flat: "A-202", name: "Aarti Rao", role: "Tenant", phone: "+91 94221 66778", email: "aarti.rao@gmail.com", members: 2, vehicle: "MH-31-RK-2020", occupancyStatus: "Occupied" },
          { flat: "A-203", name: "Sunil Deshpande", role: "Owner", phone: "+91 94221 77889", email: "sunil.deshpande@rediffmail.com", members: 4, vehicle: "MH-31-RK-2030", occupancyStatus: "Occupied" },
          { flat: "A-205", name: "Manoj Joshi", role: "Owner", phone: "+91 94221 88990", email: "manoj.joshi@gmail.com", members: 3, vehicle: "MH-31-RK-2050", occupancyStatus: "Occupied" },
          { flat: "B-101", name: "Devendra Kulkarni", role: "Owner", phone: "+91 95221 11223", email: "devendra.k@gmail.com", members: 4, vehicle: "MH-31-RK-1011", occupancyStatus: "Occupied" },
          { flat: "B-102", name: "Shalini Wankhede", role: "Owner", phone: "+91 95221 22334", email: "shalini.w@yahoo.com", members: 3, vehicle: "MH-31-RK-1022", occupancyStatus: "Occupied" },
          { flat: "B-103", name: "Harish Gawande", role: "Tenant", phone: "+91 95221 33445", email: "harish.g@gmail.com", members: 2, vehicle: "MH-31-RK-1033", occupancyStatus: "Occupied" },
          { flat: "B-104", name: "Nitin Raut", role: "Owner", phone: "+91 95221 44556", email: "nitin.raut@outlook.com", members: 5, vehicle: "MH-31-RK-1044", occupancyStatus: "Occupied" },
          { flat: "B-201", name: "Kavita Borkar", role: "Tenant", phone: "+91 95221 55667", email: "kavita.borkar@gmail.com", members: 2, vehicle: "MH-31-RK-2011", occupancyStatus: "Occupied" },
          { flat: "B-202", name: "Sandeep Tiwari", role: "Owner", phone: "+91 95221 66778", email: "sandeep.t@gmail.com", members: 4, vehicle: "MH-31-RK-2022", occupancyStatus: "Occupied" },
          { flat: "B-205", name: "Sanjay Dubey", role: "Owner", phone: "+91 95221 77889", email: "sanjay.dubey.rk@gmail.com", members: 3, vehicle: "MH-31-RK-2055", occupancyStatus: "Occupied" }
        ],

        // 2. Water Tanker Delivery Logs (with fraud/alert flags)
        waterTankers: [
          {
            id: "WT-RK-001",
            date: "2026-05-28",
            supplier: "Nagpur Metro Water",
            capacity: 12000,
            timestamp: "10:15 AM",
            duration: 40,
            actualVolume: 11800,
            flowRate: 295,
            status: "Normal",
            notes: "Timely delivery.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-RK-002",
            date: "2026-05-29",
            supplier: "Manish Nagar Water Agency",
            capacity: 8000,
            timestamp: "03:00 PM",
            duration: 25,
            actualVolume: 7800,
            flowRate: 312,
            status: "Normal",
            notes: "Verified by guard.",
            flagged: false,
            flagReason: ""
          },
          {
            id: "WT-RK-003",
            date: "2026-05-30",
            supplier: "Nagpur Metro Water",
            capacity: 12000,
            timestamp: "08:15 PM",
            duration: 4,
            actualVolume: 1500,
            flowRate: 375,
            status: "Flagged",
            notes: "Driver left premises early. Gate log shows short stay.",
            flagged: true,
            flagReason: "Short Decanting Duration (Potential Invoice Padding / Ghost Delivery)"
          },
          {
            id: "WT-RK-004",
            date: "2026-06-01",
            supplier: "Express Water Corp",
            capacity: 10000,
            timestamp: "11:30 PM",
            duration: 35,
            actualVolume: 9800,
            flowRate: 280,
            status: "Flagged",
            notes: "Late night delivery without prior notice.",
            flagged: true,
            flagReason: "Unscheduled Delivery Hours (Security Violation)"
          },
          {
            id: "WT-RK-005",
            date: "2026-06-02",
            supplier: "Manish Nagar Water Agency",
            capacity: 8000,
            timestamp: "11:00 AM",
            duration: 32,
            actualVolume: 5000,
            flowRate: 156,
            status: "Flagged",
            notes: "High shortage recorded.",
            flagged: true,
            flagReason: "Shortage Alert (> 20% Volume Deficit)"
          }
        ],

        // 3. Diesel Generator Consumption Logs
        dieselLogs: [
          {
            id: "DG-RK-01",
            date: "2026-05-26",
            type: "Purchase",
            quantity: 250,
            runningHours: 0,
            cost: 23000,
            consumptionRate: null,
            notes: "Procured from HP Petrol Pump, Manish Nagar.",
            validated: true,
            validatedBy: "Vijay Mishra (Treasurer)",
            validationDate: "2026-05-26"
          },
          {
            id: "DG-RK-02",
            date: "2026-05-28",
            type: "Consumption",
            quantity: 45,
            runningHours: 6.5,
            cost: 0,
            consumptionRate: 6.9,
            notes: "Outage due to transformer blast in local grid.",
            validated: true,
            validatedBy: "Vijay Mishra (Treasurer)",
            validationDate: "2026-05-29"
          },
          {
            id: "DG-RK-03",
            date: "2026-06-01",
            type: "Consumption",
            quantity: 75,
            runningHours: 5.0,
            cost: 0,
            consumptionRate: 15.0,
            notes: "Generator run logged for 5 hours. High consumption, suspected fuel leak.",
            validated: false,
            validatedBy: "",
            validationDate: "",
            status: "Flagged (Abnormal Consumption Rate)"
          },
          {
            id: "DG-RK-04",
            date: "2026-06-02",
            type: "Purchase",
            quantity: 200,
            runningHours: 0,
            cost: 18400,
            consumptionRate: null,
            notes: "Refilled main buffer tank. Invoice #HP-7761.",
            validated: false,
            validatedBy: "",
            validationDate: "",
            status: "Pending Validation"
          }
        ],

        // 4. Trust Directory
        trustDirectory: [
          {
            id: "TD-RK-PL-01",
            category: "Plumber",
            name: "Shyam Verma",
            phone: "+91 90123 45678",
            availability: "08:00 AM - 05:00 PM",
            rating: 4.6,
            reviews: [
              { reviewer: "Rajesh (A-101)", rating: 5, comment: "Excellent service, resolved water clogging instantly." }
            ]
          },
          {
            id: "TD-RK-EL-01",
            category: "Electrician",
            name: "Rahul Gond",
            phone: "+91 93123 45678",
            availability: "09:00 AM - 06:00 PM",
            rating: 4.4,
            reviews: [
              { reviewer: "Neha (A-102)", rating: 4, comment: "Quickly fixed the MCB issue." }
            ]
          }
        ],

        // 5. Distinct Rules
        rules: [
          { id: "R1", title: "Working Hours", content: "Service providers and domestic helpers are permitted entry between 6:30 AM and 9:00 PM only." },
          { id: "R2", title: "CCTV & Entry Plates", content: "All vehicles entering the township must register their license plate at the main gate scanner." },
          { id: "R3", title: "Speed Limit", content: "Strict speed limit of 15 km/h inside the township premises. Violations attract a fine of ₹500." },
          { id: "R4", title: "Garbage Disposal", content: "Wet and dry waste must be handed over to the door-to-door sanitation staff between 8:00 AM and 10:00 AM daily." },
          { id: "R5", title: "Commercial Activities", content: "Running commercial businesses or coaching classes from residential flats is strictly prohibited without prior RWA approval." }
        ],

        // 6. Helper Attendance
        helperAttendance: [
          { id: "HA-RK-001", name: "Kamla Bai", role: "Domestic Helper (Cleaning)", flat: "A-102", checkIn: "07:00 AM", checkOut: "09:30 AM", status: "Checked Out", dpdpConsent: true },
          { id: "HA-RK-002", name: "Ram Shinde", role: "Domestic Helper (Cook)", flat: "B-103", checkIn: "08:00 AM", checkOut: "—", status: "Present (Active)", dpdpConsent: true }
        ],

        // 7. Helper Logs
        helperLogs: [
          { id: "HL-RK-01", helperId: "TD-RK-DH-01", name: "Kamla Bai", role: "Cleaning", date: "2026-06-03", checkIn: "07:00 AM", checkOut: "10:30 AM", status: "Present" },
          { id: "HL-RK-02", helperId: "TD-RK-DH-02", name: "Ram Shinde", role: "Cook", date: "2026-06-03", checkIn: "08:00 AM", checkOut: "01:30 PM", status: "Present" }
        ],

        // 8. Defaulters
        defaulters: [
          { flat: "A-102", name: "Neha Sharma", dueAmount: 6000, paid: false, alertSent: false },
          { flat: "A-104", name: "Pooja Patel", dueAmount: 4000, paid: false, alertSent: false },
          { flat: "B-103", name: "Harish Gawande", dueAmount: 4500, paid: false, alertSent: false },
          { flat: "B-201", name: "Kavita Borkar", dueAmount: 5500, paid: false, alertSent: false }
        ],

        // 9. Config
        rulesConfig: {
          minTankerDuration: 30,
          minTankerDecantMinutes: 30,
          shortageRatio: 0.20,
          maxAllowedWaterShortagePercent: 20,
          safeHoursStart: "06:00",
          safeDeliveryStartHour: 6,
          safeHoursEnd: "22:00",
          safeDeliveryEndHour: 22,
          generatorFuelRateCap: 10.0,
          maxDgFuelRateLhr: 10.0
        },

        // 10. Vendor Comparative Audits
        vendorAudits: [
          { name: "Nagpur Metro Water", pricePerTanker: 1100, shortages: "1,500 L (2 Deliveries)", violations: 1, status: "Preferred" },
          { name: "Manish Nagar Water Agency", pricePerTanker: 950, shortages: "3,000 L (4 Deliveries)", violations: 3, status: "Under Review" },
          { name: "Express Water Corp", pricePerTanker: 1400, shortages: "200 L (0 Deliveries)", violations: 0, status: "Preferred" }
        ],

        // 11. Treasury Accounts & Reserves
        treasuryReserves: {
          cashInHand: 8900,
          bankBalance: 485000,
          totalReserves: 493900
        },

        // 12. Fixed Deposits list
        fixedDeposits: [
          { accNo: "FD-BOI-7721", bank: "Bank of India (Manish Nagar)", principal: 200000, rate: 7.1, tenorMonths: 12, maturityDate: "2026-10-10", interestAccrued: 5800 },
          { accNo: "FD-ICICI-8842", bank: "ICICI Bank (Nagpur)", principal: 300000, rate: 7.4, tenorMonths: 18, maturityDate: "2027-04-05", interestAccrued: 11200 }
        ],

        // 13. Monthly Cash Flow Ledger
        monthlyLedger: [
          { month: "May 2026", collections: 135000, operationalOutflow: 72000, netSavings: 63000 },
          { month: "April 2026", collections: 130000, operationalOutflow: 79000, netSavings: 51000 },
          { month: "March 2026", collections: 140000, operationalOutflow: 68000, netSavings: 72000 }
        ],

        // 14. Waste Logs & Violations
        wasteLogs: [
          { id: "WL-RK-01", date: "2026-06-03", flat: "A-102", resident: "Neha Sharma", violation: "Unsegregated Garbage", fineAmount: 200, paid: false, notes: "Glass jars discarded in wet food waste." }
        ],

        // 14. Waste & Environmental Stats
        environmentalStats: {
          compostGeneratedKg: 320,
          recycledWasteKg: 950,
          carbonSavingsKg: 620
        },
        wasteCompliance: {
          towerA: { wet: 80, dry: 75 },
          towerB: { wet: 88, dry: 80 }
        },
        wasteViolations: [
          { id: "WV-RK-01", flat: "A-102", residentName: "Neha Sharma", infraction: "Cardboard boxes dumped without flattening in wet waste bin", fineAmount: 200, paid: false },
          { id: "WV-RK-02", flat: "B-103", residentName: "Harish Gawande", infraction: "Food waste mixed with dry recyclables", fineAmount: 200, paid: false }
        ]
      }
    },

    // Nagpur Buy/Sell classified marketplace listings
    marketplaceListings: [
      {
        id: "MP-NGP-01",
        category: "Vehicles",
        title: "Honda Activa 5G (2018)",
        price: 42000,
        location: "Manish Nagar, Nagpur",
        date: "2026-06-01",
        seller: "Amit Deshmukh",
        phone: "+91 98230 34567",
        description: "Single hand driven Activa 5G in excellent condition. Done 18,000 km. Regularly serviced at authorized Honda service center."
      },
      {
        id: "MP-NGP-02",
        category: "Electronics",
        title: "Samsung 6.5 kg Fully Automatic Washing Machine",
        price: 12500,
        location: "Wardha Road, Nagpur",
        date: "2026-06-02",
        seller: "Priya Patel",
        phone: "+91 98230 23456",
        description: "Fully automatic top load washing machine. 2 years old, working flawlessly. Selling due to relocation."
      },
      {
        id: "MP-NGP-03",
        category: "Furniture",
        title: "Solid Teak Wood Dining Table with 4 Chairs",
        price: 9500,
        location: "Pratap Nagar, Nagpur",
        date: "2026-05-30",
        seller: "Rajesh Sharma",
        phone: "+91 98230 12345",
        description: "Pre-owned solid wood 4-seater dining table. Very sturdy, minor scratches on the glass top. Chairs have new cushions."
      },
      {
        id: "MP-NGP-04",
        category: "Appliances",
        title: "Daikin 1.5 Ton 3-Star Split AC",
        price: 18000,
        location: "Sadar, Nagpur",
        date: "2026-06-01",
        seller: "Nitin Gokhale",
        phone: "+91 99230 66666",
        description: "Daikin split AC with copper condenser. Excellent cooling efficiency. Includes remote control and outdoor unit stand."
      },
      {
        id: "MP-NGP-05",
        category: "Electronics",
        title: "Hero Sprint 26T 18-Speed Gear Bicycle",
        price: 4800,
        location: "Manish Nagar, Nagpur",
        date: "2026-06-03",
        seller: "Harish Raut",
        phone: "+91 99230 33333",
        description: "Mountain bicycle in good running condition. Dual disc brakes, front suspension, 18-speed Shimano gear setup."
      }
    ],

    // dynamic getters for backward compatibility
    get metadata() { return this.societies[this.activeSocietyKey].metadata; },
    get residents() { return this.societies[this.activeSocietyKey].residents; },
    get waterTankers() { return this.societies[this.activeSocietyKey].waterTankers; },
    get dieselLogs() { return this.societies[this.activeSocietyKey].dieselLogs; },
    get trustDirectory() { return this.societies[this.activeSocietyKey].trustDirectory; },
    get rules() { return this.societies[this.activeSocietyKey].rules; },
    get helperAttendance() { return this.societies[this.activeSocietyKey].helperAttendance; },
    get rulesConfig() { return this.societies[this.activeSocietyKey].rulesConfig; },
    get helperLogs() { return this.societies[this.activeSocietyKey].helperLogs; },
    get defaulters() { return this.societies[this.activeSocietyKey].defaulters; },
    get treasuryReserves() { return this.societies[this.activeSocietyKey].treasuryReserves; },
    get fixedDeposits() { return this.societies[this.activeSocietyKey].fixedDeposits; },
    get monthlyLedger() { return this.societies[this.activeSocietyKey].monthlyLedger; },
    get wasteLogs() { return this.societies[this.activeSocietyKey].wasteLogs; },
    get environmentalStats() { return this.societies[this.activeSocietyKey].environmentalStats; },
    get wasteCompliance() { return this.societies[this.activeSocietyKey].wasteCompliance; },
    get wasteViolations() { return this.societies[this.activeSocietyKey].wasteViolations; },

    // setters
    set metadata(val) { this.societies[this.activeSocietyKey].metadata = val; },
    set residents(val) { this.societies[this.activeSocietyKey].residents = val; },
    set waterTankers(val) { this.societies[this.activeSocietyKey].waterTankers = val; },
    set dieselLogs(val) { this.societies[this.activeSocietyKey].dieselLogs = val; },
    set trustDirectory(val) { this.societies[this.activeSocietyKey].trustDirectory = val; },
    set rules(val) { this.societies[this.activeSocietyKey].rules = val; },
    set helperAttendance(val) { this.societies[this.activeSocietyKey].helperAttendance = val; },
    set rulesConfig(val) { this.societies[this.activeSocietyKey].rulesConfig = val; },
    set helperLogs(val) { this.societies[this.activeSocietyKey].helperLogs = val; },
    set defaulters(val) { this.societies[this.activeSocietyKey].defaulters = val; },
    set treasuryReserves(val) { this.societies[this.activeSocietyKey].treasuryReserves = val; },
    set fixedDeposits(val) { this.societies[this.activeSocietyKey].fixedDeposits = val; },
    set monthlyLedger(val) { this.societies[this.activeSocietyKey].monthlyLedger = val; },
    set wasteLogs(val) { this.societies[this.activeSocietyKey].wasteLogs = val; },
    set environmentalStats(val) { this.societies[this.activeSocietyKey].environmentalStats = val; },
    set wasteCompliance(val) { this.societies[this.activeSocietyKey].wasteCompliance = val; },
    set wasteViolations(val) { this.societies[this.activeSocietyKey].wasteViolations = val; }
  };

  global.SocietyData = SocietyData;

})(typeof window !== 'undefined' ? window : global);
