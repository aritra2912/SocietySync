/**
 * SocietySync - Chatbot Concierge Engine
 * Parses natural language queries and simulates typing responses using mock datasets
 */

(function (global) {
  'use strict';

  const Chatbot = {
    /**
     * Process query and return a textual response.
     * @param {string} query The resident's natural language question
     * @returns {string} The computed response
     */
    processQuery: function (query) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) {
        return "System Error: Society database is not loaded. Please contact the administrator.";
      }
      const data = db.societies[db.activeSocietyKey];
      const societyName = data.metadata.societyName;

      const q = query.toLowerCase().trim();

      // Helper: Match flat numbers (e.g. A-101, B202)
      const flatMatch = q.match(/\b([ab])[- ]?([12]0[1-5])\b/i);
      if (flatMatch) {
        const wing = flatMatch[1].toUpperCase();
        const num = flatMatch[2];
        const flatNo = `${wing}-${num}`;
        const resident = data.residents.find(r => r.flat === flatNo);
        if (resident) {
          return `🏡 **Flat ${flatNo} Resident Info**:\n\n` +
                 `• **Name**: ${resident.name}\n` +
                 `• **Type**: ${resident.role}\n` +
                 `• **Members**: ${resident.members}\n` +
                 `• **Vehicle**: ${resident.vehicle || "None Registered"}\n` +
                 `• **Contact**: ${resident.phone} (${resident.email})`;
        } else {
          return `🔍 I found the flat number **${flatNo}** in your query, but it doesn't seem to match any active resident in our directory (range: A-101 to A-205, B-101 to B-205).`;
        }
      }

      // 1. Plumbers Category
      if (q.includes("plumber") || q.includes("leak") || q.includes("pipe") || q.includes("tap") || q.includes("flush")) {
        const plumbers = data.trustDirectory.filter(v => v.category === "Plumber");
        let response = `🚰 **Verified Plumbers in ${societyName} Trust Directory**:\n\n`;
        plumbers.forEach((p, idx) => {
          response += `${idx + 1}. **${p.name}**\n` +
                      `   • 📞 Contact: ${p.phone}\n` +
                      `   • ⏰ Availability: ${p.availability}\n` +
                      `   • ⭐ Rating: ${p.rating} / 5.0\n` +
                      `   • 💬 Latest Comment: "${p.reviews[0]?.comment || 'No reviews'}"\n\n`;
        });
        return response;
      }

      // 2. Electricians Category
      if (q.includes("electrician") || q.includes("wire") || q.includes("switch") || q.includes("power") || q.includes("fuse") || q.includes("inverter") || q.includes("light")) {
        const electricians = data.trustDirectory.filter(v => v.category === "Electrician");
        let response = `⚡ **Verified Electricians in ${societyName} Trust Directory**:\n\n`;
        electricians.forEach((e, idx) => {
          response += `${idx + 1}. **${e.name}**\n` +
                      `   • 📞 Contact: ${e.phone}\n` +
                      `   • ⏰ Availability: ${e.availability}\n` +
                      `   • ⭐ Rating: ${e.rating} / 5.0\n` +
                      `   • 💬 Latest Comment: "${e.reviews[0]?.comment || 'No reviews'}"\n\n`;
        });
        return response;
      }

      // 3. Domestic Helpers / Maids / Cooks
      if (q.includes("maid") || q.includes("cook") || q.includes("cleaning") || q.includes("helper") || q.includes("housekeep") || q.includes("asha") || q.includes("lata") || q.includes("bai")) {
        const helpers = data.trustDirectory.filter(v => v.category === "Domestic Helper");
        let response = `🧹 **Verified Domestic Helpers & Cooks in ${societyName}**:\n\n`;
        helpers.forEach((h, idx) => {
          response += `${idx + 1}. **${h.name}** (${h.category})\n` +
                      `   • 📞 Contact: ${h.phone}\n` +
                      `   • ⏰ Availability: ${h.availability}\n` +
                      `   • ⭐ Rating: ${h.rating} / 5.0\n` +
                      `   • 💬 Review: "${h.reviews[0]?.comment || 'No reviews'}"\n\n`;
        });
        response += `⚠️ *Note: All domestic helpers must check in at the main gate security. Refer to 'society rules' for working hours.*`;
        return response;
      }

      // 4. Carpenter
      if (q.includes("carpenter") || q.includes("furniture") || q.includes("door") || q.includes("sofa") || q.includes("wood")) {
        const carpenters = data.trustDirectory.filter(v => v.category === "Carpenter");
        let response = `𪿱 **Verified Carpenters in ${societyName} Trust Directory**:\n\n`;
        carpenters.forEach((c, idx) => {
          response += `${idx + 1}. **${c.name}**\n` +
                      `   • 📞 Contact: ${c.phone}\n` +
                      `   • ⏰ Availability: ${c.availability}\n` +
                      `   • ⭐ Rating: ${c.rating} / 5.0\n` +
                      `   • 💬 Review: "${c.reviews[0]?.comment || 'No reviews'}"\n\n`;
        });
        return response;
      }

      // 5. Water Tankers status and anomalies
      if (q.includes("water") || q.includes("tanker") || q.includes("anomaly") || q.includes("fraud") || q.includes("shortage") || q.includes("supplier")) {
        const flaggedTankers = data.waterTankers.filter(t => t.flagged);
        const totalLiters = data.waterTankers.reduce((acc, t) => acc + t.actualVolume, 0);
        let response = `💧 **Water Tanker Logistics Summary for ${societyName}**:\n\n` +
                       `• Total Deliveries Logged: ${data.waterTankers.length}\n` +
                       `• Total Water Received: ${totalLiters.toLocaleString()} Liters\n` +
                       `• Flagged Anomaly Alerts: **${flaggedTankers.length} active flags**\n\n` +
                       `🚨 **Recent Anomaly Alerts**:\n`;
        
        if (flaggedTankers.length === 0) {
          response += "✅ No anomalies reported. All recent deliveries are clean.";
        } else {
          flaggedTankers.slice(0, 3).forEach(t => {
            response += `• **[${t.date}]** ${t.supplier} (${t.capacity}L) - *${t.flagReason}* (Notes: ${t.notes})\n`;
          });
        }
        return response;
      }

      // 6. Diesel generator status/expenditures
      if (q.includes("diesel") || q.includes("generator") || q.includes("dg") || q.includes("fuel") || q.includes("consumption") || q.includes("outage") || q.includes("power cut")) {
        const unvalidated = data.dieselLogs.filter(d => !d.validated);
        const totalDieselLiters = data.dieselLogs.filter(d => d.type === "Consumption").reduce((acc, d) => acc + d.quantity, 0);
        const totalCost = data.dieselLogs.filter(d => d.type === "Purchase").reduce((acc, d) => acc + d.cost, 0);
        
        let response = `🔌 **Diesel Generator (DG Set) Operations Ledger for ${societyName}**:\n\n` +
                       `• Total Diesel Consumed (Logged): ${totalDieselLiters} Liters\n` +
                       `• Total Purchase Expenditure: ₹${totalCost.toLocaleString()}\n` +
                       `• Pending Treasurer Validations: **${unvalidated.length} logs**\n\n` +
                       `🚨 **Attention Required**:\n`;
        
        if (unvalidated.length === 0) {
          response += "✅ All diesel logs are validated by RWA treasurer.";
        } else {
          unvalidated.forEach(log => {
            response += `• **[${log.date}]** ${log.type} of ${log.quantity}L ${log.runningHours ? 'for ' + log.runningHours + ' hrs' : ''} - *${log.status || 'Pending Verification'}*\n`;
          });
        }
        return response;
      }

      // 7. Society Rules
      if (q.includes("rule") || q.includes("timing") || q.includes("hour") || q.includes("policy") || q.includes("entry") || q.includes("noise") || q.includes("sunday")) {
        let response = `📜 **${societyName} Rules & Policies**:\n\n`;
        data.rules.forEach(r => {
          response += `⚖️ **${r.title}**\n   ${r.content}\n\n`;
        });
        return response;
      }

      // 8. Domestic Helper Attendance / Check-ins (New for Phase 2!)
      if (q.includes("attendance") || q.includes("check-in") || q.includes("check-out") || q.includes("who is inside") || q.includes("helper log") || q.includes("staff log")) {
        let response = `🧹 **Domestic Helper Attendance Check-in Logs for ${societyName}**:\n\n`;
        data.helperLogs.forEach((log, idx) => {
          response += `${idx + 1}. **${log.name}** (${log.role})\n` +
                      `   • Date: ${log.date}\n` +
                      `   • Check-In: ${log.checkIn}\n` +
                      `   • Check-Out: ${log.checkOut || "Still Inside"}\n` +
                      `   • Status: ${log.status}\n\n`;
        });
        return response;
      }

      // 9. Defaulters / Maintenance dues query (New for Phase 2!)
      if (q.includes("defaulter") || q.includes("due") || q.includes("owe") || q.includes("outstanding") || q.includes("unpaid maintenance") || q.includes("unpaid bill")) {
        const unpaid = data.defaulters.filter(d => !d.paid);
        let response = `💸 **Outstanding Maintenance Dues & Defaulters for ${societyName}**:\n\n` +
                       `• Total Defaulters: ${unpaid.length} flats\n` +
                       `• Total Unpaid Dues: ₹${unpaid.reduce((acc, d) => acc + d.dueAmount, 0).toLocaleString()}\n\n`;
        
        if (unpaid.length === 0) {
          response += "✅ No unpaid maintenance dues. Outstanding balance is clear!";
        } else {
          unpaid.forEach((d, idx) => {
            response += `${idx + 1}. **Flat ${d.flat}** - ${d.name}: ₹${d.dueAmount.toLocaleString()} *(Alert Sent: ${d.alertSent ? 'Yes' : 'No'})*\n`;
          });
        }
        return response;
      }

      // 10. Treasury reserves, Fixed Deposits, and general ledgers (New for Phase 4!)
      if (q.includes("treasury") || q.includes("reserve") || q.includes("fixed deposit") || q.includes("fd") || q.includes("balance") || q.includes("cash") || q.includes("finance") || q.includes("ledger")) {
        const reserves = data.treasuryReserves;
        const FDs = data.fixedDeposits || [];
        const ledger = data.monthlyLedger || [];
        
        let response = `💰 **RWA Treasury & Financial General Ledger for ${societyName}**:\n\n` +
                       `• **Cash In Hand**: ₹${reserves.cashInHand.toLocaleString()}\n` +
                       `• **Bank Balance**: ₹${reserves.bankBalance.toLocaleString()}\n` +
                       `• **Total Reserves**: **₹${(reserves.cashInHand + reserves.bankBalance).toLocaleString()}**\n\n` +
                       `🏦 **Active Fixed Deposits (FDs)**:\n`;
                       
        FDs.forEach(fd => {
          response += `• **${fd.accNo}** (${fd.bank}): Principal **₹${fd.principal.toLocaleString()}** @ **${fd.rate}%** interest. Maturity: ${fd.maturityDate}. Accrued: ₹${fd.interestAccrued.toLocaleString()}\n`;
        });
        
        response += `\n📊 **Recent Cash Flow Summary**:\n`;
        ledger.forEach(l => {
          response += `• **${l.month}**: Collections **+₹${l.collections.toLocaleString()}** | Outflow **-₹${l.operationalOutflow.toLocaleString()}** | Savings **₹${l.netSavings.toLocaleString()}**\n`;
        });
        
        return response;
      }

      // 11. Waste & Environmental Stats (New for Swachh Bharat Compliance!)
      if (q.includes("waste") || q.includes("garbage") || q.includes("compost") || q.includes("fine") || q.includes("penalty")) {
        const env = data.environmentalStats;
        const comp = data.wasteCompliance;
        const violations = data.wasteViolations || [];
        const unpaidFines = violations.filter(v => !v.paid);
        const totalFines = violations.reduce((acc, v) => acc + v.fineAmount, 0);
        const unpaidFinesTotal = unpaidFines.reduce((acc, v) => acc + v.fineAmount, 0);

        let response = `♻️ **Swachh Bharat Waste & Green Analytics for ${societyName}**:\n\n` +
                       `🌿 **Environmental Impact Stats**:\n` +
                       `• Organic Compost Generated: **${env.compostGeneratedKg} kg**\n` +
                       `• Dry/Recyclable Waste Diverted: **${env.recycledWasteKg} kg**\n` +
                       `• Carbon Footprint Savings: **${env.carbonSavingsKg} kg CO₂**\n\n` +
                       `📊 **Wing Segregation Compliance**:\n` +
                       `• **Tower A**: Wet Waste Compliance **${comp.towerA.wet}%** | Dry Waste Compliance **${comp.towerA.dry}%**\n` +
                       `• **Tower B**: Wet Waste Compliance **${comp.towerB.wet}%** | Dry Waste Compliance **${comp.towerB.dry}%**\n\n` +
                       `⚠️ **Garbage Penalty & Infraction Logs**:\n` +
                       `• Total Fines Levied: ₹${totalFines.toLocaleString()}\n` +
                       `• Outstanding Unpaid Fines: **₹${unpaidFinesTotal.toLocaleString()}** (${unpaidFines.length} infractions)\n\n`;

        if (violations.length === 0) {
          response += "✅ No waste violations recorded. Excellent community standard!";
        } else {
          response += `🚨 **Recent Infractions**:\n`;
          violations.forEach((v, idx) => {
            response += `${idx + 1}. **Flat ${v.flat}** - ${v.residentName}: Fine **₹${v.fineAmount}** (${v.paid ? 'Paid' : 'Unpaid'})\n` +
                        `   *Detail: ${v.infraction}*\n`;
          });
        }
        return response;
      }

      // Fallback response with hints
      return `👋 **Welcome to the ${societyName} SocietySync Concierge!**\n\n` +
             `I can assist you with directories, operations, and policies in ${societyName}.\n` +
             `Here are some things you can ask me:\n\n` +
             `• 👤 *"Who lives in A-102?"* or *"Who resides in B-201?"*\n` +
             `• 🚰 *"Find me a plumber"* or *"electrician contact"* or *"show domestic helpers"* \n` +
             `• 📜 *"What are the entry rules for maids?"* or *"noise limits"* \n` +
             `• 💧 *"Show water tanker anomalies"* or *"water delivery status"*\n` +
             `• 🔌 *"What is the diesel consumption status?"* or *"DG log verification"*\n` +
             `• ♻️ *"Show waste logs"* or *"garbage penalty infractions"*\n\n` +
             `Try typing one of the above queries!`;
    },

    /**
     * Simulates natural word-by-word typing effect.
     * @param {string} query User query
     * @param {function} onToken Callback triggered for every token addition
     * @param {function} onComplete Callback triggered when typing is complete
     */
    ask: function (query, onToken, onComplete) {
      const fullResponse = this.processQuery(query);
      
      // Split response by space to simulate word-by-word typing
      const words = fullResponse.split(' ');
      let currentWordIndex = 0;
      let currentOutput = '';
      
      // Determine typing speed (in ms). Faster for longer responses.
      const delay = Math.max(15, Math.min(45, Math.round(1500 / words.length)));

      const intervalId = setInterval(() => {
        if (currentWordIndex < words.length) {
          currentOutput += (currentWordIndex === 0 ? '' : ' ') + words[currentWordIndex];
          onToken(currentOutput);
          currentWordIndex++;
        } else {
          clearInterval(intervalId);
          if (onComplete) {
            onComplete(currentOutput);
          }
        }
      }, delay);

      // Return the interval ID so the caller can cancel it if necessary (e.g. if new query starts)
      return intervalId;
    }
  };

  global.SocietyChatbot = Chatbot;

})(typeof window !== 'undefined' ? window : global);
