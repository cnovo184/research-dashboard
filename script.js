// Default Data Seed
const defaultState = {
  overview: {
    focus: "Graphic design's role in creating engaging video game narratives.",
    researchQuestion: "How do visual design elements and narrative techniques work together to create engaging video game experiences?",
    goals: "<ul><li>Analyze GUI diegesis in UI design.</li><li>Examine typography's role in storytelling.</li><li>Case study: Control & Cyberpunk 2077.</li></ul>",
    keyThemes: "Diegetic UI, Typography, Visual Storytelling, Environmental Storytelling"
  },
  library: [
    { id: "lib1", title: "Game Feel: A Game Designer's Guide", author: "Steve Swink", link: "#", tags: "game-design, interaction", status: "Read", notes: "Excellent chapter on virtual sensation." },
    { id: "lib2", title: "The Visual Narrative Matrix", author: "Various", link: "#", tags: "narrative, visual", status: "Reading", notes: "Mapping visuals to narrative beats." }
  ],
  weeklyPlan: [
    { id: "wp1", week: "Week 5", desc: "Literature review on Diegetic UI", deadline: "10/12", notes: "Focus on Dead Space vs Halo.", status: "Completed" },
    { id: "wp2", week: "Week 6", desc: "Drafting Typographic Analysis", deadline: "10/19", notes: "Analyze Control's brutalist fonts.", status: "In Progress" },
    { id: "wp3", week: "Week 7", desc: "Prototyping Sci-Fi UI", deadline: "10/26", notes: "Figma wireframes.", status: "Upcoming" }
  ],
  promptLog: [
    { id: "pl1", prompt: "Explain diegetic vs non-diegetic UI in video games with examples from 2010-2020.", model: "GPT-4o", outcome: "Gave clear distinction. Dead space mentioned as primary example.", nextStep: "Prompt specifically for typographic integration in diegetic displays.", date: "2024-10-01" }
  ],
  experiments: [
    { id: "exp1", title: "Neon Hover States", tried: "CSS box-shadow with multiple color stops", imgUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400", outcome: "Looks great, performs well.", nextStep: "Add transitioning scan lines.", date: "2024-10-02" }
  ],
  links: [
    { id: "lnk1", title: "Milanote Board", url: "https://milanote.com", desc: "Moodboard for the sci-fi aesthetic." },
    { id: "lnk2", title: "GitHub Repo", url: "https://github.com", desc: "Code storage and version history." }
  ]
};

// State Management
let appState = {};

function initApp() {
  loadState();
  setupNavigation();
  setupSidebarToggle();

  // Render all sections
  renderOverview();
  renderLibrary();
  renderWeeklyPlan();
  renderPromptLog();
  renderExperiments();
  renderLinks();

  // Setup globals listeners
  setupLibraryControls();
  setupKanbanControls();
  setupPromptControls();
  setupExperimentControls();
  setupLinkControls();
  setupDataControls();

  // Setup generic drag and drop reorder
  makeSortable(document.getElementById('library-tbody'), 'library', renderLibrary);
  makeSortable(document.getElementById('prompt-list-container'), 'promptLog', renderPromptLog);
  makeSortable(document.getElementById('experiment-grid-container'), 'experiments', renderExperiments);
  makeSortable(document.getElementById('links-grid-container'), 'links', renderLinks);
}

function loadState() {
  const stored = localStorage.getItem('rCmdState');
  if (stored) {
    appState = JSON.parse(stored);
  } else {
    appState = JSON.parse(JSON.stringify(defaultState));
    saveState();
  }
}

function saveState() {
  localStorage.setItem('rCmdState', JSON.stringify(appState));
}

function setupDataControls() {
  const btnExport = document.getElementById('btn-export');
  const btnImportTrigger = document.getElementById('btn-import-trigger');
  const importFile = document.getElementById('import-file');

  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.setAttribute("href", dataStr);
      dlAnchorElem.setAttribute("download", "rcmd_backup_" + new Date().toISOString().split('T')[0] + ".json");
      dlAnchorElem.click();
    });
  }

  if (btnImportTrigger && importFile) {
    btnImportTrigger.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedData = JSON.parse(e.target.result);
          if (importedData && importedData.overview) {
            appState = importedData;
            saveState();
            location.reload();
          } else {
            alert('Invalid dashboard backup file format.');
          }
        } catch (err) {
          alert('Error parsing JSON backup.');
        }
      };
      reader.readAsText(file);
    });
  }
}

