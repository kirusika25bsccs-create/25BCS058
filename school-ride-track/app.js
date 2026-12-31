(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Role metadata
  const roleMeta = {
    parent: {
      title: 'Parent Dashboard',
      subtitle: "Track your child's school bus in real time",
      name: 'Priya Kumar',
      initials: 'PK',
      color: '#2563eb'
    },
    driver: {
      title: 'Driver Dashboard',
      subtitle: 'Manage Route B-2, student boarding & live updates',
      name: 'Rajesh Sharma',
      initials: 'RS',
      color: '#f59e0b'
    },
    admin: {
      title: 'Admin Dashboard',
      subtitle: 'Fleet-wide monitoring, safety & route analytics',
      name: 'Meera Nair',
      initials: 'MN',
      color: '#7c3aed'
    }
  };

  // Sample data
  const students = [
    { id: 1, name: 'Aarav Kumar', grade: 'Grade 5', stop: 'Maple Street #4', stopTime: '07:34 AM', stopProgress: 0.52, rfid: 'RFID-1042', boarded: true, droppedOff: false, absent: false },
    { id: 2, name: 'Ananya Verma', grade: 'Grade 3', stop: 'Oak Park Gate', stopTime: '07:22 AM', stopProgress: 0.25, rfid: 'RFID-1088', boarded: true, droppedOff: false, absent: false },
    { id: 3, name: 'Kabir Mehta', grade: 'Grade 6', stop: 'Maple Street #4', stopTime: '07:34 AM', stopProgress: 0.52, rfid: 'RFID-1105', boarded: false, droppedOff: false, absent: false },
    { id: 4, name: 'Diya Patel', grade: 'Grade 4', stop: 'Hillcrest Avenue', stopTime: '07:42 AM', stopProgress: 0.78, rfid: 'RFID-1129', boarded: false, droppedOff: false, absent: false },
    { id: 5, name: 'Rohan Iyer', grade: 'Grade 7', stop: 'Hillcrest Avenue', stopTime: '07:42 AM', stopProgress: 0.78, rfid: 'RFID-1154', boarded: false, droppedOff: false, absent: true }
  ];

  const fleet = [
    { id: 'Bus #14', route: 'Route B-2 (West)', driver: 'Rajesh Sharma', students: '22 / 24', speed: '32 km/h', status: 'On Time' },
    { id: 'Bus #07', route: 'Route A-1 (North)', driver: 'Suresh Babu', students: '28 / 30', speed: '18 km/h', status: 'Delayed' },
    { id: 'Bus #02', route: 'Route C-4 (East)', driver: 'Vikram Singh', students: '19 / 24', speed: '36 km/h', status: 'On Time' },
    { id: 'Bus #11', route: 'Route D-3 (South)', driver: 'Arjun Das', students: '25 / 26', speed: '29 km/h', status: 'On Time' },
    { id: 'Bus #09', route: 'Route E-1 (Central)', driver: 'Karthik R.', students: '20 / 24', speed: '0 km/h', status: 'At Stop' },
    { id: 'Bus #03', route: 'Route F-2 (Lake)', driver: 'Imran Khan', students: '—', speed: '0 km/h', status: 'Maintenance' }
  ];

  const notifications = [
    { title: 'Bus #14 departed Oak Park Gate', time: '4 min ago', type: 'green' },
    { title: 'Minor traffic near 5th Cross', time: '8 min ago', type: 'amber' },
    { title: 'Bus #07 reported 8 min delay', time: '12 min ago', type: 'red' }
  ];

  // Toast helper
  function showToast(message, type = 'info') {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  // Instant Push Notification helper (arrival, boarding, drop-off, delays)
  function pushNotification(title, type = 'info') {
    notifications.unshift({ title, time: 'just now', type });
    renderNotifications();
    showToast(title, type);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('School Ride Track', { body: title });
    }
  }

  // Mobile sidebar
  const sidebar = $('#sidebar');
  const backdrop = $('#sidebarBackdrop');
  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  }
  $('#mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('open');
  });
  backdrop.addEventListener('click', closeSidebar);

  // Role switching
  function activateRole(view) {
    if (!roleMeta[view]) return;
    $$('.role-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $$('.dashboard-view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));

    const meta = roleMeta[view];
    $('#pageHeading').textContent = meta.title;
    $('#pageSubheading').textContent = meta.subtitle;
    $('#userName').textContent = meta.name;
    $('#userAvatar').textContent = meta.initials;
    $('#userAvatar').style.background = meta.color;
    closeSidebar();
  }

  $$('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => activateRole(btn.dataset.view));
  });

  // Auto-select role from URL hash (e.g. index.html#driver)
  const initialHash = window.location.hash.replace('#', '');
  if (roleMeta[initialHash]) {
    activateRole(initialHash);
  }

  // Theme toggle
  const savedTheme = localStorage.getItem('srt-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  $('#themeToggle').addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('srt-theme', next);
  });

  // Notifications
  function renderNotifications() {
    const list = $('#notifList');
    if (notifications.length === 0) {
      list.innerHTML = '<p style="text-align:center;color:var(--text-muted);font-size:0.82rem;padding:12px;">All caught up!</p>';
      $('#notifCount').style.display = 'none';
      return;
    }
    $('#notifCount').style.display = 'grid';
    $('#notifCount').textContent = notifications.length;
    list.innerHTML = notifications.map((n) => `
      <div class="list-item" style="margin-bottom:8px;">
        <div class="item-meta">
          <strong>${n.title}</strong>
          <span>${n.time}</span>
        </div>
      </div>
    `).join('');
  }
  renderNotifications();

  $('#notifBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    $('#notifPanel').classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#notifPanel') && !e.target.closest('#notifBtn')) {
      $('#notifPanel').classList.remove('open');
    }
  });
  $('#clearNotifsBtn').addEventListener('click', () => {
    notifications.length = 0;
    renderNotifications();
    showToast('All notifications marked as read.', 'success');
  });

  // Live SVG Bus Simulation
  const routePath = $('#routePath');
  const busMarker = $('#busMarker');
  let simRunning = true;
  let progress = 0.28;
  let direction = 1;
  let lastTick = 0;
  let delayNotified = false;

  if (routePath && busMarker) {
    const totalLen = routePath.getTotalLength();

    function updateBusPosition() {
      const pt = routePath.getPointAtLength(progress * totalLen);
      busMarker.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);

      const etaMins = Math.max(1, Math.round((1 - progress) * 14));
      const speed = 26 + Math.round(Math.sin(progress * Math.PI * 6) * 8);

      $('#parentEta').textContent = `${etaMins} min${etaMins > 1 ? 's' : ''}`;
      $('#parentSpeed').textContent = `${speed} km/h`;
      $('#driverSpeed').textContent = `${speed} km/h`;
      $('#timelineEta').textContent = `in ${etaMins}m`;

      // Automatic delay detection & parent notification
      const statusEl = $('#parentStatus');
      if (speed < 20 && !delayNotified) {
        delayNotified = true;
        if (statusEl) {
          statusEl.textContent = 'Delayed (+4m)';
          statusEl.style.color = 'var(--amber-dark)';
        }
        pushNotification('Auto-Alert: Bus #14 is running 4 mins behind schedule due to slow traffic.', 'warning');
      } else if (speed >= 24 && delayNotified) {
        delayNotified = false;
        if (statusEl) {
          statusEl.textContent = 'On Time';
          statusEl.style.color = 'var(--green)';
        }
        pushNotification('Bus #14 is back on schedule.', 'success');
      }

      const lat = (12.9650 + (pt.y / 360) * 0.025).toFixed(4);
      const lng = (77.5820 + (pt.x / 800) * 0.032).toFixed(4);
      const gpsEl = $('#gpsCoords');
      if (gpsEl) gpsEl.textContent = `${lat}° N, ${lng}° E`;
    }

    // Map zoom & center controls
    let mapZoom = 1;
    const mapSvg = $('#mapSvg');
    const applyZoom = () => {
      if (mapSvg) mapSvg.style.transform = `scale(${mapZoom})`;
    };
    $('#zoomInBtn')?.addEventListener('click', () => {
      mapZoom = Math.min(1.6, +(mapZoom + 0.15).toFixed(2));
      applyZoom();
    });
    $('#zoomOutBtn')?.addEventListener('click', () => {
      mapZoom = Math.max(1, +(mapZoom - 0.15).toFixed(2));
      applyZoom();
    });
    $('#centerBusBtn')?.addEventListener('click', () => {
      mapZoom = 1;
      applyZoom();
      showToast('Map centered on active bus.', 'info');
    });

    // Bus selector
    $('#busSelect')?.addEventListener('change', (e) => {
      const busId = e.target.value;
      const label = $('#busMarkerLabel');
      if (label) label.textContent = busId;
      progress = busId === '14' ? 0.28 : busId === '07' ? 0.55 : 0.72;
      updateBusPosition();
      showToast(`Switched live GPS feed to Bus #${busId}.`, 'info');
    });

    // Clickable stop pins
    $$('.map-stop').forEach((stop) => {
      stop.addEventListener('click', () => {
        showToast(stop.dataset.stop || 'Route stop', 'info');
      });
    });

    function animate(ts) {
      if (simRunning) {
        if (ts - lastTick > 60) {
          progress += 0.0022 * direction;
          if (progress >= 0.96) direction = -1;
          if (progress <= 0.04) direction = 1;
          updateBusPosition();
          lastTick = ts;
        }
      }
      requestAnimationFrame(animate);
    }

    updateBusPosition();
    requestAnimationFrame(animate);

    setInterval(() => {
      if (simRunning) {
        $('#lastUpdated').textContent = 'just now';
      }
    }, 3000);

    $('#toggleSimBtn').addEventListener('click', (e) => {
      simRunning = !simRunning;
      e.target.textContent = simRunning ? 'Pause Live' : 'Resume Live';
      showToast(simRunning ? 'Live GPS simulation resumed.' : 'Live GPS simulation paused.', 'info');
    });
  }

  // Parent Quick Actions
  $('#alertMeBtn').addEventListener('click', () => {
    showToast('Arrival alert enabled! You will be notified 2 mins before pickup.', 'success');
  });
  $('#callDriverBtn').addEventListener('click', () => {
    showToast('Connecting securely to Rajesh Sharma (Bus #14)...', 'info');
  });
  $('#reportAbsentBtn').addEventListener('click', () => {
    $('#parentStudentStatus').textContent = 'Absent';
    $('#parentActionMsg').textContent = '✓ Absence reported for Aarav Kumar today. Driver notified.';
    showToast('Absence reported to Driver & School Admin.', 'warning');
  });
  $('#pickupNoteBtn').addEventListener('click', () => {
    $('#parentActionMsg').textContent = '✓ Pickup note sent: "Grandmother will receive Aarav at Maple St."';
    showToast('Pickup note delivered to Rajesh Sharma.', 'success');
  });
  $('#shareLocationBtn').addEventListener('click', () => {
    showToast('Temporary live tracking link copied to clipboard.', 'success');
  });

  // Driver Checklist & Child Safety Monitoring
  function renderChecklist() {
    const container = $('#studentChecklist');
    const boardedCount = students.filter((s) => s.boarded && !s.absent).length;
    const droppedCount = students.filter((s) => s.droppedOff && !s.absent).length;
    const absentCount = students.filter((s) => s.absent).length;
    const presentCount = students.length - absentCount;

    $('#boardedCount').textContent = `${boardedCount} / ${presentCount}`;
    if ($('#safetyPresent')) $('#safetyPresent').textContent = presentCount;
    if ($('#safetyBoarded')) $('#safetyBoarded').textContent = boardedCount;
    if ($('#safetyDropped')) $('#safetyDropped').textContent = droppedCount;
    if ($('#safetyAbsent')) $('#safetyAbsent').textContent = absentCount;

    container.innerHTML = students.map((s) => {
      const diff = s.stopProgress - progress;
      const etaBadge = s.absent
        ? `<span class="badge badge-red">Absent</span>`
        : diff <= 0
          ? `<span class="badge badge-green">Arrived ${s.stopTime}</span>`
          : `<span class="badge badge-amber">ETA ${s.stopTime} (${Math.max(1, Math.round(diff * 25))}m)</span>`;
      const avatarColor = s.absent ? '#ef4444' : s.droppedOff ? '#7c3aed' : s.boarded ? '#10b981' : '#94a3b8';
      return `
      <div class="list-item">
        <div class="item-left">
          <div class="avatar" style="background:${avatarColor};">
            ${s.name.split(' ').map((n) => n[0]).join('')}
          </div>
          <div class="item-meta">
            <strong>${s.name}</strong>
            <span>${s.grade} • ${s.stop}</span>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          ${etaBadge}
          <button class="btn btn-sm ${s.absent ? 'btn-danger' : 'btn-outline'} toggle-absent" data-id="${s.id}">
            ${s.absent ? 'Absent' : 'Present'}
          </button>
          <button class="btn btn-sm ${s.boarded ? 'btn-green' : 'btn-outline'} toggle-board" data-id="${s.id}" ${s.absent ? 'disabled' : ''}>
            ${s.boarded ? 'Boarded ✓' : 'Board'}
          </button>
          <button class="btn btn-sm ${s.droppedOff ? 'btn-primary' : 'btn-outline'} toggle-drop" data-id="${s.id}" ${s.absent || !s.boarded ? 'disabled' : ''}>
            ${s.droppedOff ? 'Dropped Off ✓' : 'Drop Off'}
          </button>
        </div>
      </div>
    `;
    }).join('');

    $$('.toggle-absent').forEach((btn) => {
      btn.addEventListener('click', () => {
        const student = students.find((s) => s.id === Number(btn.dataset.id));
        student.absent = !student.absent;
        if (student.absent) { student.boarded = false; student.droppedOff = false; }
        renderChecklist();
        showToast(`${student.name} marked as ${student.absent ? 'Absent' : 'Present'}.`, student.absent ? 'danger' : 'success');
      });
    });

    $$('.toggle-board').forEach((btn) => {
      btn.addEventListener('click', () => {
        const student = students.find((s) => s.id === Number(btn.dataset.id));
        student.boarded = !student.boarded;
        if (!student.boarded) student.droppedOff = false;
        renderChecklist();
        showToast(`${student.name} marked as ${student.boarded ? 'Boarded' : 'Pending'}.`, student.boarded ? 'success' : 'warning');
      });
    });

    $$('.toggle-drop').forEach((btn) => {
      btn.addEventListener('click', () => {
        const student = students.find((s) => s.id === Number(btn.dataset.id));
        student.droppedOff = !student.droppedOff;
        renderChecklist();
        showToast(`${student.name} ${student.droppedOff ? 'safely dropped off at school!' : 'drop-off undone.'}`, 'success');
      });
    });
  }
  renderChecklist();

  $('#markAllBoardedBtn').addEventListener('click', () => {
    students.forEach((s) => { if (!s.absent) s.boarded = true; });
    renderChecklist();
    showToast('All present students marked as boarded!', 'success');
  });

  // Secure QR Scanner
  let qrMode = 'board';
  const qrModal = $('#qrModal');
  $('#openQrScannerBtn')?.addEventListener('click', () => {
    if (qrModal) qrModal.style.display = 'grid';
  });
  $('#closeQrModalBtn')?.addEventListener('click', () => {
    if (qrModal) qrModal.style.display = 'none';
  });
  $$('.qr-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      qrMode = btn.dataset.mode;
      $$('.qr-mode-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-outline', b !== btn);
      });
    });
  });
  $('#confirmQrScanBtn')?.addEventListener('click', () => {
    const id = Number($('#qrStudentSelect').value);
    const student = students.find((s) => s.id === id);
    if (!student) return;
    if (student.absent) {
      showToast(`QR Rejected: ${student.name} is marked Absent today.`, 'danger');
      return;
    }
    if (qrMode === 'board') {
      student.boarded = true;
      showToast(`QR Verified: ${student.name} boarded at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`, 'success');
    } else {
      student.boarded = true;
      student.droppedOff = true;
      showToast(`QR Verified: ${student.name} safely dropped off at school.`, 'success');
    }
    renderChecklist();
    if (qrModal) qrModal.style.display = 'none';
  });

  // Student RFID Card Verification (auto-boarding & exit confirmation)
  let rfidIndex = 0;
  $('#rfidTapBtn')?.addEventListener('click', () => {
    const student = students[rfidIndex % students.length];
    rfidIndex += 1;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (student.absent) {
      showToast(`${student.rfid} (${student.name}): Rejected — marked Absent today.`, 'danger');
      return;
    }
    if (!student.boarded) {
      student.boarded = true;
      pushNotification(`${student.rfid} (${student.name}): Auto-Boarded at ${time}.`, 'success');
    } else if (!student.droppedOff) {
      student.droppedOff = true;
      pushNotification(`${student.rfid} (${student.name}): Exit & Drop-Off confirmed at ${time}.`, 'success');
    } else {
      showToast(`${student.rfid} (${student.name}): Already completed trip.`, 'info');
    }
    renderChecklist();
  });

  let tripActive = true;
  $('#tripToggleBtn').addEventListener('click', (e) => {
    tripActive = !tripActive;
    e.target.textContent = tripActive ? 'Trip In Progress' : 'Trip Paused';
    showToast(tripActive ? 'Morning trip resumed.' : 'Trip paused temporarily.', 'info');
  });

  $('#sosBtn').addEventListener('click', () => {
    pushNotification('EMERGENCY SOS (Driver • Bus #14): Immediate assistance requested!', 'danger');
  });

  $('#adminSosBtn')?.addEventListener('click', () => {
    pushNotification('EMERGENCY SOS (School Admin): Fleet-wide emergency alert dispatched!', 'danger');
  });

  // Driver Turn-by-Turn Navigation
  const navLegs = [
    { instruction: 'Turn right onto Maple Street in 350 m', meta: 'Next Stop: Maple Street #4 • ETA 07:34 AM • 2 students waiting', dist: '1.2 km left' },
    { instruction: 'Continue straight onto Hillcrest Avenue for 900 m', meta: 'Next Stop: Hillcrest Avenue • ETA 07:42 AM • 2 students waiting', dist: '0.9 km left' },
    { instruction: 'Turn left into Springfield Public School Gate', meta: 'Final Destination: Springfield Public School • ETA 07:55 AM', dist: '0.4 km left' }
  ];
  let navIndex = 0;
  $('#advanceNavBtn')?.addEventListener('click', () => {
    navIndex = (navIndex + 1) % navLegs.length;
    const leg = navLegs[navIndex];
    if ($('#navInstruction')) $('#navInstruction').textContent = leg.instruction;
    if ($('#navStopMeta')) $('#navStopMeta').textContent = leg.meta;
    if ($('#navDistanceBadge')) $('#navDistanceBadge').textContent = leg.dist;
    pushNotification(`Bus Arrival Update: ${leg.meta.split('•')[0].trim()}`, 'info');
  });

  // Broadcast
  $$('.quick-broadcast').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('#broadcastText').value = btn.dataset.msg;
    });
  });

  $('#sendBroadcastBtn').addEventListener('click', () => {
    const msg = $('#broadcastText').value.trim();
    if (!msg) {
      showToast('Please enter a message before broadcasting.', 'warning');
      return;
    }
    notifications.unshift({ title: `Driver: ${msg}`, time: 'just now', type: 'blue' });
    renderNotifications();
    $('#broadcastText').value = '';
    showToast('Broadcast sent to all Route B-2 parents!', 'success');
  });

  // Admin Fleet Table
  function badgeClass(status) {
    if (status === 'On Time') return 'badge-green';
    if (status === 'Delayed') return 'badge-red';
    if (status === 'At Stop') return 'badge-blue';
    return 'badge-amber';
  }

  function renderFleet(filter = '') {
    const q = filter.toLowerCase();
    const rows = fleet.filter((b) =>
      `${b.id} ${b.route} ${b.driver} ${b.status}`.toLowerCase().includes(q)
    );
    $('#fleetTableBody').innerHTML = rows.map((b) => `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>${b.route}</td>
        <td>${b.driver}</td>
        <td>${b.students}</td>
        <td>${b.speed}</td>
        <td><span class="badge ${badgeClass(b.status)}">${b.status}</span></td>
        <td><button class="btn btn-outline btn-sm track-bus-btn" data-bus="${b.id}">Inspect</button></td>
      </tr>
    `).join('');

    $$('.track-bus-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`Opened live telemetry inspector for ${btn.dataset.bus}.`, 'info');
      });
    });
  }
  renderFleet();

  $('#fleetSearch').addEventListener('input', (e) => renderFleet(e.target.value));
  $('#addBusBtn').addEventListener('click', () => {
    showToast('New Route wizard opened.', 'info');
  });

  // Admin Student Directory
  function renderAdminStudents(filter = '') {
    const tbody = $('#adminStudentTableBody');
    if (!tbody) return;
    const q = filter.toLowerCase();
    const list = students.filter((s) =>
      `${s.name} ${s.grade} ${s.stop} ${s.rfid}`.toLowerCase().includes(q)
    );
    tbody.innerHTML = list.map((s) => {
      const statusBadge = s.absent
        ? '<span class="badge badge-red">Absent</span>'
        : s.droppedOff
          ? '<span class="badge badge-purple">Dropped Off</span>'
          : s.boarded
            ? '<span class="badge badge-green">Boarded</span>'
            : '<span class="badge badge-amber">Pending</span>';
      return `
        <tr>
          <td><strong>${s.name}</strong><br><span style="font-size:0.74rem;color:var(--text-muted);">${s.grade}</span></td>
          <td>${s.stop}</td>
          <td><span style="font-size:0.78rem;font-weight:600;">${s.rfid}</span></td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');
  }
  renderAdminStudents();
  $('#adminStudentSearch')?.addEventListener('input', (e) => renderAdminStudents(e.target.value));

  // Generate Daily Student Transport Attendance Report (CSV)
  $('#exportAttendanceReportBtn')?.addEventListener('click', () => {
    const rows = [
      ['Student Name', 'Grade', 'Assigned Stop', 'RFID', 'Attendance', 'Boarding Record', 'Drop-Off Record']
    ];
    students.forEach((s) => {
      const attendance = s.absent ? 'Absent' : 'Present';
      const boarding = s.absent ? 'N/A' : s.boarded ? `Boarded (${s.stopTime})` : 'Pending';
      const dropOff = s.absent ? 'N/A' : s.droppedOff ? 'Dropped Off (07:55 AM)' : s.boarded ? 'In Transit' : 'Pending';
      rows.push([s.name, s.grade, s.stop, s.rfid, attendance, boarding, dropOff]);
    });
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'daily-attendance-report-2026-12-31.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Daily student transport attendance report exported (CSV).', 'success');
  });

  // Daily Trip History, Boarding & Drop-Off Records
  function renderTripHistory() {
    const tbody = $('#tripHistoryBody');
    if (!tbody) return;
    tbody.innerHTML = students.map((s) => {
      const boardTime = s.absent ? '—' : s.boarded ? s.stopTime : 'Pending';
      const dropTime = s.absent ? '—' : s.droppedOff ? '07:55 AM • Campus' : s.boarded ? 'On Bus' : 'Pending';
      const statusBadge = s.absent
        ? '<span class="badge badge-red">Absent</span>'
        : s.droppedOff
          ? '<span class="badge badge-purple">Completed</span>'
          : s.boarded
            ? '<span class="badge badge-green">In Transit</span>'
            : '<span class="badge badge-amber">Scheduled</span>';
      return `
        <tr>
          <td><strong>${s.name}</strong><br><span style="font-size:0.74rem;color:var(--text-muted);">${s.stop}</span></td>
          <td>Morning Trip • Bus #14</td>
          <td>${boardTime}</td>
          <td>${dropTime}</td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');
  }
  renderTripHistory();

  // Admin Route Management (bus stops, schedules & route change updates)
  const routeSchedules = {
    'B-2': [
      { stop: 'Main Depot', time: '07:10 AM' },
      { stop: 'Oak Park Gate', time: '07:22 AM' },
      { stop: 'Maple Street #4', time: '07:34 AM' },
      { stop: 'Hillcrest Avenue', time: '07:42 AM' },
      { stop: 'Springfield Public School', time: '07:55 AM' }
    ],
    'A-1': [
      { stop: 'North Depot', time: '07:00 AM' },
      { stop: 'Ring Road Junction', time: '07:18 AM' },
      { stop: 'Springfield Public School', time: '07:50 AM' }
    ],
    'C-4': [
      { stop: 'East Terminal', time: '07:15 AM' },
      { stop: 'Cedar Lane', time: '07:32 AM' },
      { stop: 'Springfield Public School', time: '08:00 AM' }
    ]
  };

  function renderRouteStops() {
    const list = $('#routeStopsList');
    const routeKey = $('#adminRouteSelect')?.value || 'B-2';
    if (!list) return;
    list.innerHTML = routeSchedules[routeKey].map((item) => `
      <div class="list-item" style="padding:8px 12px; margin-bottom:6px;">
        <strong style="font-size:0.84rem;">${item.stop}</strong>
        <span class="badge badge-blue">${item.time}</span>
      </div>
    `).join('');
  }
  renderRouteStops();

  $('#adminRouteSelect')?.addEventListener('change', renderRouteStops);

  $('#addStopBtn')?.addEventListener('click', () => {
    const routeKey = $('#adminRouteSelect').value;
    const stop = $('#newStopName').value.trim();
    const time = $('#newStopTime').value.trim() || '07:48 AM';
    if (!stop) {
      showToast('Please enter a bus stop name.', 'warning');
      return;
    }
    routeSchedules[routeKey].splice(routeSchedules[routeKey].length - 1, 0, { stop, time });
    $('#newStopName').value = '';
    $('#newStopTime').value = '';
    renderRouteStops();
    pushNotification(`Route ${routeKey}: Added stop "${stop}" (${time}).`, 'info');
  });

  $('#publishRouteChangeBtn')?.addEventListener('click', () => {
    const routeKey = $('#adminRouteSelect').value;
    const note = $('#routeChangeNote').value.trim();
    if (!note) {
      showToast('Please enter a route change update.', 'warning');
      return;
    }
    $('#routeChangeNote').value = '';
    pushNotification(`Route ${routeKey} Update: ${note}`, 'warning');
  });

  // Weekly Performance Chart
  const perfData = [
    { day: 'Mon', val: 92 },
    { day: 'Tue', val: 96 },
    { day: 'Wed', val: 94 },
    { day: 'Thu', val: 97 },
    { day: 'Fri', val: 95 },
    { day: 'Sat', val: 93 }
  ];
  $('#perfChart').innerHTML = perfData.map((d) => `
    <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px; height:100%; justify-content:flex-end;">
      <span style="font-size:0.72rem; font-weight:700; color:var(--text-muted);">${d.val}%</span>
      <div style="width:100%; max-width:44px; height:${d.val}%; background:linear-gradient(180deg, #2563eb 0%, #60a5fa 100%); border-radius:8px 8px 4px 4px; transition:height 0.3s ease;"></div>
      <span style="font-size:0.74rem; font-weight:600; color:var(--text-muted);">${d.day}</span>
    </div>
  `).join('');
  // Profile & Secure Account Management Modal
  const profileModal = $('#profileModal');
  $('#openProfileSettingsBtn')?.addEventListener('click', () => {
    const activeRole = $('.role-btn.active')?.dataset.view || 'parent';
    const meta = roleMeta[activeRole];
    if ($('#profileRoleBadge')) $('#profileRoleBadge').textContent = activeRole.charAt(0).toUpperCase() + activeRole.slice(1);
    if ($('#profileNameInput')) $('#profileNameInput').value = meta.name;
    if ($('#profileEmailInput')) $('#profileEmailInput').value = `${activeRole}@schoolridetrack.edu`;
    if (profileModal) profileModal.style.display = 'grid';
  });
  $('#closeProfileModalBtn')?.addEventListener('click', () => {
    if (profileModal) profileModal.style.display = 'none';
  });
  $('#saveProfileBtn')?.addEventListener('click', () => {
    const newName = $('#profileNameInput').value.trim();
    if (newName) $('#userName').textContent = newName;
    if (profileModal) profileModal.style.display = 'none';
    showToast('Profile & security settings saved.', 'success');
  });
})();
