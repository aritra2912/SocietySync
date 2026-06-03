/**
 * SocietySync - Dashboard Rendering Helpers
 * Implements interactive rendering of tables, statistics, SVG meters, and state updates
 */

(function (global) {
  'use strict';

  const Dashboard = {
    // Current application state filters
    state: {
      residentFilter: "",
      waterFilter: "all", // "all", "flagged"
      dieselFilter: "all", // "all", "pending", "validated"
      directoryTab: "residents", // "residents", "helpers", "rules"
    },

    init: function () {
      this.renderAll();
    },

    renderAll: function () {
      this.evaluateRules();
      this.renderStats();
      this.renderMeters();
      this.renderResidents();
      this.renderWaterTankers();
      this.renderDieselLogs();
      this.renderDefaulters();
      this.renderRulesConfig();
      if (typeof window !== 'undefined' && window.SocietyApp && window.SocietyApp.state) {
        const subview = window.SocietyApp.state.directorySubview || 'residents';
        if (subview === 'trust') this.renderTrustDirectory();
        if (subview === 'attendance') this.renderHelperAttendance();
        if (subview === 'marketplace') this.renderMarketplace();
        if (subview === 'vendor-audits') this.renderVendorAudits();
        if (subview === 'waste') this.renderWasteLogs();
      }
    },

    evaluateRules: function () {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;
      const rulesConfig = data.rulesConfig;

      // 1. Water Tankers dynamic evaluation
      data.waterTankers.forEach(t => {
        // Calculate shortage
        const shortagePercent = ((t.capacity - t.actualVolume) / t.capacity) * 100;
        
        // Parse time to hour
        let hour = 12;
        if (t.timestamp) {
          const parts = t.timestamp.trim().split(/\s+/);
          if (parts.length === 2) {
            const timeParts = parts[0].split(':');
            hour = parseInt(timeParts[0]);
            if (parts[1].toUpperCase() === 'PM' && hour < 12) hour += 12;
            if (parts[1].toUpperCase() === 'AM' && hour === 12) hour = 0;
          }
        }

        // Check rules
        const isShortDecant = t.duration < rulesConfig.minTankerDecantMinutes;
        const isShortage = shortagePercent > rulesConfig.maxAllowedWaterShortagePercent;
        const isOffHours = hour < rulesConfig.safeDeliveryStartHour || hour >= rulesConfig.safeDeliveryEndHour;
        const isExcessiveDecant = t.duration > 80;

        // If not manually overridden, update flagged status
        if (t.manualOverride === undefined) {
          if (isShortDecant || isShortage || isOffHours || isExcessiveDecant) {
            t.flagged = true;
            const reasons = [];
            if (isShortDecant) reasons.push(`Short Decanting Duration (< ${rulesConfig.minTankerDecantMinutes} mins)`);
            if (isShortage) reasons.push(`Shortage Alert (> ${rulesConfig.maxAllowedWaterShortagePercent}% Deficit)`);
            if (isOffHours) reasons.push(`Unscheduled Delivery Hours (Outside ${rulesConfig.safeDeliveryStartHour}:00 - ${rulesConfig.safeDeliveryEndHour}:00)`);
            if (isExcessiveDecant) reasons.push(`Excessive Decanting Time (Potential Tanker Malfunction)`);
            t.flagReason = reasons.join(" & ");
            t.status = "Flagged";
          } else {
            t.flagged = false;
            t.flagReason = "";
            t.status = "Normal";
          }
        }
      });

      // 2. Diesel consumption dynamic evaluation
      data.dieselLogs.forEach(d => {
        if (d.type === "Consumption" && d.consumptionRate !== null && !d.validated) {
          const isHighRate = d.consumptionRate > rulesConfig.maxDgFuelRateLhr;
          if (d.manualOverride === undefined) {
            if (isHighRate) {
              d.flagged = true;
              d.status = `Flagged (Abnormal Consumption Rate > ${rulesConfig.maxDgFuelRateLhr} L/hr)`;
            } else {
              d.flagged = false;
              d.status = "Pending Validation";
            }
          }
        }
      });
    },

    // 1. Render Summary Statistics Cards
    renderStats: function () {
      const container = document.getElementById("stats-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const totalResidents = data.residents.length;
      const ownerCount = data.residents.filter(r => r.role === "Owner").length;
      const tenantCount = data.residents.filter(r => r.role === "Tenant").length;

      const totalWaterDeliveries = data.waterTankers.length;
      const flaggedWaterDeliveries = data.waterTankers.filter(t => t.flagged).length;

      const unvalidatedDiesel = data.dieselLogs.filter(d => !d.validated).length;
      const totalDieselCost = data.dieselLogs.filter(d => d.type === "Purchase").reduce((acc, d) => acc + d.cost, 0);

      // Defaulters calculation
      const unpaidAmount = data.defaulters.filter(d => !d.paid).reduce((acc, d) => acc + d.dueAmount, 0);
      const unpaidCount = data.defaulters.filter(d => !d.paid).length;

      container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <!-- Residents Card -->
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Residents Directory</span>
              <h3 class="text-2xl font-bold text-gray-800 mt-1">${totalResidents} Flats</h3>
            </div>
            <div class="flex justify-between items-center mt-4 text-[10px] text-gray-550 border-t pt-2">
              <span>🏠 ${ownerCount} Owners</span>
              <span>🔑 ${tenantCount} Tenants</span>
            </div>
          </div>

          <!-- Unpaid Dues Card -->
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Unpaid Dues</span>
              <h3 class="text-2xl font-bold text-gray-800 mt-1">₹${unpaidAmount.toLocaleString()}</h3>
            </div>
            <div class="flex justify-between items-center mt-4 text-[10px] border-t pt-2">
              <span class="text-gray-550">Defaulters: ${unpaidCount} Flats</span>
              <span class="${unpaidCount > 0 ? 'text-red-500 font-semibold' : 'text-green-600'}">
                ⚠️ ${unpaidCount > 0 ? 'Alerts Pending' : 'All Clear'}
              </span>
            </div>
          </div>

          <!-- Water Tankers Card -->
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Water Deliveries</span>
              <h3 class="text-2xl font-bold text-gray-800 mt-1">${totalWaterDeliveries} Logged</h3>
            </div>
            <div class="flex justify-between items-center mt-4 text-[10px] border-t pt-2">
              <span class="text-gray-550">💧 Total: ${(data.waterTankers.reduce((acc, t) => acc + t.actualVolume, 0)/1000).toFixed(1)}k L</span>
              <span class="${flaggedWaterDeliveries > 0 ? 'text-red-500 font-semibold animate-pulse' : 'text-green-500'}">
                ⚠️ ${flaggedWaterDeliveries} Alert${flaggedWaterDeliveries === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <!-- Diesel Cost Card -->
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">DG Diesel Expenditures</span>
              <h3 class="text-2xl font-bold text-gray-800 mt-1">₹${totalDieselCost.toLocaleString()}</h3>
            </div>
            <div class="flex justify-between items-center mt-4 text-[10px] text-gray-550 border-t pt-2">
              <span>⛽ Refills: ${data.dieselLogs.filter(d => d.type === "Purchase").length} times</span>
              <span>Stored: ${data.dieselLogs.filter(d => d.type === "Purchase").reduce((acc, d) => acc + d.quantity, 0) - data.dieselLogs.filter(d => d.type === "Consumption").reduce((acc, d) => acc + d.quantity, 0)} L</span>
            </div>
          </div>

          <!-- Pending Validation Card -->
          <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">RWA Validations</span>
              <h3 class="text-2xl font-bold text-gray-800 mt-1">${unvalidatedDiesel} Pending</h3>
            </div>
            <div class="flex justify-between items-center mt-4 text-[10px] border-t pt-2">
              <span class="text-gray-550">DG Runs Logged: ${data.dieselLogs.filter(d => d.type === "Consumption").length}</span>
              <span class="${unvalidatedDiesel > 0 ? 'text-amber-600 font-semibold' : 'text-green-600'}">
                📋 Status: ${unvalidatedDiesel > 0 ? 'Action Required' : 'Cleared'}
              </span>
            </div>
          </div>
        </div>
      `;
    },

    // 2. Render Interactive SVG Meters
    renderMeters: function () {
      const waterMeterContainer = document.getElementById("water-anomaly-meter-container");
      const dieselMeterContainer = document.getElementById("diesel-expenditure-meter-container");

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      // Calculate Water Anomaly Rate
      const totalWater = data.waterTankers.length;
      const flaggedWater = data.waterTankers.filter(t => t.flagged).length;
      const anomalyPercent = totalWater > 0 ? Math.round((flaggedWater / totalWater) * 100) : 0;

      // Anomaly meter pointer angle: Semi-circle lies from -90deg to +90deg (180deg total range)
      // 0% -> -90deg, 100% -> 90deg
      const angle = (anomalyPercent / 100) * 180 - 90;

      if (waterMeterContainer) {
        let needleColor = "#10B981"; // green
        if (anomalyPercent > 15 && anomalyPercent <= 30) needleColor = "#F59E0B"; // amber
        else if (anomalyPercent > 30) needleColor = "#EF4444"; // red

        waterMeterContainer.innerHTML = `
          <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
            <h4 class="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">Water Anomaly Risk Meter</h4>
            <div class="relative w-48 h-24">
              <!-- Gauge SVG -->
              <svg width="192" height="96" viewBox="0 0 100 50">
                <defs>
                  <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#10B981" /> <!-- Green -->
                    <stop offset="50%" stop-color="#F59E0B" /> <!-- Amber -->
                    <stop offset="100%" stop-color="#EF4444" /> <!-- Red -->
                  </linearGradient>
                </defs>
                <!-- Arc Track -->
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="url(#waterGrad)" stroke-width="12" stroke-linecap="round" />
                <!-- Needle -->
                <line x1="50" y1="50" x2="50" y2="15" stroke="${needleColor}" stroke-width="3" stroke-linecap="round" 
                      transform="rotate(${angle} 50 50)" style="transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);" />
                <!-- Hub -->
                <circle cx="50" cy="50" r="6" fill="#374151" />
              </svg>
              <!-- Absolute Center Percentage -->
              <div class="absolute bottom-0 inset-x-0 text-center font-bold text-gray-800 text-xl mt-1">
                ${anomalyPercent}%
              </div>
            </div>
            <p class="text-xs text-gray-500 text-center mt-3 font-medium">
              ${flaggedWater} of ${totalWater} water tankers flagged as suspicious or violating hours.
            </p>
          </div>
        `;
      }

      // Calculate Diesel average consumption rate of consumption events
      const consumptionEvents = data.dieselLogs.filter(d => d.type === "Consumption");
      let totalLitersConsumed = 0;
      let totalHoursRun = 0;
      consumptionEvents.forEach(e => {
        totalLitersConsumed += e.quantity;
        totalHoursRun += e.runningHours;
      });

      const avgRate = totalHoursRun > 0 ? parseFloat((totalLitersConsumed / totalHoursRun).toFixed(2)) : 0;
      
      // Standard rate is ~7.0 L/hr. Limit the meter to 0 - 15 L/hr
      // 0 L/hr -> -90deg, 15 L/hr -> 90deg
      const maxLhr = 15;
      const displayRate = Math.min(avgRate, maxLhr);
      const dieselAngle = (displayRate / maxLhr) * 180 - 90;

      if (dieselMeterContainer) {
        let needleColor = "#10B981"; // normal
        let efficiencyText = "Optimal Efficiency";
        let statusColor = "text-green-600";
        
        const limit = data.rulesConfig.maxDgFuelRateLhr;
        if (avgRate <= limit) {
          needleColor = "#10B981";
          efficiencyText = "Optimal Efficiency";
          statusColor = "text-green-600";
        } else if (avgRate > limit && avgRate <= limit * 1.25) {
          needleColor = "#F59E0B";
          efficiencyText = "Elevated Consumption Rate";
          statusColor = "text-amber-600";
        } else {
          needleColor = "#EF4444";
          efficiencyText = "Anomaly Detected (Fuel Loss Alert)";
          statusColor = "text-red-600 font-bold";
        }

        dieselMeterContainer.innerHTML = `
          <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
            <h4 class="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">DG Fuel Consumption Meter</h4>
            <div class="relative w-48 h-24">
              <!-- Gauge SVG -->
              <svg width="192" height="96" viewBox="0 0 100 50">
                <defs>
                  <linearGradient id="dieselGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#10B981" /> <!-- Green (<7.5) -->
                    <stop offset="60%" stop-color="#F59E0B" /> <!-- Amber (7.5-10) -->
                    <stop offset="100%" stop-color="#EF4444" /> <!-- Red (>10) -->
                  </linearGradient>
                </defs>
                <!-- Arc Track -->
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="url(#dieselGrad)" stroke-width="12" stroke-linecap="round" />
                <!-- Needle -->
                <line x1="50" y1="50" x2="50" y2="15" stroke="${needleColor}" stroke-width="3" stroke-linecap="round" 
                      transform="rotate(${dieselAngle} 50 50)" style="transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);" />
                <!-- Hub -->
                <circle cx="50" cy="50" r="6" fill="#374151" />
              </svg>
              <!-- Absolute Center Percentage -->
              <div class="absolute bottom-0 inset-x-0 text-center font-bold text-gray-800 text-xl mt-1">
                ${avgRate} L/hr
              </div>
            </div>
            <p class="text-xs ${statusColor} text-center mt-3 font-medium">
              ${efficiencyText} (Avg across logs)
            </p>
          </div>
        `;
      }
    },

    // 3. Render Residents List Table (with tabbed view for residents, domestic helpers, and rules)
    renderResidents: function () {
      const container = document.getElementById("residents-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const tab = this.state.directoryTab || "residents";

      let tabContent = "";
      if (tab === "residents") {
        const search = this.state.residentFilter.toLowerCase().trim();
        const filtered = data.residents.filter(r => {
          return r.flat.toLowerCase().includes(search) || 
                 r.name.toLowerCase().includes(search) ||
                 r.vehicle.toLowerCase().includes(search) ||
                 r.role.toLowerCase().includes(search);
        });

        let tbodyContent = "";
        if (filtered.length === 0) {
          tbodyContent = `
            <tr>
              <td colspan="7" class="px-6 py-8 text-center text-gray-400 bg-gray-50/20">
                No matching residents found.
              </td>
            </tr>
          `;
        } else {
          filtered.forEach(r => {
            tbodyContent += `
              <tr class="hover:bg-gray-50 transition border-b border-gray-100">
                <td class="px-6 py-4 whitespace-nowrap font-semibold text-indigo-600">${r.flat}</td>
                <td class="px-6 py-4 whitespace-nowrap text-gray-800 font-medium">
                  <div class="flex items-center gap-1.5">
                    <span>${r.name}</span>
                    <button onclick="window.SocietyApp.sendResidentNotification('${r.flat}', '${r.name}', '${r.role}')" class="text-indigo-400 hover:text-indigo-300 transition-colors p-0.5" title="Send WhatsApp Notification">
                      <i class="fa-regular fa-bell"></i>
                    </button>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full ${r.role === 'Owner' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}">
                    ${r.role}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${r.phone}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${r.email}</td>
                <td class="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-700">${r.members}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">${r.vehicle || '—'}</td>
              </tr>
            `;
          });
        }

        tabContent = `
          <div class="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h4 class="font-bold text-gray-800 text-md">Resident & Flat Directory</h4>
              <p class="text-[11px] text-gray-500">List of owners and tenants in wings A & B</p>
            </div>
            <div class="relative w-full md:w-64">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">🔍</span>
              <input type="text" id="resident-search-input" value="${this.state.residentFilter}" 
                     placeholder="Search flat, name, vehicle..." 
                     class="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border-gray-200">
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Flat</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                  <th class="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Members</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle No</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        `;
      } else if (tab === "helpers") {
        let helperRows = "";
        data.helperLogs.forEach(log => {
          helperRows += `
            <tr class="hover:bg-gray-50 transition border-b border-gray-100">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-semibold">${log.date}</td>
              <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-800">${log.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${log.role}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-750 font-mono">${log.checkIn}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-750 font-mono">${log.checkOut || '—'}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  ${log.status}
                </span>
              </td>
            </tr>
          `;
        });

        tabContent = `
          <div class="px-6 py-4 border-b border-gray-100">
            <h4 class="font-bold text-gray-800 text-md">Domestic Helper Attendance Log</h4>
            <p class="text-[11px] text-gray-500">Real-time gate check-in/out attendance for domestic staff</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">In Time</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Out Time</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${helperRows}
              </tbody>
            </table>
          </div>
        `;
      } else if (tab === "rules") {
        let rulesList = "";
        data.rules.forEach(rule => {
          rulesList += `
            <div class="p-3 border border-[var(--border-glass)] rounded-lg bg-black/25">
              <h5 class="font-bold text-indigo-400 text-xs flex items-center gap-1.5">
                ⚖️ ${rule.title}
              </h5>
              <p class="text-xs text-gray-300 mt-1">${rule.content}</p>
            </div>
          `;
        });

        tabContent = `
          <div class="px-6 py-4 border-b border-gray-100">
            <h4 class="font-bold text-gray-800 text-md">Society Bye-Laws & Rules</h4>
            <p class="text-[11px] text-gray-500">Regulations governing gate entry and maintenance limits</p>
          </div>
          <div class="p-4 flex flex-col gap-3">
            ${rulesList}
          </div>
        `;
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div class="flex border-b border-gray-100 bg-gray-50/70 p-1">
            <button onclick="window.SocietyDashboard.setDirectoryTab('residents')"
                    class="flex-1 py-2 text-center text-xs font-bold rounded-lg transition ${tab === 'residents' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-550 hover:text-gray-250'}">
              👥 Residents
            </button>
            <button onclick="window.SocietyDashboard.setDirectoryTab('helpers')"
                    class="flex-1 py-2 text-center text-xs font-bold rounded-lg transition ${tab === 'helpers' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-550 hover:text-gray-250'}">
              🧹 Helper Attendance
            </button>
            <button onclick="window.SocietyDashboard.setDirectoryTab('rules')"
                    class="flex-1 py-2 text-center text-xs font-bold rounded-lg transition ${tab === 'rules' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-550 hover:text-gray-250'}">
              📜 Society Rules
            </button>
          </div>
          <div>
            ${tabContent}
          </div>
        </div>
      `;

      if (tab === "residents") {
        const input = document.getElementById("resident-search-input");
        if (input) {
          input.focus();
          input.selectionStart = input.selectionEnd = input.value.length;
          
          input.addEventListener("input", (e) => {
            this.state.residentFilter = e.target.value;
            this.renderResidents();
          });
        }
      }
    },

    setDirectoryTab: function (tabVal) {
      this.state.directoryTab = tabVal;
      this.renderResidents();
    },

    // 4. Render Water Tanker Deliveries
    renderWaterTankers: function () {
      const container = document.getElementById("tankers-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const filtered = data.waterTankers.filter(t => {
        if (this.state.waterFilter === "flagged") return t.flagged;
        return true;
      });

      let tbodyContent = "";
      if (filtered.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="9" class="px-6 py-8 text-center text-gray-400">
              No matching water tanker deliveries.
            </td>
          </tr>
        `;
      } else {
        filtered.forEach(t => {
          const rowBg = t.flagged ? "bg-red-50 hover:bg-red-100/70" : "hover:bg-gray-50";
          const statusBadge = t.flagged 
            ? `<span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-red-100 text-red-800 animate-pulse border border-red-200">Flagged</span>` 
            : `<span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800">Normal</span>`;
          
          const actionBtn = t.flagged
            ? `<button onclick="window.SocietyDashboard.toggleTankerFlag('${t.id}')" class="px-3 py-1 bg-white hover:bg-red-200 text-red-600 font-semibold border border-red-200 rounded-lg text-xs transition">Dismiss Flag</button>`
            : `<button onclick="window.SocietyDashboard.toggleTankerFlag('${t.id}')" class="px-3 py-1 bg-white hover:bg-gray-100 text-gray-500 hover:text-red-500 font-medium border border-gray-200 rounded-lg text-xs transition">Flag Anomaly</button>`;

          tbodyContent += `
            <tr class="transition border-b border-gray-100 ${rowBg}">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${t.date}</td>
              <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-800">${t.supplier}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${t.capacity.toLocaleString()} L</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${t.timestamp}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${t.duration} mins</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${t.actualVolume.toLocaleString()} L</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm ${t.flagged && t.flagReason.includes("Shortage") ? 'text-red-600 font-bold' : 'text-gray-500'}">${t.flowRate} L/m</td>
              <td class="px-6 py-4 whitespace-nowrap">${statusBadge}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex items-center justify-end gap-2">
                  ${actionBtn}
                </div>
              </td>
            </tr>
            ${t.flagged ? `
              <tr class="bg-red-50/50">
                <td colspan="9" class="px-6 pb-4 pt-0 text-xs text-red-700 italic font-medium">
                  🚨 <strong>Reason:</strong> ${t.flagReason} | <strong>RWA Guard Log:</strong> "${t.notes}"
                </td>
              </tr>
            ` : ''}
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div class="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h3 class="font-bold text-gray-800 text-lg">Water Tanker Verification System</h3>
              <p class="text-xs text-gray-500">Cross-verifying invoiced capacities with digital flow meters</p>
            </div>
            <div class="flex items-center bg-gray-100 p-1 rounded-lg self-start">
              <button onclick="window.SocietyDashboard.setWaterFilter('all')" 
                      class="px-3 py-1.5 rounded-md text-xs font-semibold transition ${this.state.waterFilter === 'all' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-550 hover:text-gray-700'}">
                All logs
              </button>
              <button onclick="window.SocietyDashboard.setWaterFilter('flagged')" 
                      class="px-3 py-1.5 rounded-md text-xs font-semibold transition ${this.state.waterFilter === 'flagged' ? 'bg-white shadow-sm text-red-600' : 'text-gray-550 hover:text-red-700'}">
                Anomalies Only
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoiced Vol</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Metered Vol</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Flow Rate</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    // 5. Render Diesel Logs & Treasurer Validation Actions
    renderDieselLogs: function () {
      const container = document.getElementById("diesel-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const filtered = data.dieselLogs.filter(d => {
        if (this.state.dieselFilter === "pending") return !d.validated;
        if (this.state.dieselFilter === "validated") return d.validated;
        return true;
      });

      let tbodyContent = "";
      if (filtered.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="7" class="px-6 py-8 text-center text-gray-400">
              No matching diesel consumption logs.
            </td>
          </tr>
        `;
      } else {
        filtered.forEach(d => {
          const isPurchase = d.type === "Purchase";
          const rowBg = d.status && d.status.includes("Flagged") ? "bg-amber-50" : "hover:bg-gray-50";
          const qtyText = isPurchase ? `+${d.quantity} L` : `-${d.quantity} L`;
          const qtyColor = isPurchase ? "text-green-600 font-bold" : "text-amber-600 font-bold";

          let validationBadge = "";
          let actionBtn = "";

          if (d.validated) {
            validationBadge = `
              <div class="text-xs">
                <span class="px-2 py-0.5 inline-flex font-semibold rounded-full bg-green-100 text-green-800">Validated</span>
                <div class="text-[10px] text-gray-400 mt-0.5">${d.validatedBy}</div>
              </div>
            `;
            actionBtn = `<span class="text-xs text-gray-400">Completed</span>`;
          } else {
            const hasAlert = d.status && d.status.includes("Flagged");
            validationBadge = `
              <div class="text-xs">
                <span class="px-2 py-0.5 inline-flex font-semibold rounded-full ${hasAlert ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-650'}">
                  ${hasAlert ? 'Flagged Alert' : 'Pending'}
                </span>
                <div class="text-[10px] text-red-500 mt-0.5">${hasAlert ? d.status : ''}</div>
              </div>
            `;
            actionBtn = `<button onclick="window.SocietyDashboard.validateDieselLog('${d.id}')" 
                                 class="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-sm transition">
                          Approve/Validate
                        </button>`;
          }

          tbodyContent += `
            <tr class="transition border-b border-gray-100 ${rowBg}">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${d.date}</td>
              <td class="px-6 py-4 whitespace-nowrap font-medium">
                <span class="px-2 py-1 inline-flex text-xs font-semibold rounded-md ${isPurchase ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-orange-50 text-orange-700 border border-orange-200'}">
                  ${d.type}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm ${qtyColor}">${qtyText}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${d.runningHours ? `${d.runningHours} hrs` : '—'}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${d.consumptionRate ? `${d.consumptionRate} L/hr` : '—'}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-800">${d.cost > 0 ? `₹${d.cost.toLocaleString()}` : '—'}</td>
              <td class="px-6 py-4 text-xs text-gray-550 max-w-[200px] truncate" title="${d.notes}">${d.notes}</td>
              <td class="px-6 py-4 whitespace-nowrap">${validationBadge}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">${actionBtn}</td>
            </tr>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shadow-sm">
          <div class="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h3 class="font-bold text-gray-800 text-lg">Generator Fuel & Run-time Ledger</h3>
              <p class="text-xs text-gray-500">Monitoring diesel refills and audit logs against electricity outage run-time</p>
            </div>
            <div class="flex items-center bg-gray-100 p-1 rounded-lg self-start">
              <button onclick="window.SocietyDashboard.setDieselFilter('all')" 
                      class="px-3 py-1.5 rounded-md text-xs font-semibold transition ${this.state.dieselFilter === 'all' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-550 hover:text-gray-700'}">
                All Logs
              </button>
              <button onclick="window.SocietyDashboard.setDieselFilter('pending')" 
                      class="px-3 py-1.5 rounded-md text-xs font-semibold transition ${this.state.dieselFilter === 'pending' ? 'bg-white shadow-sm text-amber-700' : 'text-gray-550 hover:text-gray-700'}">
                Pending Approval
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Event</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Fuel Qty</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">DG Run</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rate</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cost</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Audit Notes</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Treasurer Status</th>
                  <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    // UI Interactive Event Handlers
    setWaterFilter: function (filterVal) {
      this.state.waterFilter = filterVal;
      this.renderWaterTankers();
    },

    setDieselFilter: function (filterVal) {
      this.state.dieselFilter = filterVal;
      this.renderDieselLogs();
    },

    toggleTankerFlag: function (tankerId) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const index = data.waterTankers.findIndex(t => t.id === tankerId);
      if (index !== -1) {
        const t = data.waterTankers[index];
        t.manualOverride = true;
        t.flagged = !t.flagged;
        if (t.flagged) {
          t.status = "Flagged";
          t.flagReason = "Manual Alert Flagged by RWA Auditor";
        } else {
          t.status = "Normal";
          t.flagReason = "";
        }
        this.renderAll();
      }
    },

    validateDieselLog: function (logId) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const index = data.dieselLogs.findIndex(d => d.id === logId);
      if (index !== -1) {
        const d = data.dieselLogs[index];
        d.validated = true;
        d.validatedBy = data.metadata.societyName.includes("Vardhaman") ? "Ramesh Gokhale (Treasurer)" : "Vijay Mishra (Treasurer)";
        // Capture today's date in local system context (2026-06-03 or today)
        d.validationDate = new Date().toISOString().split('T')[0];
        if (d.status) {
          delete d.status; // Clear status warning once validated
        }
        this.renderAll();
      }
    },

    // Render Defaulters Table (New for Phase 2)
    renderDefaulters: function () {
      const container = document.getElementById("defaulters-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      let tbodyContent = "";
      if (data.defaulters.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="5" class="px-6 py-8 text-center text-gray-400 bg-gray-50/20">
              No defaulters registered.
            </td>
          </tr>
        `;
      } else {
        data.defaulters.forEach(d => {
          const rowBg = d.paid ? "bg-green-50/30 hover:bg-green-50/50" : "hover:bg-gray-50";
          const statusBadge = d.paid
            ? `<span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800">Paid</span>`
            : `<span class="px-2.5 py-1 inline-flex text-xs font-semibold rounded-full bg-red-100 text-red-800 animate-pulse border border-red-200">Unpaid</span>`;

          let actionButtons = "";
          if (d.paid) {
            actionButtons = `<span class="text-xs text-gray-400">Validated</span>`;
          } else {
            const alertText = d.alertSent ? "Resend Alert" : "UPI Alert";
            const alertClass = d.alertSent ? "bg-amber-600 hover:bg-amber-700" : "bg-indigo-600 hover:bg-indigo-700";
            actionButtons = `
              <div class="flex items-center justify-end gap-1.5">
                <button onclick="window.SocietyDashboard.sendUPIAlert('${d.flat}')" 
                        class="px-2.5 py-1 text-white font-semibold rounded-lg text-xs shadow-sm transition ${alertClass}">
                  ${alertText}
                </button>
                <button onclick="window.SocietyDashboard.markAsPaid('${d.flat}')" 
                        class="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg text-xs shadow-sm transition">
                  Mark Paid
                </button>
              </div>
            `;
          }

          tbodyContent += `
            <tr class="transition border-b border-gray-100 ${rowBg}">
              <td class="px-6 py-4 whitespace-nowrap font-semibold text-indigo-600">${d.flat}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-800 font-medium">${d.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-bold">₹${d.dueAmount.toLocaleString()}</td>
              <td class="px-6 py-4 whitespace-nowrap">${statusBadge}</td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                ${actionButtons}
              </td>
            </tr>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-bold text-gray-800 text-lg">Maintenance Fee Defaulters</h3>
            <p class="text-xs text-gray-500">Track outstanding maintenance dues and send payment link alerts</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Flat</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Amount</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    // Render Rules Configuration form (New for Phase 2)
    renderRulesConfig: function () {
      const container = document.getElementById("rules-config-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const rc = data.rulesConfig;

      container.innerHTML = `
        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3 mb-6">
          <div>
            <h3 class="font-bold text-gray-800 text-lg">Audit & Anomaly Threshold Rules</h3>
            <p class="text-xs text-gray-500">Configure parameters for automatic gate log checking</p>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label class="block text-gray-500 mb-1 font-medium font-semibold">Min Decant (Mins)</label>
              <input type="number" id="cfg-min-decant" value="${rc.minTankerDecantMinutes}" 
                     class="w-full px-2 py-1.5 border rounded text-gray-800 bg-gray-50 border-gray-200">
            </div>
            <div>
              <label class="block text-gray-500 mb-1 font-medium font-semibold">Max Shortage %</label>
              <input type="number" id="cfg-max-shortage" value="${rc.maxAllowedWaterShortagePercent}" 
                     class="w-full px-2 py-1.5 border rounded text-gray-800 bg-gray-50 border-gray-200">
            </div>
            <div>
              <label class="block text-gray-500 mb-1 font-medium font-semibold">Safe Hours Start (AM)</label>
              <input type="number" id="cfg-safe-start" value="${rc.safeDeliveryStartHour}" 
                     class="w-full px-2 py-1.5 border rounded text-gray-800 bg-gray-50 border-gray-200">
            </div>
            <div>
              <label class="block text-gray-500 mb-1 font-medium font-semibold">Safe Hours End (24h)</label>
              <input type="number" id="cfg-safe-end" value="${rc.safeDeliveryEndHour}" 
                     class="w-full px-2 py-1.5 border rounded text-gray-800 bg-gray-50 border-gray-200">
            </div>
            <div class="col-span-2">
              <label class="block text-gray-500 mb-1 font-medium font-semibold">Max DG Fuel Rate (L/hr)</label>
              <input type="number" step="0.1" id="cfg-max-dg-rate" value="${rc.maxDgFuelRateLhr}" 
                     class="w-full px-2 py-1.5 border rounded text-gray-800 bg-gray-50 border-gray-200">
            </div>
          </div>
          <button onclick="window.SocietyDashboard.updateThresholds()" 
                  class="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition">
            Apply Threshold Rules
          </button>
        </div>
      `;
    },

    updateThresholds: function () {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const minDecant = parseInt(document.getElementById("cfg-min-decant").value);
      const maxShortage = parseInt(document.getElementById("cfg-max-shortage").value);
      const safeStart = parseInt(document.getElementById("cfg-safe-start").value);
      const safeEnd = parseInt(document.getElementById("cfg-safe-end").value);
      const maxDgRate = parseFloat(document.getElementById("cfg-max-dg-rate").value);

      if (!isNaN(minDecant)) data.rulesConfig.minTankerDecantMinutes = minDecant;
      if (!isNaN(maxShortage)) data.rulesConfig.maxAllowedWaterShortagePercent = maxShortage;
      if (!isNaN(safeStart)) data.rulesConfig.safeDeliveryStartHour = safeStart;
      if (!isNaN(safeEnd)) data.rulesConfig.safeDeliveryEndHour = safeEnd;
      if (!isNaN(maxDgRate)) data.rulesConfig.maxDgFuelRateLhr = maxDgRate;

      // Clear overrides if rules change, so that the rules apply cleanly
      data.waterTankers.forEach(t => delete t.manualOverride);
      data.dieselLogs.forEach(d => delete d.manualOverride);

      this.renderAll();
    },

    sendUPIAlert: function (flatNo) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const d = data.defaulters.find(x => x.flat === flatNo);
      if (d) {
        d.alertSent = true;
        this.renderAll();

        // Send simulated WhatsApp alert to the resident
        const waMessages = document.getElementById("wa-messages-container");
        if (waMessages) {
          const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          waMessages.innerHTML += `
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--warning); background: hsla(38, 92%, 50%, 0.1);">
              <span style="color: var(--warning); font-size: 0.75rem; text-transform: uppercase;">💸 Payment Reminder</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Dear **${d.name}** (Flat ${d.flat}),<br><br>
                This is a friendly reminder from ${data.metadata.societyName}. Your maintenance dues of **₹${d.dueAmount.toLocaleString()}** are currently outstanding.<br><br>
                Please use the UPI payment link below to clear your dues immediately:<br>
                <a href="#" onclick="event.preventDefault(); window.SocietyApp.openGPayModal(${d.dueAmount}, '${d.flat}')" class="text-indigo-400 underline font-semibold mt-2 inline-block hover:text-indigo-300 font-bold">👉 Click here to Pay ₹${d.dueAmount} via UPI</a>
              </span>
              <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
            </div>
          `;
          const waBody = document.getElementById("wa-chat-body");
          if (waBody) waBody.scrollTop = waBody.scrollHeight;
        }
      }
    },

    markAsPaid: function (flatNo) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const d = data.defaulters.find(x => x.flat === flatNo);
      if (d) {
        d.paid = true;
        this.renderAll();

        // Send simulated WhatsApp alert confirmation
        const waMessages = document.getElementById("wa-messages-container");
        if (waMessages) {
          const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          waMessages.innerHTML += `
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--success); background: hsla(142, 70%, 45%, 0.1);">
              <span style="color: var(--success); font-size: 0.75rem; text-transform: uppercase;">✅ Payment Confirmed</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Thank you! Payment of **₹${d.dueAmount.toLocaleString()}** for Flat **${d.flat}** has been successfully received and validated.<br><br>
                RWA receipt number: **REC-${Math.floor(100000 + Math.random() * 900000)}**
              </span>
              <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
            </div>
          `;
          const waBody = document.getElementById("wa-chat-body");
          if (waBody) waBody.scrollTop = waBody.scrollHeight;
        }
      }
    },

    renderTrustDirectory: function () {
      const container = document.getElementById("trust-directory-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      let tbodyContent = "";
      if (!data.trustDirectory || data.trustDirectory.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="6" class="px-6 py-8 text-center text-gray-400">No trust directory data available.</td>
          </tr>
        `;
      } else {
        data.trustDirectory.forEach(v => {
          tbodyContent += `
            <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
              <td class="px-6 py-4 whitespace-nowrap font-semibold text-indigo-650">${v.category}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-800 font-medium">${v.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-650">${v.phone}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-550">${v.availability}</td>
              <td class="px-6 py-4 whitespace-nowrap text-amber-500 font-semibold">⭐ ${v.rating}</td>
              <td class="px-6 py-4 text-gray-550 max-w-[200px] truncate" title="${v.reviews[0]?.comment || ''}">
                "${v.reviews[0]?.comment || 'No reviews'}"
              </td>
            </tr>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-2 shadow-sm">
          <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-bold text-gray-800 text-lg">Trust Directory</h3>
            <p class="text-xs text-gray-500">Verified local service providers recommended by RWA residents</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Availability</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Top Review</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    renderHelperAttendance: function () {
      const container = document.getElementById("helper-attendance-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      let tbodyContent = "";
      const logs = data.helperLogs || data.helperAttendance || [];

      if (logs.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="7" class="px-6 py-8 text-center text-gray-400">No attendance logs found for today.</td>
          </tr>
        `;
      } else {
        logs.forEach(l => {
          const checkOutText = l.checkOut || "—";
          const statusBadge = l.status === "Present" || l.status.includes("Active")
            ? `<span class="px-2 py-0.5 inline-flex text-[10px] font-semibold rounded bg-green-100 text-green-800">Present</span>`
            : `<span class="px-2 py-0.5 inline-flex text-[10px] font-semibold rounded bg-gray-100 text-gray-650">${l.status}</span>`;

          tbodyContent += `
            <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
              <td class="px-6 py-4 whitespace-nowrap text-gray-550 font-mono">${l.id}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-850 font-medium">${l.name}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-650">${l.role || l.category || 'Helper'}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-550 font-semibold text-indigo-650">${l.flat || 'All Towers'}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-600 font-mono">${l.checkIn}</td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-650 font-mono">${checkOutText}</td>
              <td class="px-6 py-4 whitespace-nowrap">${statusBadge}</td>
            </tr>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-2 shadow-sm">
          <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-bold text-gray-800 text-lg">Helper & Maid Attendance Log</h3>
            <p class="text-xs text-gray-500">Real-time gate check-in/out log for domestic staff</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Log ID</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Flat</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check In</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check Out</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },

    renderMarketplace: function () {
      const container = document.getElementById("marketplace-container");
      if (!container) return;

      const db = global.SocietyData;
      const listings = db.marketplaceListings || [];

      let gridContent = "";
      if (listings.length === 0) {
        gridContent = `
          <div class="col-span-full py-8 text-center text-gray-400">
            No marketplace listings available in Nagpur.
          </div>
        `;
      } else {
        listings.forEach(item => {
          gridContent += `
            <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between hover:bg-gray-50 transition">
              <div>
                <div class="flex justify-between items-start mb-2">
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    ${item.category}
                  </span>
                  <span class="text-xs font-bold text-green-600">₹${item.price.toLocaleString()}</span>
                </div>
                <h4 class="font-bold text-gray-800 text-sm mb-1">${item.title}</h4>
                <p class="text-xs text-gray-550 mb-2 leading-relaxed">${item.description}</p>
              </div>
              <div class="mt-3 pt-2 border-t border-gray-100 text-[10px] text-gray-550 flex flex-col gap-1">
                <div class="flex justify-between">
                  <span>📍 ${item.location}</span>
                  <span>📅 ${item.date}</span>
                </div>
                <div class="flex justify-between items-center mt-1">
                  <span>👤 ${item.seller}</span>
                  <button onclick="alert('Simulated WhatsApp Chat opened with seller ${item.seller} (${item.phone}) for ${item.title}')" class="px-2.5 py-1 bg-indigo-650 hover:bg-indigo-750 text-white rounded text-[10px] font-semibold transition">
                    Contact
                  </button>
                </div>
              </div>
            </div>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-2 shadow-sm">
          <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-bold text-gray-800 text-lg">Nagpur Local Buy & Sell Marketplace</h3>
            <p class="text-xs text-gray-500">Local classified listings from Manish Nagar, Wardha Road, and Nagpur neighbors</p>
          </div>
          <div class="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            ${gridContent}
          </div>
        </div>
      `;
    },

    renderVendorAudits: function () {
      const container = document.getElementById("vendor-audits-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const audits = data.vendorAudits || [];

      let tbodyContent = "";
      if (audits.length === 0) {
        tbodyContent = `
          <tr>
            <td colspan="5" class="px-6 py-8 text-center text-gray-400">
              No vendor audits recorded.
            </td>
          </tr>
        `;
      } else {
        audits.forEach(v => {
          let statusColor = "bg-green-100 text-green-800";
          if (v.status === "Under Review") statusColor = "bg-amber-100 text-amber-800";
          else if (v.status === "Blacklisted" || v.status === "Warning") statusColor = "bg-red-100 text-red-800 animate-pulse border border-red-200";

          tbodyContent += `
            <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
              <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-800">${v.name}</td>
              <td class="px-6 py-4 whitespace-nowrap font-bold text-gray-750">₹${v.pricePerTanker.toLocaleString()}</td>
              <td class="px-6 py-4 whitespace-nowrap text-red-500 font-semibold">${v.shortages}</td>
              <td class="px-6 py-4 whitespace-nowrap text-amber-600 font-semibold">${v.violations}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2.5 py-1 inline-flex text-[10px] font-bold rounded-full ${statusColor}">
                  ${v.status}
                </span>
              </td>
            </tr>
          `;
        });
      }

      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-2 shadow-sm">
          <div class="px-6 py-4 border-b border-gray-100">
            <h3 class="font-bold text-gray-800 text-lg">RWA Water Supplier Vendor Audits</h3>
            <p class="text-xs text-gray-500">Comparative reliability metrics of current tanker service providers</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Supplier Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Avg Tanker Price</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Volume Shortages</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rule Violations</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reliability Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${tbodyContent}
              </tbody>
            </table>
          </div>
        </div>
    },

    renderTreasury: function () {
      const container = document.getElementById("treasury-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const reserves = data.treasuryReserves;
      const FDs = data.fixedDeposits || [];
      const ledger = data.monthlyLedger || [];

      // Calculate totals
      reserves.totalReserves = reserves.cashInHand + reserves.bankBalance;

      let fdRows = "";
      FDs.forEach(fd => {
        fdRows += `
          <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
            <td class="px-4 py-3 whitespace-nowrap text-gray-550 font-mono font-semibold">${fd.accNo}</td>
            <td class="px-4 py-3 whitespace-nowrap font-medium text-gray-800">${fd.bank}</td>
            <td class="px-4 py-3 whitespace-nowrap text-gray-900 font-bold">₹${fd.principal.toLocaleString()}</td>
            <td class="px-4 py-3 whitespace-nowrap text-indigo-650 font-semibold">${fd.rate}%</td>
            <td class="px-4 py-3 whitespace-nowrap text-gray-600">${fd.tenorMonths} Mo</td>
            <td class="px-4 py-3 whitespace-nowrap text-gray-650 font-mono text-[10px]">${fd.maturityDate}</td>
            <td class="px-4 py-3 whitespace-nowrap text-green-600 font-bold">₹${fd.interestAccrued.toLocaleString()}</td>
          </tr>
        `;
      });

      let ledgerRows = "";
      ledger.forEach(l => {
        ledgerRows += `
          <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
            <td class="px-4 py-3 whitespace-nowrap font-bold text-gray-800">${l.month}</td>
            <td class="px-4 py-3 whitespace-nowrap text-green-600 font-bold">+₹${l.collections.toLocaleString()}</td>
            <td class="px-4 py-3 whitespace-nowrap text-red-500 font-semibold">-₹${l.operationalOutflow.toLocaleString()}</td>
            <td class="px-4 py-3 whitespace-nowrap text-indigo-600 font-bold">₹${l.netSavings.toLocaleString()}</td>
          </tr>
        `;
      });

      container.innerHTML = `
        <div class="space-y-4">
          <!-- Reserves Cards Grid -->
          <div class="grid grid-cols-3 gap-2 mt-2">
            <div class="bg-indigo-950/40 p-3 rounded-lg border border-indigo-500/20 text-center">
              <span class="text-[9px] font-bold text-indigo-300 uppercase tracking-wider block">Cash in Hand</span>
              <span class="text-xs font-black text-white mt-1 block">₹${reserves.cashInHand.toLocaleString()}</span>
            </div>
            <div class="bg-emerald-950/40 p-3 rounded-lg border border-emerald-500/20 text-center">
              <span class="text-[9px] font-bold text-emerald-300 uppercase tracking-wider block">Bank Balance</span>
              <span class="text-xs font-black text-white mt-1 block">₹${reserves.bankBalance.toLocaleString()}</span>
            </div>
            <div class="bg-amber-950/40 p-3 rounded-lg border border-amber-500/20 text-center">
              <span class="text-[9px] font-bold text-amber-300 uppercase tracking-wider block">Total Reserves</span>
              <span class="text-xs font-black text-white mt-1 block">₹${reserves.totalReserves.toLocaleString()}</span>
            </div>
          </div>

          <!-- Fixed Deposits Block -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shadow-sm">
            <div class="px-4 py-3 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <div>
                <h3 class="font-bold text-gray-800 text-sm">RWA Active Fixed Deposits</h3>
                <p class="text-[10px] text-gray-500">Accruing interest with nationalized & private Nagpur banks</p>
              </div>
              <span class="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">Reserves Secured</span>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Acc No</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Bank</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Principal</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Rate</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Tenor</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Maturity</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Interest</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${fdRows}
                </tbody>
              </table>
            </div>
          </div>

          <!-- FD Interactive Yield Calculator -->
          <div class="glass-card">
            <div class="card-title text-xs">
              <i class="fa-solid fa-calculator text-accent"></i>
              <span>Surplus Reserves Yield Calculator</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label class="block text-[9px] text-gray-400 mb-0.5">FD Amount (₹)</label>
                <input type="number" id="calc-fd-principal" class="w-full bg-black/40 border border-[var(--border-glass)] rounded px-2 py-1 text-white text-[11px]" value="50000">
              </div>
              <div>
                <label class="block text-[9px] text-gray-400 mb-0.5">Interest Rate (% p.a.)</label>
                <input type="number" step="0.1" id="calc-fd-rate" class="w-full bg-black/40 border border-[var(--border-glass)] rounded px-2 py-1 text-white text-[11px]" value="7.2">
              </div>
              <div>
                <label class="block text-[9px] text-gray-400 mb-0.5">Tenor (Months)</label>
                <input type="number" id="calc-fd-tenor" class="w-full bg-black/40 border border-[var(--border-glass)] rounded px-2 py-1 text-white text-[11px]" value="12">
              </div>
            </div>
            <div class="flex justify-between items-center text-xs pt-1">
              <span class="text-gray-400 font-semibold">Interest Yield: <strong class="text-green-500 font-bold" id="calc-fd-interest-display">₹3,600</strong></span>
              <button onclick="window.SocietyApp.simulateFDYield()" class="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-semibold transition">
                Calculate Yield
              </button>
            </div>
          </div>

          <!-- Ledger Cash Flow Block -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shadow-sm">
            <div class="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <h3 class="font-bold text-gray-800 text-sm">Monthly Cash Flow Statements</h3>
              <p class="text-[10px] text-gray-500">General ledger accounts summarizing inflows and expenditures</p>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Month</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Collections</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Expenses</th>
                    <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Net Surplus</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${ledgerRows}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    },

    renderWasteLogs: function () {
      const container = document.getElementById("waste-container");
      if (!container) return;

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const env = data.environmentalStats;
      const comp = data.wasteCompliance;
      const violations = data.wasteViolations || [];

      let statsCards = `
        <div class="grid grid-cols-3 gap-2 mt-2">
          <div class="bg-emerald-950/40 p-3 rounded-lg border border-emerald-500/20 text-center">
            <span class="text-[9px] font-bold text-emerald-300 uppercase tracking-wider block">Organic Compost Generated</span>
            <span class="text-xs font-black text-white mt-1 block">${env.compostGeneratedKg} kg</span>
          </div>
          <div class="bg-green-950/40 p-3 rounded-lg border border-green-500/20 text-center">
            <span class="text-[9px] font-bold text-green-300 uppercase tracking-wider block">Recycled Waste</span>
            <span class="text-xs font-black text-white mt-1 block">${env.recycledWasteKg} kg</span>
          </div>
          <div class="bg-teal-950/40 p-3 rounded-lg border border-teal-500/20 text-center">
            <span class="text-[9px] font-bold text-teal-300 uppercase tracking-wider block">Carbon Savings</span>
            <span class="text-xs font-black text-white mt-1 block">${env.carbonSavingsKg} kg CO₂</span>
          </div>
        </div>
      `;

      let complianceRows = `
        <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
          <td class="px-4 py-3 whitespace-nowrap font-medium text-gray-800">Tower A</td>
          <td class="px-4 py-3 whitespace-nowrap text-green-600 font-bold">${comp.towerA.wet}%</td>
          <td class="px-4 py-3 whitespace-nowrap text-indigo-650 font-semibold">${comp.towerA.dry}%</td>
        </tr>
        <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
          <td class="px-4 py-3 whitespace-nowrap font-medium text-gray-800">Tower B</td>
          <td class="px-4 py-3 whitespace-nowrap text-green-600 font-bold">${comp.towerB.wet}%</td>
          <td class="px-4 py-3 whitespace-nowrap text-indigo-650 font-semibold">${comp.towerB.dry}%</td>
        </tr>
      `;

      let complianceTable = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shadow-sm">
          <div class="px-4 py-3 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
            <div>
              <h3 class="font-bold text-gray-800 text-sm">Wing Compliance Ratings (Wet vs Dry)</h3>
              <p class="text-[10px] text-gray-500">Waste segregation compliance percentage by tower wing</p>
            </div>
            <span class="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">Swachh Bharat Norms</span>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Wing / Tower</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Wet Waste Compliance</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Dry Waste Compliance</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${complianceRows}
              </tbody>
            </table>
          </div>
        </div>
      `;

      let violationRows = "";
      if (violations.length === 0) {
        violationRows = `
          <tr>
            <td colspan="6" class="px-4 py-6 text-center text-gray-400 text-xs">No active waste infractions.</td>
          </tr>
        `;
      } else {
        violations.forEach(v => {
          const statusBadge = v.paid
            ? `<span class="px-2 py-0.5 inline-flex text-[10px] font-semibold rounded bg-green-100 text-green-800">Paid</span>`
            : `<span class="px-2 py-0.5 inline-flex text-[10px] font-semibold rounded bg-red-100 text-red-800 border border-red-200 animate-pulse">Unpaid</span>`;
          
          let payAction = v.paid
            ? `<span class="text-xs text-gray-400">Validated</span>`
            : `<button onclick="window.SocietyDashboard.payWasteFine('${v.id}')" class="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg text-xs shadow-sm transition">Mark Paid</button>`;

          violationRows += `
            <tr class="hover:bg-gray-50 transition border-b border-gray-100 text-xs">
              <td class="px-4 py-3 whitespace-nowrap text-indigo-650 font-mono font-semibold">${v.flat}</td>
              <td class="px-4 py-3 whitespace-nowrap font-medium text-gray-800">${v.residentName || 'Resident'}</td>
              <td class="px-4 py-3 text-gray-650 max-w-[150px] truncate" title="${v.infraction}">${v.infraction}</td>
              <td class="px-4 py-3 whitespace-nowrap text-red-500 font-bold">₹${v.fineAmount}</td>
              <td class="px-4 py-3 whitespace-nowrap">${statusBadge}</td>
              <td class="px-4 py-3 whitespace-nowrap text-right">${payAction}</td>
            </tr>
          `;
        });
      }

      let violationsBlock = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden shadow-sm">
          <div class="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
            <h3 class="font-bold text-gray-800 text-sm">Active Garbage Penalty Violations</h3>
            <p class="text-[10px] text-gray-500">Fines issued for improper segregation or littering</p>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Flat</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Resident</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Infraction Detail</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Fine</th>
                  <th class="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-4 py-2 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                ${violationRows}
              </tbody>
            </table>
          </div>
        </div>
      `;

      container.innerHTML = `
        <div class="space-y-4">
          ${statsCards}
          ${complianceTable}
          ${violationsBlock}
        </div>
      `;
    },

    payWasteFine: function (violationId) {
      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (!data) return;

      const v = data.wasteViolations.find(x => x.id === violationId);
      if (v) {
        v.paid = true;
        if (data.treasuryReserves) {
          data.treasuryReserves.bankBalance += v.fineAmount;
          data.treasuryReserves.totalReserves = data.treasuryReserves.cashInHand + data.treasuryReserves.bankBalance;
        }
        this.renderAll();

        // Send simulated WhatsApp alert confirmation
        const waMessages = document.getElementById("wa-messages-container");
        if (waMessages) {
          const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          waMessages.innerHTML += `
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--success); background: hsla(142, 70%, 45%, 0.1);">
              <span style="color: var(--success); font-size: 0.75rem; text-transform: uppercase;">✅ Penalty Paid</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Fine of **₹${v.fineAmount.toLocaleString()}** for Flat **${v.flat}** (${v.residentName}) has been marked as paid.<br><br>
                Infraction: *${v.infraction}*<br>
                RWA Receipt: **REC-WV-${Math.floor(100000 + Math.random() * 900000)}**
              </span>
              <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
            </div>
          `;
          const waBody = document.getElementById("wa-chat-body");
          if (waBody) waBody.scrollTop = waBody.scrollHeight;
        }
      }
    }
  };

  global.SocietyDashboard = Dashboard;

})(typeof window !== 'undefined' ? window : global);