let globalMouseX = 0;
let globalMouseY = 0;
let cursorX = 0;
let cursorY = 0;

const cursorTrail = document.createElement('div');
cursorTrail.className = 'global-cursor';

document.addEventListener('DOMContentLoaded', () => {
  document.body.appendChild(cursorTrail);
  animateCursor();
});

document.addEventListener('mousemove', (e) => {
  globalMouseX = e.clientX;
  globalMouseY = e.clientY;
});

document.addEventListener('dragover', (e) => {
  globalMouseX = e.clientX;
  globalMouseY = e.clientY;
});

function animateCursor() {
  cursorX += (globalMouseX - cursorX) * 0.15;
  cursorY += (globalMouseY - cursorY) * 0.15;
  cursorTrail.style.left = cursorX + 'px';
  cursorTrail.style.top = cursorY + 'px';
  requestAnimationFrame(animateCursor);
}

// Generic Drag & Drop reorder
function makeSortable(container, stateArrayKey, renderFn) {
  let draggedEl = null;

  container.addEventListener('dragstart', (e) => {
    const handle = e.target.closest('.sortable-item');
    if (handle) {
      draggedEl = handle;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedEl.getAttribute('data-id'));

      const rect = draggedEl.getBoundingClientRect();
      const ph = document.createElement(draggedEl.tagName);
      ph.className = draggedEl.className + ' drag-placeholder';
      ph.style.height = rect.height + 'px';
      ph.id = 'sort-placeholder';

      setTimeout(() => {
        draggedEl.style.display = 'none';
        if (draggedEl.parentNode) draggedEl.parentNode.insertBefore(ph, draggedEl.nextSibling);
      }, 0);
      cursorTrail.classList.add('dragging');
    }
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!draggedEl) return;
    const ph = document.getElementById('sort-placeholder');
    if (!ph) return;
    const afterElement = getSortableAfterElement(container, e.clientX, e.clientY);
    if (afterElement == null) {
      container.appendChild(ph);
    } else {
      container.insertBefore(ph, afterElement);
    }
  });

  container.addEventListener('dragend', (e) => {
    if (!draggedEl) return;

    draggedEl.style.display = '';
    const ph = document.getElementById('sort-placeholder');
    if (ph && ph.parentNode) {
      ph.parentNode.insertBefore(draggedEl, ph);
      ph.remove();
    }
    cursorTrail.classList.remove('dragging');

    // update order in state
    const elements = [...container.querySelectorAll('.sortable-item:not(.drag-placeholder)')];
    const newOrderIds = elements.map(el => el.getAttribute('data-id'));

    const currentArray = appState[stateArrayKey];
    const newArray = [];
    newOrderIds.forEach(id => {
      const item = currentArray.find(i => i.id === id);
      if (item) newArray.push(item);
    });

    appState[stateArrayKey] = newArray;
    saveState();
    renderFn();
    draggedEl = null;
  });
}

function getSortableAfterElement(container, x, y) {
  const staticElements = [...container.querySelectorAll('.sortable-item:not(.drag-placeholder)')].filter(el => el.style.display !== 'none');

  for (const child of staticElements) {
    const box = child.getBoundingClientRect();
    if (y < box.top) return child;
    if (y >= box.top && y <= box.bottom && x < box.left + box.width / 2) return child;
  }
  return null;
}

