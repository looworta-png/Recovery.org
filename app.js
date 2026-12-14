// ==========================================================
// MREXTREME-Recover.org :: Early 2000s Archive Engine (v1.04)
// ==========================================================

// 1. Current Contributor Session & 72-Hour Termination State
const currentUser = {
  username: "Archiver_2003",
  status: "ACTIVE", // ACTIVE | PENDING_TERMINATION | TERMINATED
  terminationDeadline: null
};

// 2. Default Archive Entries (MRE & EDE)
const defaultRecoveries = [
  {
    id: "MRE-001",
    author: "OhmyCool",
    track: "MRE",
    title: "StickArena_Beta_2004.swf",
    imageUrl: "",
    noOriginalImageAvailable: true,
    supportedOS: ["Windows", "Linux", "Mac"],
    hasAttachedCode: true,
    isHarmful: true,
    hasWarning: true,
    mediaDownload: "StickArena_Beta_2004_CLEAN.zip",
    codeDownload: "StickArena_Beta_2004_CODE_infected.zip",
    manifest:
      "FILE TREE & SHA-256:\n" +
      "- StickArena_Beta_2004.swf [a4f902d1...81c2]\n" +
      "- fscommand_payload.as     [99e17b04...44b0]",
    readme:
      "# StickArena Beta (2004)\n" +
      "Recovered from an old Newgrounds cache CD.\n" +
      "Includes original ActionScript 2.0 snippets in the separate code download.",
    violations: []
  },
  {
    id: "EDE-001",
    author: "GoldSrc_Dev",
    track: "EDE",
    title: "GoldSrc_Build_1110_ClientDecomp",
    imageUrl: "",
    noOriginalImageAvailable: true,
    supportedOS: ["Windows", "Linux"],
    hasAttachedCode: true,
    isHarmful: false,
    hasWarning: false,
    mediaDownload: "GoldSrc_1110_Docs_Headers.zip",
    codeDownload: "GoldSrc_1110_Decomp_Source.zip",
    manifest:
      "FILE TREE & SHA-256:\n" +
      "- cl_dll/hud.cpp     [77b211a9...10fa]\n" +
      "- engine/sv_main.c   [31c884f2...90de]",
    readme:
      "# GoldSrc Build 1.1.1.0 Client Decompilation\n" +
      "Clean-room C/C++ decompilation progress (64% matched).\n" +
      "Compiles cleanly on Win32 and Linux GCC.",
    violations: []
  }
];

// Load from localStorage so submissions persist across refreshes
let recoveries = JSON.parse(localStorage.getItem("mrextreme_recoveries")) || defaultRecoveries;
let currentFilter = "ALL";

function saveArchive() {
  localStorage.setItem("mrextreme_recoveries", JSON.stringify(recoveries));
}

// ==========================================================
// 3. Early-2000s Aesthetic Touches (Hit Counter & Retro Clock)
// ==========================================================
function initRetroWidgets() {
  // Classic 6-digit padded visitor counter
  let hits = parseInt(localStorage.getItem("mrextreme_hits") || "1337", 10) + 1;
  localStorage.setItem("mrextreme_hits", hits);
  const paddedHits = String(hits).padStart(6, "0");

  const footer = document.querySelector(".footer");
  if (footer && !document.getElementById("retro-hit-counter")) {
    footer.innerHTML += `
      <div style="margin-top:6px;">
        <span style="background:#000; color:#00ff00; border:1px inset #5a729a; padding:2px 6px; font-family:'Courier New',monospace;">
          VISITOR COUNTER: <b>${paddedHits}</b>
        </span>
        &nbsp;|&nbsp;
        <span id="retro-clock" style="color:#ffcc00; font-family:'Courier New',monospace;"></span>
        &nbsp;|&nbsp;
        <a href="#" onclick="resetDemoData()" style="color:#ff6666;">[RESET DEMO DB]</a>
      </div>
    `;
  }
  updateRetroClock();
}

