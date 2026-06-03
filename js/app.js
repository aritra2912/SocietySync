/**
 * SocietySync - Main Coordinator Application
 * Tying state, speech, concierge, dashboard rendering, and simulated WhatsApp alerts together.
 */

(function (global) {
  'use strict';

  const App = {
    state: {
      activeLeftTab: 'guard', // 'guard', 'rwa', 'concierge'
      activeScenario: 1,
      activeSocietyKey: 'vardhaman',
      currentVisitor: {
        flat: 'B-203',
        name: 'Amit',
        type: 'Swiggy Delivery',
        status: 'Waiting Approval',
        passCode: '#203-S'
      },
      metrics: {
        approved: 42,
        pending: 3,
        occupied: 188
      },
      directorySubview: 'residents',
      gpayAmount: 0,
      gpayFlat: '',
      gpayPinEntered: ''
    },

    init: function () {
      // 1. Setup tab switching click handlers
      this.bindEvents();

      // 2. Load speech recognition
      if (global.SocietySpeech) {
        global.SocietySpeech.init(
          // On Result
          (transcript, parsed) => {
            this.handleVoiceResult(transcript, parsed);
          },
          // On Status/UI update
          (statusText, isRecording) => {
            this.updateMicUI(statusText, isRecording);
          }
        );
      }

      // 3. Initialize RWA Dashboard databases
      if (global.SocietyDashboard) {
        global.SocietyDashboard.init();
      }

      // 4. Set initial view
      this.switchLeftTab('guard');
      this.switchScenario(1);
    },

    bindEvents: function () {
      // Keypad manual verification button click
      const verifyBtn = document.getElementById("keypad-verify-btn");
      if (verifyBtn) {
        verifyBtn.addEventListener("click", () => this.handleKeypadSubmit());
      }
    },

    // Switch tabs on the LEFT phone simulator
    switchLeftTab: function (tabId) {
      this.state.activeLeftTab = tabId;

      // Toggle tab buttons visual classes
      const tabs = ['guard', 'rwa', 'concierge'];
      tabs.forEach(t => {
        const btn = document.getElementById(`tab-btn-${t}`);
        const view = document.getElementById(`view-${t}`);
        if (t === tabId) {
          if (btn) btn.classList.add('active');
          if (view) view.style.display = 'block';
        } else {
          if (btn) btn.classList.remove('active');
          if (view) view.style.display = 'none';
        }
      });

      // Special re-renders on switching
      if (tabId === 'rwa' && global.SocietyDashboard) {
        global.SocietyDashboard.renderAll();
      }
    },

    // Trigger scenario simulations for the recruiter
    switchScenario: function (scenarioId) {
      this.state.activeScenario = scenarioId;

      // Toggle active classes on scenario buttons
      const buttons = document.querySelectorAll('.scenario-btn');
      buttons.forEach((btn, idx) => {
        if (idx + 1 === scenarioId) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      const waMessages = document.getElementById("wa-messages-container");
      const waTitle = document.getElementById("wa-chat-title");
      const waStatus = document.getElementById("wa-chat-status");

      // Reset Guard mic UI
      this.updateMicUI('Tap Mic to Speak', false);

      switch (scenarioId) {
        case 1:
          // Scenario 1: Guard Voice Input (Swiggy for B-203)
          this.switchLeftTab('guard');
          this.state.currentVisitor = {
            flat: 'B-203',
            name: 'Amit',
            type: 'Swiggy Delivery',
            status: 'Waiting Approval',
            passCode: '#203-S'
          };
          this.updateGuardFields('B-203', 'Swiggy Delivery', 'Amit');
          document.getElementById("voice-transcript").innerText = '"Swiggy delivery boy Amit for Flat B-203."';
          
          // Setup WhatsApp Alert
          waTitle.innerText = "SocietySync Alerts";
          waStatus.innerText = "Vardhaman Heights Gate Office";
          
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming">
              <span>Hello Resident, you will receive real-time visitor gate pass approvals and utility billing audits on this verified channel.</span>
              <div class="wa-msg-meta"><span class="wa-time">09:00 AM</span></div>
            </div>
            <div class="wa-template" id="wa-alert-card">
              <div class="wa-template-header">
                <i class="fa-solid fa-shield-halved"></i>
                <span>SOCIETYSYNC ACCESS ALERT</span>
              </div>
              <div class="wa-template-body">
                A visitor named <strong>Amit</strong> (Swiggy Delivery) is at Gate 1 requesting entry to your Flat <strong>B-203</strong>.
              </div>
              <div class="wa-template-actions">
                <button class="wa-btn primary" onclick="window.SocietyApp.approveGatePass()">Approve</button>
                <button class="wa-btn danger-text" onclick="window.SocietyApp.denyGatePass()">Reject</button>
              </div>
            </div>
          `;
          break;

        case 2:
          // Scenario 2: Water Tanker Anomaly audit
          this.switchLeftTab('rwa');
          waTitle.innerText = "Vardhaman Heights Treasurer Alerts";
          waStatus.innerText = "Verified Account";
          
          // Filter RWA dashboard to show flagged water tankers
          if (global.SocietyDashboard) {
            global.SocietyDashboard.state.waterFilter = "flagged";
            global.SocietyDashboard.renderAll();
          }

          // Trigger automated WhatsApp notification of water fraud
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--danger); background: hsla(350, 80%, 55%, 0.1);">
              <span style="color: var(--danger); font-size: 0.75rem; text-transform: uppercase;">🚨 System Fraud Alert</span>
              <span style="margin-top: 4px; display: block; font-weight: normal;">
                **Water Tanker Delivery Log Anomaly Detected**:<br><br>
                Supplier: **Orange City Tankers** (ID: WT-2026-003)<br>
                Capacity: 10,000 Liters<br>
                Decanting Duration: **5 minutes** (Standard: 30-40 mins)<br>
                Actual Unloaded Volume: **1,200 Liters** (Mismatched volume/Ghost Delivery)<br><br>
                *Actions Required: Verify invoice padding with supplier.*
              </span>
              <div class="wa-msg-meta"><span class="wa-time">09:32 AM</span></div>
            </div>
          `;
          break;

        case 3:
          // Scenario 3: RWA Broadcast Notice
          this.switchLeftTab('rwa');
          waTitle.innerText = "Vardhaman Heights Broadcasts";
          waStatus.innerText = "RWA Admin Announcements";

          // Pre-draft broadcast template inside chat
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming" style="border-left: 4px solid var(--primary); background: hsla(250, 89%, 65%, 0.1);">
              <span style="color: var(--accent); font-size: 0.75rem; text-transform: uppercase; font-weight: 700;">📢 RWA Committee Notice</span>
              <span style="margin-top: 4px; display: block;">
                Dear Residents,<br><br>
                Please note that **Elevator A in Tower 2** will be closed for maintenance tomorrow between **10:00 AM and 02:00 PM**.<br><br>
                Please utilize Elevator B during this duration. We apologize for the inconvenience.<br><br>
                *— Vardhaman Heights RWA Executive Committee*
              </span>
              <div class="wa-msg-meta"><span class="wa-time">09:40 AM</span></div>
            </div>
          `;
          break;

        case 4:
          // Scenario 4: AI Concierge query search
          this.switchLeftTab('concierge');
          waTitle.innerText = "SocietySync AI Concierge";
          waStatus.innerText = "Automated AI Assistant";

          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming">
              <span>Hello! Ask me any questions about Vardhaman Heights rules, billing ledgers, or search our trust directory for local plumbers, electricians, or helpers.</span>
              <div class="wa-msg-meta"><span class="wa-time">09:00 AM</span></div>
            </div>
          `;
          
          // Suggest a question inside concierge input and auto-submit it
          setTimeout(() => {
            const conciergeInput = document.getElementById("ai-input-field");
            if (conciergeInput) {
              conciergeInput.value = "Find me a plumber";
              this.submitConciergeQuery("Find me a plumber");
            }
          }, 800);
          break;

        case 5:
          // Scenario 5: UPI Reminder
          this.switchLeftTab('rwa');
          waTitle.innerText = "SocietySync Payments";
          waStatus.innerText = "Vardhaman Heights RWA Billing";
          
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--warning); background: hsla(38, 92%, 50%, 0.1);">
              <span style="color: var(--warning); font-size: 0.75rem; text-transform: uppercase;">💸 Maintenance Due Reminder</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Dear **Manoj Wankhede** (Flat B-203),<br><br>
                Your maintenance dues of **₹4,500.00** are outstanding for the quarter.<br><br>
                Please pay immediately using the secure UPI payment button below to avoid late fees.
              </span>
              <div class="wa-template-actions mt-2">
                <button class="wa-btn primary" onclick="window.SocietyApp.openGPayModal(4500, 'B-203')">
                  Pay ₹4,500 via UPI
                </button>
              </div>
              <div class="wa-msg-meta"><span class="wa-time">10:00 AM</span></div>
            </div>
          `;
          break;

        case 6:
          // Scenario 6: Adjust Audit Limits
          this.switchLeftTab('rwa');
          waTitle.innerText = "RWA Configuration Audits";
          waStatus.innerText = "System Audit Settings";
          
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming">
              <span>RWA Audit Settings Scenario active. Use the <strong>RWA Audit Settings</strong> panel in the left view to adjust thresholds for tankers and generator run rate.</span>
              <div class="wa-msg-meta"><span class="wa-time">10:05 AM</span></div>
            </div>
          `;
          break;

        case 7:
          // Scenario 7: SaaS Society Switch (activates RWA, auto-switches to Radhey Krishna Township)
          this.switchLeftTab('rwa');
          this.changeActiveSociety('radhey_krishna');
          
          waTitle.innerText = "SocietySync SaaS Portal";
          waStatus.innerText = "Active Session: Radhey Krishna";
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming">
              <span>Welcome to the **SocietySync Multi-Tenant SaaS Demo**. You have switched the active society to **Radhey Krishna (Manish Nagar)**.</span>
              <div class="wa-msg-meta"><span class="wa-time">10:10 AM</span></div>
            </div>
            <div class="wa-bubble incoming">
              <span>Notice: RWA Audit thresholds have been dynamically re-configured for Manish Nagar limits:<br><br>
              • Decant Time: **45 mins** (was 30)<br>
              • Shortage Cap: **15%** (was 20%)<br>
              • Safe Hours: **07:00 - 21:00**<br>
              • DG Run Cap: **8.0 L/hr** (was 10.0)</span>
              <div class="wa-msg-meta"><span class="wa-time">10:11 AM</span></div>
            </div>
          `;
          break;

        case 8:
          // Scenario 8: SOS Panic Alarm (sends "SOS" from resident WhatsApp, flashes guard panic overlay)
          this.switchLeftTab('guard');
          this.triggerSOSPanic();
          break;

        case 9:
          // Scenario 9: Treasury & Legal Notice
          this.switchLeftTab('rwa');
          this.switchDirectoryView('treasury');
          
          waTitle.innerText = this.state.activeSocietyKey === 'radheykrishna' ? "Radhey Krishna Billing" : "SocietySync Payments";
          waStatus.innerText = this.state.activeSocietyKey === 'radheykrishna' ? "Manish Nagar Legal Team" : "Vardhaman Heights Legal Counsel";
          
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--danger); background: hsla(350, 80%, 55%, 0.1);">
              <span style="color: var(--danger); font-size: 0.75rem; text-transform: uppercase;">🚨 FINAL DEMAND NOTICE</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Dear **Manoj Wankhede** (Flat B-203),<br><br>
                This is the **3rd and final notification** regarding your outstanding dues of **₹4,500.00** past due for 180 days.<br><br>
                Under Section 10 of Nagpur RWA Cooperative Societies Act, failure to clear dues within 7 days will result in a suspension of clubhouse access and referral to civil arbitrations.<br><br>
                Please pay immediately via UPI to halt legal escalation.
              </span>
              <div class="wa-template-actions mt-2">
                <button class="wa-btn primary" onclick="window.SocietyApp.openGPayModal(4500, 'B-203')">
                  Pay Outstanding ₹4,500
                </button>
              </div>
              <div class="wa-msg-meta"><span class="wa-time">10:15 AM</span></div>
            </div>
          `;
          break;

        case 10:
          // Scenario 10: Garbage Violation & Penalty
          this.switchLeftTab('rwa');
          this.switchDirectoryView('waste');
          
          // Ensure B-105 violation is in the database for Vardhaman Heights
          const dbData = global.SocietyData;
          if (dbData && dbData.societies && dbData.activeSocietyKey) {
            const currentSoc = dbData.societies[dbData.activeSocietyKey];
            if (currentSoc && currentSoc.wasteViolations) {
              const hasB105 = currentSoc.wasteViolations.some(v => v.flat === 'B-105');
              if (!hasB105) {
                currentSoc.wasteViolations.push({
                  id: "WV-B105",
                  flat: "B-105",
                  residentName: "Ashish Tiwari",
                  infraction: "Unsegregated garbage (mixed dry & organic waste)",
                  fineAmount: 200,
                  paid: false
                });
              }
            }
          }

          if (global.SocietyDashboard) {
            global.SocietyDashboard.renderAll();
          }

          waTitle.innerText = "SocietySync Payments";
          waStatus.innerText = "Vardhaman Heights RWA Billing";
          
          waMessages.innerHTML = `
            <div class="wa-date-divider">Today</div>
            <div class="wa-bubble incoming font-semibold" style="border-left: 4px solid var(--danger); background: hsla(350, 80%, 55%, 0.1);">
              <span style="color: var(--danger); font-size: 0.75rem; text-transform: uppercase;">⚠️ Garbage Violation & Penalty</span>
              <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
                Dear **Ashish Tiwari** (Flat B-105),<br><br>
                A fine of **₹200.00** has been registered against your flat for disposing of **unsegregated garbage** in the organic waste bin, in violation of Rule R4.<br><br>
                Please pay immediately to avoid compounding penalties.
              </span>
              <div class="wa-template-actions mt-2">
                <button class="wa-btn primary" onclick="window.SocietyApp.openGPayModal(200, 'B-105')">
                  Pay Penalty ₹200 via UPI
                </button>
              </div>
              <div class="wa-msg-meta"><span class="wa-time">10:40 AM</span></div>
            </div>
          `;
          break;
      }
    },

    // Handling Speech recognition parses
    handleVoiceResult: function (transcript, parsed) {
      // DPDP Consent Check
      const dpdpCheckbox = document.getElementById("dpdp-consent-checkbox");
      if (dpdpCheckbox && !dpdpCheckbox.checked) {
        document.getElementById("voice-transcript").innerText = "ACCESS BLOCKED: India DPDP visitor consent required.";
        const visualizer = document.getElementById("guard-voice-card");
        if (visualizer) {
          visualizer.style.borderColor = "var(--danger)";
          setTimeout(() => visualizer.style.borderColor = "var(--border-glass)", 2000);
        }
        alert("Error: Visitor consent to process and log details is required under India DPDP Act 2023.");
        return;
      }

      document.getElementById("voice-transcript").innerText = `"${transcript}"`;
      this.state.currentVisitor = {
        flat: parsed.flat,
        name: parsed.name,
        type: parsed.type,
        status: 'Waiting Approval',
        passCode: `#${parsed.flat.split('-')[1] || '000'}-${parsed.type.substring(0, 1)}`
      };

      this.updateGuardFields(parsed.flat, parsed.type, parsed.name);

      // Trigger visitor access alert in WhatsApp view
      const waMessages = document.getElementById("wa-messages-container");
      const alertTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      waMessages.innerHTML += `
        <div class="wa-template" id="wa-alert-card">
          <div class="wa-template-header">
            <i class="fa-solid fa-shield-halved"></i>
            <span>SOCIETYSYNC ACCESS ALERT</span>
          </div>
          <div class="wa-template-body">
            A visitor named <strong>${parsed.name}</strong> (${parsed.type}) is at Gate 1 requesting entry to your Flat <strong>${parsed.flat}</strong>.
          </div>
          <div class="wa-template-actions">
            <button class="wa-btn primary" onclick="window.SocietyApp.approveGatePass()">Approve</button>
            <button class="wa-btn danger-text" onclick="window.SocietyApp.denyGatePass()">Reject</button>
          </div>
        </div>
      `;
      const waBody = document.getElementById("wa-chat-body");
      if (waBody) waBody.scrollTop = waBody.scrollHeight;
    },

    // Fallback Manual Keypad Submissions
    handleKeypadSubmit: function () {
      const flatInput = document.getElementById("keypad-flat-input");
      const purposeInput = document.getElementById("keypad-purpose-input");
      const nameInput = document.getElementById("keypad-name-input");

      const flat = flatInput.value.trim().toUpperCase() || 'A-101';
      const type = purposeInput.value.trim() || 'Guest';
      const name = nameInput.value.trim() || 'Visitor';

      // Reset values
      flatInput.value = '';
      purposeInput.value = '';
      nameInput.value = '';

      this.handleVoiceResult(`Manual entry logged for ${name} at flat ${flat} for ${type}`, { flat, type, name });
    },

    updateGuardFields: function (flat, type, name) {
      document.getElementById("tag-flat").innerText = flat;
      document.getElementById("tag-type").innerText = type;
      document.getElementById("tag-name").innerText = name;
    },

    updateMicUI: function (statusText, isRecording) {
      const wave = document.getElementById("voice-wave");
      const micBtn = document.getElementById("voice-mic-btn");
      
      if (wave) {
        wave.className = isRecording ? "wave-container wave-active" : "wave-container";
      }
      if (micBtn) {
        micBtn.className = isRecording ? "mic-button recording" : "mic-button";
      }
    },

    // Triggered by resident clicking Approve in WhatsApp Mockup
    approveGatePass: function () {
      const alertCard = document.getElementById("wa-alert-card");
      if (alertCard) {
        alertCard.remove(); // Remove template buttons
      }

      const waMessages = document.getElementById("wa-messages-container");
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Append replies
      waMessages.innerHTML += `
        <div class="wa-bubble outgoing">
          <span>1</span>
          <div class="wa-msg-meta">
            <span class="wa-time">${time}</span>
            <i class="fa-solid fa-check-double wa-status-ticks"></i>
          </div>
        </div>
      `;

      setTimeout(() => {
        waMessages.innerHTML += `
          <div class="wa-bubble incoming">
            <span>✅ <strong>Access Approved.</strong> Gate Pass code <strong>${this.state.currentVisitor.passCode}</strong> is now active. Guard Prasad has been notified.</span>
            <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;

        // Update Guard App State (Left Panel)
        document.getElementById("voice-transcript").innerText = "Access permitted. Gate pass generated.";
        this.state.metrics.approved++;
        if (this.state.metrics.pending > 0) this.state.metrics.pending--;
        
        // Update stats card metrics
        const approvedCount = document.getElementById("rwa-metric-1");
        const pendingCount = document.getElementById("rwa-metric-2");
        if (approvedCount) approvedCount.innerText = this.state.metrics.approved;
        if (pendingCount) pendingCount.innerText = this.state.metrics.pending;

        // Trigger flash pass code success animation
        const visualizer = document.getElementById("guard-voice-card");
        if (visualizer) {
          visualizer.style.borderColor = "var(--success)";
          setTimeout(() => visualizer.style.borderColor = "var(--border-glass)", 2000);
        }
      }, 700);
    },

    // Triggered by resident clicking Reject in WhatsApp Mockup
    denyGatePass: function () {
      const alertCard = document.getElementById("wa-alert-card");
      if (alertCard) {
        alertCard.remove();
      }

      const waMessages = document.getElementById("wa-messages-container");
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      waMessages.innerHTML += `
        <div class="wa-bubble outgoing">
          <span>2</span>
          <div class="wa-msg-meta">
            <span class="wa-time">${time}</span>
            <i class="fa-solid fa-check-double wa-status-ticks"></i>
          </div>
        </div>
      `;

      setTimeout(() => {
        waMessages.innerHTML += `
          <div class="wa-bubble incoming">
            <span>❌ <strong>Access Denied.</strong> Gate security notified to turn back visitor ${this.state.currentVisitor.name}.</span>
            <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;

        // Update Guard Screen
        document.getElementById("voice-transcript").innerText = "ACCESS DENIED. Turn back visitor.";
        if (this.state.metrics.pending > 0) this.state.metrics.pending--;
        const pendingCount = document.getElementById("rwa-metric-2");
        if (pendingCount) pendingCount.innerText = this.state.metrics.pending;

        const visualizer = document.getElementById("guard-voice-card");
        if (visualizer) {
          visualizer.style.borderColor = "var(--danger)";
          setTimeout(() => visualizer.style.borderColor = "var(--border-glass)", 2000);
        }
      }, 700);
    },

    // AI Concierge Chat Actions (Left tab)
    submitConciergeQuery: function (queryText) {
      const history = document.getElementById("ai-chat-container");
      if (!history) return;

      // Append User message
      history.innerHTML += `
        <div class="ai-msg user">${queryText}</div>
      `;
      history.scrollTop = history.scrollHeight;

      // Clear any running intervals
      if (this.typingInterval) clearInterval(this.typingInterval);

      // Append Bot typing indicator
      const botResId = 'bot-res-' + Date.now();
      history.innerHTML += `
        <div class="ai-msg bot" id="${botResId}"><span class="text-muted">thinking...</span></div>
      `;
      history.scrollTop = history.scrollHeight;

      const responseEl = document.getElementById(botResId);

      if (global.SocietyChatbot) {
        this.typingInterval = global.SocietyChatbot.ask(
          queryText,
          // Token update
          (textSoFar) => {
            responseEl.innerHTML = this.formatMarkdown(textSoFar);
            history.scrollTop = history.scrollHeight;
          },
          // Complete
          () => {
            this.typingInterval = null;
          }
        );
      }
    },

    // Trigger AI Concierge submits from the text input field
    handleConciergeSubmit: function (e) {
      if (e) e.preventDefault();
      const input = document.getElementById("ai-input-field");
      const text = input.value.trim();
      if (!text) return;
      this.submitConciergeQuery(text);
      input.value = '';
    },

    formatMarkdown: function (text) {
      // Basic formatter matching concierge parser
      let html = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      html = html.replace(/^\s*[•-]\s+(.*)$/gm, '<li class="ml-3 list-disc">$1</li>');
      html = html.replace(/\n/g, '<br>');
      return html;
    },

    openGPayModal: function (amount, flat) {
      this.state.gpayAmount = amount;
      this.state.gpayFlat = flat;
      this.state.gpayPinEntered = "";
      
      const modal = document.getElementById("gpay-modal");
      const amountDisplay = document.getElementById("gpay-amount-display");
      const pinInput = document.getElementById("gpay-pin-input");
      
      if (amountDisplay) amountDisplay.innerText = `₹${amount.toLocaleString()}.00`;
      if (pinInput) pinInput.value = "";
      if (modal) modal.style.display = "flex";
    },

    closeGPayModal: function () {
      const modal = document.getElementById("gpay-modal");
      if (modal) modal.style.display = "none";
    },

    gpayPressPin: function (num) {
      if (this.state.gpayPinEntered.length < 4) {
        this.state.gpayPinEntered += num;
        const pinInput = document.getElementById("gpay-pin-input");
        if (pinInput) {
          pinInput.value = "•".repeat(this.state.gpayPinEntered.length);
        }
      }
    },

    gpayClearPin: function () {
      this.state.gpayPinEntered = "";
      const pinInput = document.getElementById("gpay-pin-input");
      if (pinInput) pinInput.value = "";
    },

    gpaySubmitPayment: function () {
      if (this.state.gpayPinEntered.length !== 4) {
        alert("Please enter your 4-digit UPI PIN");
        return;
      }

      // Process payment validation
      const db = global.SocietyData;
      if (db && db.societies && db.activeSocietyKey) {
        const data = db.societies[db.activeSocietyKey];
        let paidProcessed = false;
        
        if (data && data.defaulters) {
          const d = data.defaulters.find(x => x.flat === this.state.gpayFlat);
          if (d && !d.paid) {
            d.paid = true;
            paidProcessed = true;
          }
        }
        
        if (data && data.wasteViolations) {
          const w = data.wasteViolations.find(x => x.flat === this.state.gpayFlat && !x.paid);
          if (w) {
            w.paid = true;
            paidProcessed = true;
          }
        }

        if (data && data.wasteLogs) {
          const wl = data.wasteLogs.find(x => x.flat === this.state.gpayFlat && !x.paid);
          if (wl) {
            wl.paid = true;
          }
        }

        if (paidProcessed && data.treasuryReserves) {
          data.treasuryReserves.bankBalance += this.state.gpayAmount;
          data.treasuryReserves.totalReserves = data.treasuryReserves.cashInHand + data.treasuryReserves.bankBalance;
        }
      }

      this.closeGPayModal();

      if (global.SocietyDashboard) {
        global.SocietyDashboard.renderAll();
      }

      // Add WhatsApp receipt bubble
      const waMessages = document.getElementById("wa-messages-container");
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (waMessages) {
        waMessages.innerHTML += `
          <div class="wa-bubble incoming" style="border-left: 4px solid var(--success); background: hsla(142, 70%, 45%, 0.1);">
            <span style="color: var(--success); font-size: 0.75rem; text-transform: uppercase;">✅ UPI Payment Confirmed</span>
            <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
              Thank you! Payment of **₹${this.state.gpayAmount.toLocaleString()}** for Flat **${this.state.gpayFlat}** has been successfully received and validated.<br><br>
              UPI Ref No: **VH-UPI-${Math.floor(1000000000 + Math.random() * 9000000000)}**
            </span>
            <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;
      }
    },

    saveRWASettings: function () {
      const minDuration = parseInt(document.getElementById("settings-tanker-duration").value);
      const shortageRatioPercent = parseFloat(document.getElementById("settings-shortage-ratio").value);
      const safeStartStr = document.getElementById("settings-safe-start").value.trim();
      const safeEndStr = document.getElementById("settings-safe-end").value.trim();
      const fuelCap = parseFloat(document.getElementById("settings-fuel-rate-cap").value);

      const db = global.SocietyData;
      if (!db || !db.societies || !db.activeSocietyKey) return;
      const data = db.societies[db.activeSocietyKey];
      if (data && data.rulesConfig) {
        data.rulesConfig.minTankerDuration = minDuration;
        data.rulesConfig.minTankerDecantMinutes = minDuration;

        data.rulesConfig.shortageRatio = shortageRatioPercent / 100;
        data.rulesConfig.maxAllowedWaterShortagePercent = shortageRatioPercent;

        data.rulesConfig.safeHoursStart = safeStartStr;
        const startHour = parseInt(safeStartStr.split(':')[0]) || 6;
        data.rulesConfig.safeDeliveryStartHour = startHour;

        data.rulesConfig.safeHoursEnd = safeEndStr;
        const endHour = parseInt(safeEndStr.split(':')[0]) || 22;
        data.rulesConfig.safeDeliveryEndHour = endHour;

        data.rulesConfig.generatorFuelRateCap = fuelCap;
        data.rulesConfig.maxDgFuelRateLhr = fuelCap;

        // Reset manual overrides to run new rules fresh
        data.waterTankers.forEach(t => delete t.manualOverride);
        data.dieselLogs.forEach(d => delete d.manualOverride);
      }

      if (global.SocietyDashboard) {
        global.SocietyDashboard.renderAll();
      }

      alert("RWA Audit settings saved successfully! Anomaly metrics and logs have been updated.");
    },

    switchDirectoryView: function (viewType) {
      this.state.directorySubview = viewType;

      const views = ['residents', 'trust', 'attendance', 'marketplace', 'vendor-audits', 'treasury', 'waste'];
      views.forEach(v => {
        const btn = document.getElementById(`dir-toggle-${v}`);
        let elementId = '';
        if (v === 'residents') elementId = 'residents-container';
        else if (v === 'trust') elementId = 'trust-directory-container';
        else if (v === 'attendance') elementId = 'helper-attendance-container';
        else if (v === 'marketplace') elementId = 'marketplace-container';
        else if (v === 'vendor-audits') elementId = 'vendor-audits-container';
        else if (v === 'treasury') elementId = 'treasury-container';
        else if (v === 'waste') elementId = 'waste-container';
        
        const containerEl = document.getElementById(elementId);

        if (v === viewType) {
          if (btn) {
            btn.className = "px-1.5 py-0.5 rounded text-[9px] font-semibold text-white bg-indigo-600 transition active";
          }
          if (containerEl) containerEl.style.display = 'block';
        } else {
          if (btn) {
            btn.className = "px-1.5 py-0.5 rounded text-[9px] font-semibold text-gray-400 hover:text-white transition";
          }
          if (containerEl) containerEl.style.display = 'none';
        }
      });

      if (global.SocietyDashboard) {
        if (viewType === 'residents') global.SocietyDashboard.renderResidents();
        if (viewType === 'trust') global.SocietyDashboard.renderTrustDirectory();
        if (viewType === 'attendance') global.SocietyDashboard.renderHelperAttendance();
        if (viewType === 'marketplace') global.SocietyDashboard.renderMarketplace();
        if (viewType === 'vendor-audits') global.SocietyDashboard.renderVendorAudits();
        if (viewType === 'treasury') global.SocietyDashboard.renderTreasury();
        if (viewType === 'waste') {
          if (global.SocietyDashboard.renderWasteLogs) {
            global.SocietyDashboard.renderWasteLogs();
          } else if (global.SocietyDashboard.renderWaste) {
            global.SocietyDashboard.renderWaste();
          }
        }
      }
    },

    simulateFDYield: function () {
      const principalInput = document.getElementById("calc-fd-principal");
      const rateInput = document.getElementById("calc-fd-rate");
      const tenorInput = document.getElementById("calc-fd-tenor");

      if (!principalInput || !rateInput || !tenorInput) return;

      const principal = parseFloat(principalInput.value) || 0;
      const rate = parseFloat(rateInput.value) || 0;
      const tenorMonths = parseInt(tenorInput.value) || 0;

      // Quarterly compounded interest
      const t = tenorMonths / 12;
      const compound = Math.pow(1 + (rate / 100 / 4), 4 * t);
      const interest = Math.round(principal * (compound - 1));

      const displayEl = document.getElementById("calc-fd-interest-display");
      if (displayEl) {
        displayEl.innerText = `₹${interest.toLocaleString()}`;
      }
    },

    changeActiveSociety: function (societyKey) {
      // Normalize key (handle both radhey_krishna and radheykrishna)
      const normalizedKey = (societyKey === 'radhey_krishna' || societyKey === 'radheykrishna') ? 'radheykrishna' : 'vardhaman';
      
      this.state.activeSocietyKey = normalizedKey;
      global.SocietyData.activeSocietyKey = normalizedKey;
      
      const selectEl = document.getElementById("society-selector");
      if (selectEl) {
        selectEl.value = normalizedKey;
      }
      const selectEl2 = document.getElementById("society-select");
      if (selectEl2) {
        selectEl2.value = normalizedKey === 'radheykrishna' ? 'radhey_krishna' : 'vardhaman';
      }

      const taglineEl = document.getElementById("brand-tagline");
      const avatarEl = document.getElementById("app-avatar-initials") || document.getElementById("app-avatar");
      const userTitleEl = document.getElementById("app-user-title");
      const userSubtitleEl = document.getElementById("app-user-subtitle");
      const waTitle = document.getElementById("wa-chat-title");
      const waStatus = document.getElementById("wa-chat-status");

      const db = global.SocietyData;
      const data = db.societies[normalizedKey];

      if (data) {
        const meta = data.metadata;
        if (taglineEl) taglineEl.innerText = meta.societyName + ", Nagpur";
        if (avatarEl) avatarEl.innerText = normalizedKey === 'vardhaman' ? "VH" : "RK";
        if (userTitleEl) {
          if (userTitleEl.tagName === "SELECT") {
            userTitleEl.value = normalizedKey;
          } else {
            userTitleEl.innerText = normalizedKey === 'vardhaman' ? "Vardhaman Security" : "R.K. Security";
          }
        }
        if (userSubtitleEl) userSubtitleEl.innerText = normalizedKey === 'vardhaman' ? "Gate 1 Office" : "Manish Nagar Gate";
        
        if (waTitle) {
          if (this.state.activeScenario === 2) {
            waTitle.innerText = meta.societyName + " Treasurer Alerts";
          } else if (this.state.activeScenario === 3) {
            waTitle.innerText = meta.societyName + " Broadcasts";
          } else if (this.state.activeScenario === 5) {
            waTitle.innerText = meta.societyName + " Billing";
          } else {
            waTitle.innerText = normalizedKey === 'vardhaman' ? "SocietySync Alerts" : "Radhey Krishna Alerts";
          }
        }
        if (waStatus) waStatus.innerText = normalizedKey === 'vardhaman' ? "Vardhaman Heights Gate Office" : "Manish Nagar Gate Office";

        // Update settings panel inputs
        const tankerDur = document.getElementById("settings-tanker-duration");
        const shortageRatio = document.getElementById("settings-shortage-ratio");
        const safeStart = document.getElementById("settings-safe-start");
        const safeEnd = document.getElementById("settings-safe-end");
        const fuelCap = document.getElementById("settings-fuel-rate-cap");

        const rc = data.rulesConfig;
        if (tankerDur) tankerDur.value = rc.minTankerDecantMinutes || rc.minTankerDuration;
        if (shortageRatio) shortageRatio.value = rc.maxAllowedWaterShortagePercent || (rc.shortageRatio * 100);
        if (safeStart) safeStart.value = rc.safeHoursStart || `${String(rc.safeDeliveryStartHour).padStart(2, '0')}:00`;
        if (safeEnd) safeEnd.value = rc.safeHoursEnd || `${String(rc.safeDeliveryEndHour).padStart(2, '0')}:00`;
        if (fuelCap) fuelCap.value = rc.maxDgFuelRateLhr || rc.generatorFuelRateCap;

        // Configuration forms in dashboard view
        const cfgMinDecant = document.getElementById("cfg-min-decant");
        const cfgMaxShortage = document.getElementById("cfg-max-shortage");
        const cfgSafeStart = document.getElementById("cfg-safe-start");
        const cfgSafeEnd = document.getElementById("cfg-safe-end");
        const cfgMaxDgRate = document.getElementById("cfg-max-dg-rate");

        if (cfgMinDecant) cfgMinDecant.value = rc.minTankerDecantMinutes || rc.minTankerDuration;
        if (cfgMaxShortage) cfgMaxShortage.value = rc.maxAllowedWaterShortagePercent || (rc.shortageRatio * 100);
        if (cfgSafeStart) cfgSafeStart.value = rc.safeDeliveryStartHour;
        if (cfgSafeEnd) cfgSafeEnd.value = rc.safeDeliveryEndHour;
        if (cfgMaxDgRate) cfgMaxDgRate.value = rc.maxDgFuelRateLhr || rc.generatorFuelRateCap;
      }

      // Re-initialize and re-draw RWA dashboards
      if (global.SocietyDashboard) {
        if (data) {
          data.waterTankers.forEach(t => delete t.manualOverride);
          data.dieselLogs.forEach(d => delete d.manualOverride);
        }
        global.SocietyDashboard.renderAll();
      }
      
      // Re-apply directory view state
      this.switchDirectoryView(this.state.directorySubview || 'residents');
    },

    triggerSOSPanic: function () {
      const overlay = document.getElementById("sos-alarm-overlay");
      if (overlay) {
        overlay.classList.remove("hidden");
        overlay.style.display = "flex";
      }

      if (global.AudioContext || global.webkitAudioContext) {
        try {
          const ctx = new (global.AudioContext || global.webkitAudioContext)();
          const playSirenNode = () => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(500, now);
            osc.frequency.linearRampToValueAtTime(900, now + 0.4);
            osc.frequency.linearRampToValueAtTime(500, now + 0.8);
            osc.frequency.linearRampToValueAtTime(900, now + 1.2);
            
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);
            
            osc.start();
            osc.stop(now + 1.5);
          };
          playSirenNode();
        } catch (e) {
          console.error("Web Audio API error:", e);
        }
      }

      setTimeout(() => {
        alert("🚨 SOS EMERGENCY ALARM TRIGGERED!\nResident Manoj Wankhede (Flat B-203) requires immediate assistance!");
      }, 100);

      const waMessages = document.getElementById("wa-messages-container");
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (waMessages) {
        waMessages.innerHTML += `
          <div class="wa-template" id="wa-sos-alert-card" style="border-left: 4px solid var(--danger); background: hsla(350, 80%, 55%, 0.15); border-radius: var(--radius-sm); padding: 12px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--danger);">
            <div class="wa-template-header" style="color: var(--danger); display: flex; align-items: center; gap: 8px; font-weight: bold; font-size: 0.8rem; text-transform: uppercase;">
              <i class="fa-solid fa-circle-exclamation text-danger animate-pulse"></i>
              <span>CRITICAL SOS ALARM</span>
            </div>
            <div class="wa-template-body" style="color: white; font-size: 0.75rem; line-height: 1.4;">
              Resident <strong>Manoj Wankhede</strong> (Flat B-203) has triggered the SOS Panic alarm! Immediate emergency dispatch required.
            </div>
            <div class="wa-template-actions" style="display: flex; gap: 8px; margin-top: 4px;">
              <button class="wa-btn danger" onclick="window.SocietyApp.acknowledgeSOS()" style="background-color: var(--danger); color: white; border: none; padding: 6px 12px; border-radius: var(--radius-sm); font-size: 0.7rem; font-weight: bold; cursor: pointer; flex: 1;">
                Acknowledge & Dismiss
              </button>
            </div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;
      }
    },

    acknowledgeSOS: function () {
      const overlay = document.getElementById("sos-alarm-overlay");
      if (overlay) {
        overlay.classList.add("hidden");
        overlay.style.display = "none";
      }

      const sosCard = document.getElementById("wa-sos-alert-card");
      if (sosCard) {
        sosCard.remove();
      }

      const waMessages = document.getElementById("wa-messages-container");
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (waMessages) {
        waMessages.innerHTML += `
          <div class="wa-bubble incoming" style="border-left: 4px solid var(--success); background: hsla(142, 70%, 45%, 0.1);">
            <span style="color: var(--success); font-size: 0.75rem; text-transform: uppercase;">✅ SOS Alarm Acknowledged</span>
            <span style="margin-top: 4px; display: block; font-weight: normal; color: white;">
              The SOS alarm triggered by Manoj Wankhede (Flat B-203) has been acknowledged and handled by Gate Security. Status is set to cleared.
            </span>
            <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;
      }

      alert("SOS alarm has been successfully acknowledged and dismissed.");
    },

    sendResidentNotification: function (flat, name, role) {
      alert(`WhatsApp notification sent to ${role} ${name} (Flat ${flat})!`);

      const waMessages = document.getElementById("wa-messages-container");
      const waTitle = document.getElementById("wa-chat-title");
      const waStatus = document.getElementById("wa-chat-status");
      
      if (waTitle) waTitle.innerText = this.state.activeSocietyKey === 'radhey_krishna' ? "Radhey Krishna Alerts" : "SocietySync Alerts";
      if (waStatus) waStatus.innerText = this.state.activeSocietyKey === 'radhey_krishna' ? "Manish Nagar Gate Office" : "Vardhaman Heights Gate Office";

      if (waMessages) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        waMessages.innerHTML += `
          <div class="wa-bubble incoming" style="border-left: 4px solid var(--primary); background: hsla(250, 89%, 65%, 0.1);">
            <span style="color: var(--accent); font-size: 0.75rem; text-transform: uppercase; font-weight: 700;">📢 RWA Direct Alert</span>
            <span style="margin-top: 4px; display: block; color: white;">
              Dear **${name}** (Flat ${flat} - ${role}),<br><br>
              This is a message from the RWA office. Please contact the security desk or admin cabin regarding key updates for your block.
            </span>
            <div class="wa-msg-meta"><span class="wa-time">${time}</span></div>
          </div>
        `;
        const waBody = document.getElementById("wa-chat-body");
        if (waBody) waBody.scrollTop = waBody.scrollHeight;
      }
    }
  };

  // Bind key methods for globals/HTML onclick bindings
  global.SocietyApp = App;

})(typeof window !== 'undefined' ? window : global);

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  window.SocietyApp.init();

  // Helper bindings for microphone clicked
  const micBtn = document.getElementById("voice-mic-btn");
  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (window.SocietySpeech) {
        window.SocietySpeech.toggleListening();
      }
    });
  }

  // Handle AI Concierge input submits
  const aiForm = document.getElementById("ai-concierge-form");
  if (aiForm) {
    aiForm.addEventListener("submit", (e) => window.SocietyApp.handleConciergeSubmit(e));
  }
});