// Generate unique IDs
const generateId = () => '_' + Math.random().toString(36).substr(2, 9);

// Sidebar & Navigation
function setupSidebarToggle() {
  const btn = document.getElementById('hamburger-btn');
  const sidebar = document.getElementById('sidebar');
  btn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });
}

function setupNavigation() {
  const links = document.querySelectorAll('.nav-link');
  const panels = document.querySelectorAll('.section-panel');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');

      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      panels.forEach(p => p.classList.remove('active-section'));
      document.getElementById(targetId).classList.add('active-section');
    });
  });
}

/* ==================================
   OVERVIEW SECTION
   ================================== */
function renderOverview() {
  const fields = document.querySelectorAll('#overview .editable-field');
  fields.forEach(field => {
    const path = field.getAttribute('data-path').split('.')[1];
    field.innerHTML = appState.overview[path] || "";

    // Auto-save on blur or input (using blur to reduce frequency, input works too)
    field.addEventListener('blur', () => {
      appState.overview[path] = field.innerHTML;
      saveState();
    });
  });
}

/* ==================================
   LIBRARY SECTION
   ================================== */
function renderLibrary() {
  const tbody = document.getElementById('library-tbody');
  tbody.innerHTML = '';

  const searchStr = document.getElementById('lib-search').value.toLowerCase();
  const filterStr = document.getElementById('lib-filter').value.toLowerCase();

  appState.library.forEach((item, index) => {
    if (searchStr && !item.title.toLowerCase().includes(searchStr)) return;
    if (filterStr && !item.tags.toLowerCase().includes(filterStr)) return;

    const tr = document.createElement('tr');
    tr.className = 'sortable-item';
    tr.draggable = true;
    tr.setAttribute('data-id', item.id);
    tr.style.cursor = 'grab';
    tr.innerHTML = `
      <td contenteditable="true" data-idx="${index}" data-key="title">${item.title}</td>
      <td contenteditable="true" data-idx="${index}" data-key="author">${item.author}</td>
      <td contenteditable="true" data-idx="${index}" data-key="link">${item.link}</td>
      <td contenteditable="true" data-idx="${index}" data-key="tags">${item.tags}</td>
      <td>
        <select data-idx="${index}" data-key="status">
          <option value="Unread" ${item.status === 'Unread' ? 'selected' : ''}>Unread</option>
          <option value="Reading" ${item.status === 'Reading' ? 'selected' : ''}>Reading</option>
          <option value="Read" ${item.status === 'Read' ? 'selected' : ''}>Read</option>
          <option value="Analyzed" ${item.status === 'Analyzed' ? 'selected' : ''}>Analyzed</option>
        </select>
      </td>
      <td><button class="btn btn-danger btn-del-lib" data-idx="${index}">X</button></td>
    `;
    tbody.appendChild(tr);
  });

  // Attach event listeners for edits
  tbody.querySelectorAll('[contenteditable="true"]').forEach(el => {
    el.addEventListener('blur', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      appState.library[idx][key] = e.target.innerText;
      saveState();
    });
  });
  tbody.querySelectorAll('select').forEach(el => {
    el.addEventListener('change', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.library[idx].status = e.target.value;
      saveState();
    });
  });
  tbody.querySelectorAll('.btn-del-lib').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.library.splice(idx, 1);
      saveState();
      renderLibrary();
    });
  });
}

function setupLibraryControls() {
  document.getElementById('lib-search').addEventListener('input', renderLibrary);
  document.getElementById('lib-filter').addEventListener('input', renderLibrary);
  document.getElementById('btn-add-library').addEventListener('click', () => {
    appState.library.push({ id: generateId(), title: "New Reading", author: "-", link: "#", tags: "tag", status: "Unread", notes: "" });
    saveState();
    renderLibrary();
  });
}

/* ==================================
   WEEKLY PLAN (KANBAN)
   ================================== */