function updateRetroClock() {
  const clockEl = document.getElementById("retro-clock");
  if (!clockEl) return;
  const now = new Date();
  clockEl.textContent = "SYS_TIME: " + now.toUTCString().replace("GMT", "UTC");
}

function resetDemoData() {
  localStorage.removeItem("mrextreme_recoveries");
  recoveries = JSON.parse(JSON.stringify(defaultRecoveries));
  currentUser.status = "ACTIVE";
  currentUser.terminationDeadline = null;
  renderArchive();
}

// ==========================================================
// 4. The 5 Submission Rules Validator
// ==========================================================
function validateEntryRules(entry) {
  const broken = [];

  // Rule 1: Harmful media/code without a warning is NOT allowed
  if (entry.isHarmful && !entry.hasWarning) {
    broken.push("Rule 1: Harmful media/code missing mandatory warning");
  }

  // Rule 2: Must require a content viewer (manifest)
  if (!entry.manifest || entry.manifest.trim().length < 10) {
    broken.push("Rule 2: Missing content viewer / file manifest");
  }

  // Rule 3: Must support at least Windows, Linux, or Mac
  if (!entry.supportedOS || entry.supportedOS.length === 0) {
    broken.push("Rule 3: No supported OS (Windows/Linux/Mac) specified");
  }

  // Rule 4: Original picture + accurate/similar name (exempt if none exists)
  if (!entry.title || entry.title.trim() === "") {
    broken.push("Rule 4: Missing media title");
  }
  if ((!entry.imageUrl || entry.imageUrl.trim() === "") && !entry.noOriginalImageAvailable) {
    broken.push("Rule 4: Missing original media picture (and not marked unavailable)");
  }

  // Rule 5: Must include a README or Markdown file
  if (!entry.readme || entry.readme.trim().length < 10) {
    broken.push("Rule 5: Missing README or Markdown info");
  }

  return broken;
}

// ==========================================================
// 5. 3-Rule Break / 2+ Posts -> 72-Hour Termination Engine
// ==========================================================
function evaluateUserStanding() {
  const userPosts = recoveries.filter(r => r.author === currentUser.username);
  let totalRuleBreaks = 0;
  let postsWithBreaks = 0;

  userPosts.forEach(post => {
    post.violations = validateEntryRules(post);
    if (post.violations.length > 0) {
      totalRuleBreaks += post.violations.length;
      postsWithBreaks += 1;
    }
  });

  // Trigger 72-hour termination notice when >= 3 rules broken across >= 2 posts
  if (totalRuleBreaks >= 3 && postsWithBreaks >= 2) {
    if (currentUser.status !== "PENDING_TERMINATION" && currentUser.status !== "TERMINATED") {
      currentUser.status = "PENDING_TERMINATION";
      currentUser.terminationDeadline = Date.now() + 72 * 60 * 60 * 1000;
      alert(
        "⚠️ 72-HOUR TERMINATION NOTICE!\n\n" +
        `You broke ${totalRuleBreaks} rules across ${postsWithBreaks} posts.\n` +
        "Fix your flagged posts within 72 hours or your account will be TERMINATED!"
      );
    }
  } else {
    // Cancel termination if user fixes enough violations within 72 hours
    if (currentUser.status === "PENDING_TERMINATION") {
      currentUser.status = "ACTIVE";
      currentUser.terminationDeadline = null;
    }
  }

  renderAccountPanel(totalRuleBreaks, postsWithBreaks);
}

