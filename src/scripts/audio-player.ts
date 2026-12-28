import { loadPosition, savePosition } from './audio-state';

let activeAudio: HTMLAudioElement | null = null;

function initAudioPlayer(wrapper: HTMLElement) {
  const controller = new AbortController();
  const { signal } = controller;

  const audio = wrapper.querySelector('.hidden-audio') as HTMLAudioElement;
  const mainContainer = wrapper.querySelector('.audio-player-container') as HTMLElement;
  const miniPlayer = wrapper.querySelector('.mini-player') as HTMLElement;
  const minimizedPlayer = wrapper.querySelector('.minimized-player') as HTMLElement;

  // Main player elements
  const playPauseBtn = wrapper.querySelector('.play-pause-btn') as HTMLButtonElement;
  const playIcon = wrapper.querySelector('.play-icon') as HTMLElement;
  const pauseIcon = wrapper.querySelector('.pause-icon') as HTMLElement;
  const currentTimeEl = wrapper.querySelector('.current-time') as HTMLElement;
  const durationEl = wrapper.querySelector('.duration') as HTMLElement;
  const progressBar = wrapper.querySelector('.progress-bar') as HTMLInputElement;
  const volumeBtn = wrapper.querySelector('.volume-btn') as HTMLButtonElement;
  const volumeIcon = wrapper.querySelector('.volume-icon') as HTMLElement;
  const mutedIcon = wrapper.querySelector('.muted-icon') as HTMLElement;
  const volumeSlider = wrapper.querySelector('.volume-slider') as HTMLInputElement;
  const speedBtn = wrapper.querySelector('.speed-btn') as HTMLButtonElement;
  const speedValue = wrapper.querySelector('.speed-value') as HTMLElement;
  const speedMenu = wrapper.querySelector('.speed-menu') as HTMLElement;

  // Mini player elements
  const miniPlayPauseBtn = wrapper.querySelector('.mini-play-pause-btn') as HTMLButtonElement;
  const miniPlayIcon = wrapper.querySelector('.mini-play-icon') as HTMLElement;
  const miniPauseIcon = wrapper.querySelector('.mini-pause-icon') as HTMLElement;
  const miniTime = wrapper.querySelector('.mini-time') as HTMLElement;
  const miniProgressBar = wrapper.querySelector('.mini-progress-bar') as HTMLInputElement;
  const miniVolumeBtn = wrapper.querySelector('.mini-volume-btn') as HTMLButtonElement;
  const miniVolumeIcon = wrapper.querySelector('.mini-volume-icon') as HTMLElement;
  const miniMutedIcon = wrapper.querySelector('.mini-muted-icon') as HTMLElement;
  const miniVolumeSlider = wrapper.querySelector('.mini-volume-slider') as HTMLInputElement;
  const miniSpeedBtn = wrapper.querySelector('.mini-speed-btn') as HTMLButtonElement;
  const miniSpeedValue = wrapper.querySelector('.mini-speed-value') as HTMLElement;
  const miniSpeedMenu = wrapper.querySelector('.mini-speed-menu') as HTMLElement;
  const miniMinimizeBtn = wrapper.querySelector('.mini-minimize-btn') as HTMLButtonElement;
  const miniCloseBtn = wrapper.querySelector('.mini-close-btn') as HTMLButtonElement;

  // Minimized player elements
  const minimizedPlayPauseBtn = wrapper.querySelector('.minimized-play-pause-btn') as HTMLButtonElement;
  const minimizedPlayIcon = wrapper.querySelector('.minimized-play-icon') as HTMLElement;
  const minimizedPauseIcon = wrapper.querySelector('.minimized-pause-icon') as HTMLElement;
  const minimizedTime = wrapper.querySelector('.minimized-time') as HTMLElement;
  const minimizedExpandBtn = wrapper.querySelector('.minimized-expand-btn') as HTMLButtonElement;
  const minimizedCloseBtn = wrapper.querySelector('.minimized-close-btn') as HTMLButtonElement;

  // Keep the existing per-track keys so saved positions survive the migration.
  const storageKey = `${wrapper.dataset.audioPlayer}-position-${wrapper.dataset.src}`;
  const savePlaybackPosition = () => savePosition(storageKey, audio);

  // Format time helper
  function formatTime(seconds: number): string {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // The media play event does not bubble. Capture it to close other players.
  document.addEventListener('play', (event) => {
    if (event.target !== audio && event.target instanceof HTMLAudioElement) {
      audio.pause();
      miniPlayer.style.display = 'none';
      minimizedPlayer.style.display = 'none';
    }
  }, { capture: true, signal });

  // Play/Pause functionality
  function togglePlayPause() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') showDownload();
    });
  }

  // Unsupported <source> types may emit an error without rejecting play().
  function showDownload() {
    if (signal.aborted) return;
    closePlayer();
    wrapper.querySelector<HTMLElement>('.playback-fallback')!.hidden = false;
  }
  audio.addEventListener('error', showDownload, { capture: true, signal });

  function updatePlayPauseIcons(isPlaying: boolean) {
    if (isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'inline-block';
      miniPlayIcon.style.display = 'none';
      miniPauseIcon.style.display = 'inline-block';
      minimizedPlayIcon.style.display = 'none';
      minimizedPauseIcon.style.display = 'inline-block';
    } else {
      playIcon.style.display = 'inline-block';
      pauseIcon.style.display = 'none';
      miniPlayIcon.style.display = 'inline-block';
      miniPauseIcon.style.display = 'none';
      minimizedPlayIcon.style.display = 'inline-block';
      minimizedPauseIcon.style.display = 'none';
    }
  }

  playPauseBtn?.addEventListener('click', togglePlayPause);
  miniPlayPauseBtn?.addEventListener('click', togglePlayPause);
  minimizedPlayPauseBtn?.addEventListener('click', togglePlayPause);

  // Update time and progress
  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audio.duration);
    const saved = loadPosition(storageKey);
    if (!saved || saved.currentTime >= audio.duration - 5) return;
    audio.currentTime = saved.currentTime;
    setSpeed(saved.playbackRate);
    updateVolume(saved.muted ? 0 : Math.round(saved.volume * 100));
  });

  // Auto-save playback position every 5 seconds
  let autoSaveInterval: number;
  audio.addEventListener('play', () => {
    if (signal.aborted) return;
    clearInterval(autoSaveInterval);
    autoSaveInterval = window.setInterval(savePlaybackPosition, 5000);
    activeAudio = audio;
    updatePlayPauseIcons(true);
  });

  audio.addEventListener('pause', () => {
    clearInterval(autoSaveInterval);
    updatePlayPauseIcons(false);
    savePlaybackPosition();
  });

  audio.addEventListener('timeupdate', () => {
    const currentTime = audio.currentTime;
    const duration = audio.duration;

    currentTimeEl.textContent = formatTime(currentTime);
    miniTime.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`;
    minimizedTime.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`;

    if (duration) {
      const progress = (currentTime / duration) * 100;
      progressBar.value = progress.toString();
      miniProgressBar.value = progress.toString();
    }
  });

  // Seek functionality
  function seek(e: Event) {
    const target = e.target as HTMLInputElement;
    if (!Number.isFinite(audio.duration)) return;
    const seekTime = (parseFloat(target.value) / 100) * audio.duration;
    audio.currentTime = seekTime;
  }

  progressBar?.addEventListener('input', seek);
  miniProgressBar?.addEventListener('input', seek);

  // Volume control
  function updateVolume(value: number) {
    audio.volume = value / 100;
    volumeSlider.value = value.toString();
    miniVolumeSlider.value = value.toString();

    if (value === 0) {
      volumeIcon.style.display = 'none';
      mutedIcon.style.display = 'inline-block';
      miniVolumeIcon.style.display = 'none';
      miniMutedIcon.style.display = 'inline-block';
    } else {
      volumeIcon.style.display = 'inline-block';
      mutedIcon.style.display = 'none';
      miniVolumeIcon.style.display = 'inline-block';
      miniMutedIcon.style.display = 'none';
    }
  }

  volumeSlider?.addEventListener('input', (e) => {
    updateVolume(parseFloat((e.target as HTMLInputElement).value));
  });

  miniVolumeSlider?.addEventListener('input', (e) => {
    updateVolume(parseFloat((e.target as HTMLInputElement).value));
  });

  // Mute toggle
  let previousVolume = 100;
  function toggleMute() {
    if (audio.volume > 0) {
      previousVolume = audio.volume * 100;
      updateVolume(0);
    } else {
      updateVolume(previousVolume);
    }
  }

  volumeBtn?.addEventListener('click', toggleMute);
  miniVolumeBtn?.addEventListener('click', toggleMute);

  // Speed control
  function setSpeed(speed: number) {
    audio.playbackRate = speed;
    speedValue.textContent = `${speed}×`;
    miniSpeedValue.textContent = `${speed}×`;

    // Update active state in menus
    wrapper.querySelectorAll('.speed-menu button, .mini-speed-menu button').forEach(btn => {
      btn.classList.remove('active');
      if (parseFloat((btn as HTMLElement).dataset.speed || '1') === speed) {
        btn.classList.add('active');
      }
    });
  }

  // Speed button toggle
  speedBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    speedMenu.style.display = speedMenu.style.display === 'none' ? 'block' : 'none';
  });

  miniSpeedBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    miniSpeedMenu.style.display = miniSpeedMenu.style.display === 'none' ? 'block' : 'none';
  });

  // Speed menu item clicks
  wrapper.querySelectorAll('.speed-menu button, .mini-speed-menu button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const speed = parseFloat((e.target as HTMLElement).dataset.speed || '1');
      setSpeed(speed);
      speedMenu.style.display = 'none';
      miniSpeedMenu.style.display = 'none';
    });
  });

  // Close speed menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!speedBtn?.contains(e.target as Node) && !speedMenu?.contains(e.target as Node)) {
      speedMenu.style.display = 'none';
    }
    if (!miniSpeedBtn?.contains(e.target as Node) && !miniSpeedMenu?.contains(e.target as Node)) {
      miniSpeedMenu.style.display = 'none';
    }
  }, { signal });

  // Mini player visibility based on scroll
  let miniPlayerTimeout: number;
  const observer = new IntersectionObserver((entries) => {
    if (signal.aborted) return;
    entries.forEach(entry => {
      clearTimeout(miniPlayerTimeout);
      // Show mini player if main player is not visible and audio has been played
      if (
        !entry.isIntersecting &&
        (audio.currentTime > 0 || !audio.paused) &&
        activeAudio === audio
      ) {
        // Only show mini player if minimized player is not visible
        if (minimizedPlayer.style.display !== 'flex') {
          miniPlayer.style.display = 'block';
        }
      } else if (entry.isIntersecting) {
        // Hide both players when main player is visible
        miniPlayerTimeout = window.setTimeout(() => {
          miniPlayer.style.display = 'none';
          minimizedPlayer.style.display = 'none';
        }, 300);
      }
    });
  }, {
    threshold: 0.1
  });

  observer.observe(mainContainer);

  // Minimize mini player (show minimized version)
  miniMinimizeBtn?.addEventListener('click', () => {
    miniPlayer.style.display = 'none';
    minimizedPlayer.style.display = 'flex';
  });

  // Expand minimized player (show full mini player)
  minimizedExpandBtn?.addEventListener('click', () => {
    minimizedPlayer.style.display = 'none';
    miniPlayer.style.display = 'block';
  });

  function closePlayer() {
    clearInterval(autoSaveInterval);
    audio.pause();
    savePlaybackPosition();
    if (activeAudio === audio) activeAudio = null;
    updatePlayPauseIcons(false);
    miniPlayer.style.display = 'none';
    minimizedPlayer.style.display = 'none';
  }

  miniCloseBtn.addEventListener('click', closePlayer);
  minimizedCloseBtn.addEventListener('click', closePlayer);

  audio.addEventListener('ended', closePlayer);
  window.addEventListener('pagehide', savePlaybackPosition, { signal });
  document.addEventListener('astro:before-swap', () => {
    controller.abort();
    observer.disconnect();
    clearTimeout(miniPlayerTimeout);
    clearInterval(autoSaveInterval);
    if (activeAudio === audio) activeAudio = null;
    if (!audio.paused) {
      audio.pause();
      savePlaybackPosition();
    }
  }, { once: true });

  updatePlayPauseIcons(false);
}

// Bind controls immediately so play() runs during the click that reveals the
// summary. preload="none" keeps both media files off the network until playback.
function initAudioPlayers() {
  document.querySelectorAll<HTMLElement>('[data-audio-player]').forEach(initAudioPlayer);
}

initAudioPlayers();
document.addEventListener('astro:after-swap', initAudioPlayers);