function renderWeeklyPlan() {
  const zones = document.querySelectorAll('.kanban-zone');
  zones.forEach(z => z.innerHTML = '');

  appState.weeklyPlan.forEach((item, index) => {
    const zone = document.querySelector(`.kanban-zone[data-zone="${item.status}"]`);
    if (!zone) return;

    const div = document.createElement('div');
    div.className = 'kanban-card';
    div.draggable = true;
    div.setAttribute('data-id', item.id);

    div.innerHTML = `
      <button class="card-delete btn-del-wp" data-idx="${index}">×</button>
      <input type="text" class="input-unstyled fw-bold" value="${item.week}" data-idx="${index}" data-key="week" placeholder="Week">
      <input type="text" class="input-unstyled" value="${item.deadline}" data-idx="${index}" data-key="deadline" placeholder="Deadline">
      <textarea class="input-unstyled text-area" data-idx="${index}" data-key="desc" placeholder="Milestone">${item.desc}</textarea>
      <textarea class="input-unstyled text-area" data-idx="${index}" data-key="notes" placeholder="Notes">${item.notes}</textarea>
    `;

    // Drag start / Kanban specifically
    div.addEventListener('dragstart', (e) => {
      div.classList.add('dragging');
      e.dataTransfer.setData('text/plain', item.id);

      const rect = div.getBoundingClientRect();
      const ph = document.createElement('div');
      ph.className = 'kanban-card drag-placeholder';
      ph.style.height = rect.height + 'px';
      ph.id = 'kanban-placeholder';

      setTimeout(() => {
        div.style.display = 'none';
        if (div.parentNode) div.parentNode.insertBefore(ph, div.nextSibling);
      }, 0);
      cursorTrail.classList.add('dragging');
    });

    div.addEventListener('dragend', () => {
      div.classList.remove('dragging');
      div.style.display = '';
      const ph = document.getElementById('kanban-placeholder');
      if (ph && ph.parentNode) {
        ph.parentNode.insertBefore(div, ph);
        ph.remove();
      }
      cursorTrail.classList.remove('dragging');
    });

    zone.appendChild(div);
  });

  // Attach input listeners
  const kanbanSec = document.getElementById('weekly-plan');
  kanbanSec.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('blur', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      if (appState.weeklyPlan[idx]) {
        appState.weeklyPlan[idx][key] = e.target.value;
        saveState();
      }
    });
  });

  kanbanSec.querySelectorAll('.btn-del-wp').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.weeklyPlan.splice(idx, 1);
      saveState();
      renderWeeklyPlan();
    });
  });
}