function renderAccountPanel(totalBreaks, postsAffected) {
  const panel = document.getElementById("account-status-panel");
  if (!panel) return;

  if (currentUser.status === "TERMINATED") {
    panel.innerHTML =
      `<span style="color:#ff3333; font-weight:bold;">[ACCOUNT TERMINATED]</span> ` +
      `User <b>${currentUser.username}</b> failed to lower rule violations within 72 hours.`;
    return;
  }

  if (currentUser.status === "PENDING_TERMINATION") {
    const remainingMs = Math.max(0, currentUser.terminationDeadline - Date.now());
    const hrs = Math.floor(remainingMs / (1000 * 60 * 60));
    const mins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((remainingMs % (1000 * 60)) / 1000);

    if (remainingMs === 0) {
      currentUser.status = "TERMINATED";
      renderAccountPanel(totalBreaks, postsAffected);
      return;
    }

    panel.innerHTML = `
      <div class="warning-banner">
        ⚠️ 72-HOUR ACCOUNT TERMINATION NOTICE (${currentUser.username}): You broke <b>${totalBreaks} rules across ${postsAffected} posts</b>!<br>
        TIME REMAINING: <b>${hrs}h ${mins}m ${secs}s</b> — Click [FIX / REPAIR POST VIOLATIONS] on your flagged posts to cancel termination!
      </div>
    `;
  } else {
    panel.innerHTML = `
      <b>LOGGED IN AS:</b> ${currentUser.username} |
      <b>STATUS:</b> <span class="blink-green">GOOD STANDING</span> |
      <b>ACTIVE RULE BREAKS:</b> ${totalBreaks}/3 (across ${postsAffected} posts)
    `;
  }
}

// ==========================================================
// 6. Render Archive Feed, Content Viewer & Form Handler
// ==========================================================
function renderArchive() {
  evaluateUserStanding();
  saveArchive();

  const feed = document.getElementById("archive-feed");
  feed.innerHTML = "";

  const filtered = recoveries.filter(
    item => currentFilter === "ALL" || item.track === currentFilter
  );

  document.getElementById("stat-total").textContent = recoveries.length;
  document.getElementById("stat-mre").textContent = recoveries.filter(r => r.track === "MRE").length;
  document.getElementById("stat-ede").textContent = recoveries.filter(r => r.track === "EDE").length;

  filtered.forEach(item => {
    const hasViolations = item.violations.length > 0;
    const card = document.createElement("div");
    card.className = "entry-card" + (hasViolations ? " violated" : "");

    const imgHtml = item.imageUrl
      ? `<img src="${item.imageUrl}" alt="${item.title}" width="110" height="80" style="border:1px solid #6688cc;">`
      : `<div style="width:110px; height:80px; border:1px dashed #6688cc; display:flex; align-items:center; justify-content:center; text-align:center; font-size:10px; color:#88aadd;">[NO ORIGINAL IMAGE]<br>NAME VERIFIED</div>`;

    const warningHtml = item.isHarmful
      ? `<div class="warning-banner">⚠️ WARNING: ATTACHED CODE/MEDIA CONTAINS POTENTIALLY HARMFUL PAYLOADS. INSPECT IN VM ONLY!</div>`
      : "";

    const violationHtml = hasViolations
      ? `<div class="strike-banner">
           <b>❌ RULE VIOLATIONS DETECTED:</b> ${item.violations.join(" | ")}
           <br><button class="retro-btn" onclick="fixPostViolations('${item.id}')">[FIX / REPAIR POST VIOLATIONS]</button>
        </div>`
      : "";

    const codeBtnHtml = item.hasAttachedCode
      ? `<button class="retro-btn ${item.isHarmful ? "danger" : ""}" onclick="alert('Downloading separate attached code: ${item.codeDownload}')">[DOWNLOAD ATTACHED CODE${item.isHarmful ? " (WARNING)" : ""}]</button>`
      : "";

    const osTags =
      item.supportedOS && item.supportedOS.length > 0
        ? item.supportedOS.map(os => `[${os}]`).join(" ")
        : "[NONE - VIOLATES RULE 3]";

    card.innerHTML = `
      <table width="100%" cellspacing="0" cellpadding="4">
        <tr>
          <td width="120" valign="top">${imgHtml}</td>
          <td valign="top">
            <div>
              <b>[${item.track}] ${item.title}</b>
              <span class="small-text">(by ${item.author})</span>
            </div>
            <div class="small-text" style="margin: 4px 0;">
              <b>SUPPORTED OS:</b> ${osTags}
            </div>
            ${warningHtml}
            ${violationHtml}
            <div style="margin-top: 6px;">
              <button class="retro-btn" onclick="openViewer('${item.id}')">[CONTENT VIEWER &amp; README]</button>
              <button class="retro-btn" onclick="alert('Downloading clean media: ${item.mediaDownload}')">[DOWNLOAD MEDIA]</button>
              ${codeBtnHtml}
            </div>
          </td>
        </tr>
      </table>
    `;
    feed.appendChild(card);
  });
}

