const island = document.getElementById('island');
const primaryText = document.getElementById('primary-text');
const secondaryText = document.getElementById('secondary-text');
const progressFill = document.getElementById('progress-fill');

let collapseTimeout = null;

function setState({ title, subtitle, progress = null, mode = 'idle', expanded = true }) {
  primaryText.textContent = title;
  secondaryText.textContent = subtitle;

  island.classList.remove('charging', 'warning', 'media');
  if (mode === 'charging') island.classList.add('charging');
  if (mode === 'warning') island.classList.add('warning');
  if (mode === 'media') island.classList.add('media');

  if (expanded) {
    island.classList.add('expanded');
  } else {
    island.classList.remove('expanded');
  }

  if (progress != null) {
    progressFill.style.width = `${progress}%`;
  } else {
    progressFill.style.width = '0%';
  }

  // auto collapse after a few seconds
  if (expanded) {
    if (collapseTimeout) clearTimeout(collapseTimeout);
    collapseTimeout = setTimeout(() => {
      island.classList.remove('expanded');
      secondaryText.textContent = 'Idle';
      primaryText.textContent = 'Legion Island';
      island.classList.remove('charging', 'warning', 'media');
    }, 3500);
  }
}

// Battery / charging events
window.dynamicIsland.onBatteryEvent((data) => {
  if (data.type === 'plugged') {
    setState({
      title: 'Charging',
      subtitle: 'Power connected',
      mode: 'charging',
      expanded: true
    });
  } else if (data.type === 'unplugged') {
    setState({
      title: 'On Battery',
      subtitle: 'Power disconnected',
      mode: 'warning',
      expanded: true
    });
  } else if (data.type === 'status') {
    // continuous battery percentage
    if (data.level <= 20 && !data.isCharging) {
      setState({
        title: 'Battery Low',
        subtitle: `${data.level}% remaining`,
        mode: 'warning',
        expanded: true
      });
    }
  }
});

// WiFi events
window.dynamicIsland.onWifiEvent((data) => {
  if (data.connected) {
    setState({
      title: 'Wi-Fi Connected',
      subtitle: `${data.iface} · ${data.ip}`,
      expanded: true
    });
  } else {
    setState({
      title: 'Wi-Fi Lost',
      subtitle: 'No internet connection',
      mode: 'warning',
      expanded: true
    });
  }
});

// Volume popup (triggered via Ctrl+Alt+Up/Down demo)
window.dynamicIsland.onVolumeEvent((data) => {
  if (data.type === 'show') {
    setState({
      title: 'Volume',
      subtitle: data.direction === 'up' ? 'Volume Up' : 'Volume Down',
      expanded: true,
      progress: data.direction === 'up' ? 70 : 30 // placeholder
    });
  }
});

// Media events (for later real integration)
window.dynamicIsland.onMediaEvent((data) => {
  setState({
    title: data.title || 'Now Playing',
    subtitle: `${data.artist || 'Unknown'} · ${data.source || ''}`,
    mode: 'media',
    expanded: true,
    progress: data.progressPercent || 0
  });
});

// Time events
window.dynamicIsland.onTimeEvent((data) => {
  setState({
    title: data.time,
    subtitle: data.date,
    expanded: true
  });
});

// System events (CPU, Memory)
window.dynamicIsland.onSystemEvent((data) => {
  if (data.cpu > 80 || data.mem > 80) {
    setState({
      title: 'High Usage',
      subtitle: `CPU: ${data.cpu}% | Mem: ${data.mem}%`,
      mode: 'warning',
      expanded: true
    });
  }
});

// Timer events
window.dynamicIsland.onTimerEvent((data) => {
  if (data.type === 'start') {
    setState({
      title: 'Timer Started',
      subtitle: `${data.duration} minutes`,
      expanded: true
    });
  } else if (data.type === 'update') {
    const min = Math.floor(data.remaining / 60);
    const sec = data.remaining % 60;
    setState({
      title: 'Timer',
      subtitle: `${min}:${sec.toString().padStart(2, '0')} remaining`,
      expanded: true
    });
  } else if (data.type === 'end') {
    setState({
      title: 'Timer Ended',
      subtitle: 'Time\'s up!',
      mode: 'warning',
      expanded: true
    });
  }
});

// Notification events
window.dynamicIsland.onNotificationEvent((data) => {
  setState({
    title: data.title,
    subtitle: data.body,
    expanded: true
  });
});

// Click to toggle mini/expanded
island.addEventListener('click', () => {
  island.classList.toggle('expanded');
});