function setupKanbanControls() {
  const zones = document.querySelectorAll('.kanban-zone');
  zones.forEach(zone => {
    zone.addEventListener('dragover', e => {
      e.preventDefault();
      const afterElement = getDragAfterElement(zone, e.clientY);
      const ph = document.getElementById('kanban-placeholder');
      if (!ph) return;
      if (afterElement == null) {
        zone.appendChild(ph);
      } else {
        zone.insertBefore(ph, afterElement);
      }
    });

    zone.addEventListener('drop', e => {
      e.preventDefault();
      const draggable = document.querySelector('.dragging');
      if (!draggable) return;

      const itemId = draggable.getAttribute('data-id');
      const newStatus = zone.getAttribute('data-zone');

      const ph = document.getElementById('kanban-placeholder');
      if (ph && ph.parentNode) ph.parentNode.insertBefore(draggable, ph);

      const item = appState.weeklyPlan.find(i => i.id === itemId);
      if (item) {
        item.status = newStatus;

        // Save sort order too
        const allKanbanElements = [...document.querySelectorAll('.kanban-card:not(.drag-placeholder)')];
        const newOrderIds = allKanbanElements.map(el => el.getAttribute('data-id'));
        const newArray = [];
        newOrderIds.forEach(id => {
          const matched = appState.weeklyPlan.find(i => i.id === id);
          if (matched) newArray.push(matched);
        });

        // Push any remaining elements from state not rendered
        appState.weeklyPlan.forEach(i => {
          if (!newArray.includes(i)) newArray.push(i);
        });

        appState.weeklyPlan = newArray;
        saveState();
      }
    });
  });

  document.getElementById('btn-add-milestone').addEventListener('click', () => {
    appState.weeklyPlan.push({ id: generateId(), week: "W-New", desc: "New Milestone", deadline: "TBD", notes: "", status: "Upcoming" });
    saveState();
    renderWeeklyPlan();
  });
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.kanban-card:not(.dragging):not(.drag-placeholder)')].filter(el => el.style.display !== 'none');
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

/* ==================================
   PROMPT LOG
   ================================== */
function renderPromptLog() {
  const container = document.getElementById('prompt-list-container');
  container.innerHTML = '';

  appState.promptLog.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'prompt-item sortable-item';
    div.draggable = true;
    div.setAttribute('data-id', item.id);
    div.style.cursor = 'grab';
    div.innerHTML = `
      <button class="btn-danger btn delete-btn-abs btn-del-prompt" data-idx="${index}">×</button>
      <div class="row">
        <div>
          <h4>Date & Model</h4>
          <input type="text" class="input-unstyled" style="width:120px" value="${item.date}" data-idx="${index}" data-key="date"> | 
          <input type="text" class="input-unstyled" style="width:120px" value="${item.model}" data-idx="${index}" data-key="model">
        </div>
      </div>
      <div class="field-group" style="margin-bottom:10px;">
        <label>Prompt</label>
        <textarea class="input-unstyled text-area" data-idx="${index}" data-key="prompt">${item.prompt}</textarea>
      </div>
      <div class="field-group" style="margin-bottom:10px;">
        <label>Output Summary</label>
        <textarea class="input-unstyled text-area" data-idx="${index}" data-key="outcome">${item.outcome}</textarea>
      </div>
      <div class="field-group" style="margin-bottom:0;">
        <label>Next Step</label>
        <textarea class="input-unstyled text-area" data-idx="${index}" data-key="nextStep">${item.nextStep}</textarea>
      </div>
    `;
    container.appendChild(div);
  });

  document.querySelectorAll('#prompt-log input, #prompt-log textarea').forEach(el => {
    el.addEventListener('blur', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      if (appState.promptLog[idx]) {
        appState.promptLog[idx][key] = e.target.value;
        saveState();
      }
    });
  });
  document.querySelectorAll('.btn-del-prompt').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.promptLog.splice(idx, 1);
      saveState();
      renderPromptLog();
    });
  });
}

function setupPromptControls() {
  document.getElementById('btn-add-prompt').addEventListener('click', () => {
    const d = new Date().toISOString().split('T')[0];
    appState.promptLog.unshift({ id: generateId(), prompt: "", model: "ModelName", outcome: "", nextStep: "", date: d });
    saveState();
    renderPromptLog();
  });
}

/* ==================================
   EXPERIMENTS LOG
   ================================== */