function openViewer(id) {
  const item = recoveries.find(r => r.id === id);
  if (!item) return;
  document.getElementById("viewer-title").textContent = `CONTENT VIEWER :: ${item.title}`;
  document.getElementById("viewer-manifest").textContent =
    item.manifest || "[NO MANIFEST PROVIDED - VIOLATES RULE 2]";
  document.getElementById("viewer-readme").textContent =
    item.readme || "[NO README.md PROVIDED - VIOLATES RULE 5]";
  document.getElementById("content-viewer-box").style.display = "block";
  document.getElementById("content-viewer-box").scrollIntoView({ behavior: "smooth" });
}

function closeViewer() {
  document.getElementById("content-viewer-box").style.display = "none";
}

function filterTrack(track) {
  currentFilter = track;
  renderArchive();
}

function fixPostViolations(id) {
  const item = recoveries.find(r => r.id === id);
  if (!item) return;

  if (item.isHarmful) item.hasWarning = true;
  if (!item.manifest || item.manifest.trim().length < 10) {
    item.manifest = "FILE TREE & SHA-256:\n- verified_recovery.bin [e3b0c442...98fc]";
  }
  if (!item.supportedOS || item.supportedOS.length === 0) {
    item.supportedOS = ["Windows", "Linux"];
  }
  if (!item.imageUrl && !item.noOriginalImageAvailable) {
    item.noOriginalImageAvailable = true;
  }
  if (!item.readme || item.readme.trim().length < 10) {
    item.readme = "# Verified Recovery README\nUpdated with full provenance and hash verification.";
  }

  renderArchive();
}

document.getElementById("recovery-form").addEventListener("submit", function (e) {
  e.preventDefault();

  if (currentUser.status === "TERMINATED") {
    alert("ACCESS DENIED: Your account is TERMINATED.");
    return;
  }

  const osBoxes = Array.from(document.querySelectorAll('input[name="os"]:checked')).map(
    cb => cb.value
  );

  const trackVal = document.getElementById("inp-track").value;
  const titleVal = document.getElementById("inp-title").value || "Untitled_Recovery";

  const newEntry = {
    id: `${trackVal}-${Date.now().toString().slice(-4)}`,
    author: currentUser.username,
    track: trackVal,
    title: titleVal,
    imageUrl: document.getElementById("inp-img").value,
    noOriginalImageAvailable: document.getElementById("inp-no-img").checked,
    supportedOS: osBoxes,
    hasAttachedCode: document.getElementById("inp-has-code").checked,
    isHarmful: document.getElementById("inp-harmful").checked,
    hasWarning: document.getElementById("inp-warning").checked,
    mediaDownload: `${titleVal.replace(/\s+/g, "_")}_MEDIA.zip`,
    codeDownload: `${titleVal.replace(/\s+/g, "_")}_CODE.zip`,
    manifest: document.getElementById("inp-manifest").value,
    readme: document.getElementById("inp-readme").value,
    violations: []
  };

  recoveries.unshift(newEntry);
  this.reset();
  renderArchive();
});

// 1-second timer for the 72-hour termination countdown & retro system clock
setInterval(() => {
  updateRetroClock();
  if (currentUser.status === "PENDING_TERMINATION") {
    evaluateUserStanding();
  }
}, 1000);

// Boot up the archive
initRetroWidgets();
renderArchive();