function renderExperiments() {
  const container = document.getElementById('experiment-grid-container');
  container.innerHTML = '';

  appState.experiments.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'card-box sortable-item';
    div.draggable = true;
    div.setAttribute('data-id', item.id);
    div.style.cursor = 'grab';
    div.innerHTML = `
      <button class="btn-danger btn delete-btn-abs btn-del-exp" data-idx="${index}">×</button>
      <input type="text" class="input-unstyled" style="font-weight:bold; font-size:1.1rem; color: #00f3ff;" value="${item.title}" data-idx="${index}" data-key="title" placeholder="Experiment Title">
      <input type="text" class="input-unstyled" value="${item.date}" data-idx="${index}" data-key="date" placeholder="YYYY-MM-DD">
      
      <img src="${item.imgUrl}" class="card-img-preview" alt="Preview" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23111\\' /><text x=\\'50%\\' y=\\'50%\\' fill=\\'%23444\\' text-anchor=\\'middle\\' dy=\\'.3em\\'>No Image</text></svg>'"/>
      <input type="text" class="input-unstyled img-url-input" value="${item.imgUrl}" data-idx="${index}" data-key="imgUrl" placeholder="Screenshot URL (updates on blur)">
      
      <label style="color:#bc13fe; font-family:'Roboto Mono'; font-size: 0.8rem; margin-top:5px;">What I tried</label>
      <textarea class="input-unstyled text-area" data-idx="${index}" data-key="tried">${item.tried}</textarea>
      
      <label style="color:#00ffaa; font-family:'Roboto Mono'; font-size: 0.8rem;">Outcome</label>
      <textarea class="input-unstyled text-area" data-idx="${index}" data-key="outcome">${item.outcome}</textarea>
      
      <label style="color:#8b9fb6; font-family:'Roboto Mono'; font-size: 0.8rem;">Next Step</label>
      <textarea class="input-unstyled" data-idx="${index}" data-key="nextStep">${item.nextStep}</textarea>
    `;
    container.appendChild(div);
  });

  document.querySelectorAll('#experiments input, #experiments textarea').forEach(el => {
    el.addEventListener('blur', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      if (appState.experiments[idx]) {
        appState.experiments[idx][key] = e.target.value;
        saveState();
        if (key === 'imgUrl') renderExperiments(); // Re-render to update image immediately
      }
    });
  });
  document.querySelectorAll('.btn-del-exp').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.experiments.splice(idx, 1);
      saveState();
      renderExperiments();
    });
  });
}

function setupExperimentControls() {
  document.getElementById('btn-add-experiment').addEventListener('click', () => {
    const d = new Date().toISOString().split('T')[0];
    appState.experiments.unshift({ id: generateId(), title: "New Experiment", tried: "", outcome: "", nextStep: "", imgUrl: "", date: d });
    saveState();
    renderExperiments();
  });
}

/* ==================================
   LINKS PANEL
   ================================== */
function renderLinks() {
  const container = document.getElementById('links-grid-container');
  container.innerHTML = '';

  appState.links.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'card-box sortable-item';
    div.draggable = true;
    div.setAttribute('data-id', item.id);
    div.style.cursor = 'grab';
    div.innerHTML = `
      <button class="btn-danger btn delete-btn-abs btn-del-link" data-idx="${index}">×</button>
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <input type="text" class="input-unstyled" style="font-weight:bold; font-size:1.1rem; color: #bc13fe; width: 80%;" value="${item.title}" data-idx="${index}" data-key="title" placeholder="Link Title">
        <a href="${item.url}" target="_blank" style="color:#00f3ff; font-family:'Roboto Mono'; text-decoration:none;">Go  </a>
      </div>
      <input type="text" class="input-unstyled" value="${item.url}" data-idx="${index}" data-key="url" placeholder="https://...">
      <textarea class="input-unstyled" style="resize:none;" data-idx="${index}" data-key="desc" placeholder="Short description">${item.desc}</textarea>
    `;
    container.appendChild(div);
  });

  document.querySelectorAll('#links input, #links textarea').forEach(el => {
    el.addEventListener('blur', (e) => {
      const idx = e.target.getAttribute('data-idx');
      const key = e.target.getAttribute('data-key');
      if (appState.links[idx]) {
        appState.links[idx][key] = e.target.value;
        saveState();
        if (key === 'url') renderLinks(); // Re-render to update the 'Go' anchor tag
      }
    });
  });
  document.querySelectorAll('.btn-del-link').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-idx');
      appState.links.splice(idx, 1);
      saveState();
      renderLinks();
    });
  });
}

function setupLinkControls() {
  document.getElementById('btn-add-link').addEventListener('click', () => {
    appState.links.unshift({ id: generateId(), title: "New Link", url: "https://", desc: "" });
    saveState();
    renderLinks();
  });
}

// Start
document.addEventListener('DOMContentLoaded', initApp);
