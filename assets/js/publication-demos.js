(function () {
  document.querySelectorAll('[data-demo-player]').forEach(player => {
    const button = player.querySelector('.demo-toggle');
    const icon = button.querySelector('i');
    const figure = player.querySelector('.demo-media');
    const video = figure.querySelector('video');
    const name = video.getAttribute('aria-label');
    const compact = button.hasAttribute('aria-expanded');

    function setExpanded(expanded) {
      if (!compact) return;
      figure.hidden = !expanded;
      button.setAttribute('aria-expanded', String(expanded));
    }

    function syncButton() {
      const playing = !video.paused && !video.ended && !video.error;
      const label = (playing ? 'Pause ' : 'Play ') + name;
      button.setAttribute('aria-label', label);
      button.title = label;
      icon.classList.toggle('fa-play', !playing);
      icon.classList.toggle('fa-pause', playing);
    }

    function useNativePlayer() {
      video.controls = true;
      setExpanded(true);
      button.hidden = true;
    }

    button.addEventListener('click', () => {
      if (!video.paused && !video.ended) {
        video.pause();
        video.controls = false;
        setExpanded(false);
        return;
      }
      setExpanded(true);
      video.play().catch(error => {
        if (error.name !== 'AbortError') useNativePlayer();
      });
    });

    video.addEventListener('play', () => {
      video.controls = true;
      syncButton();
    });
    video.addEventListener('pause', () => {
      syncButton();
      if (player.closest('.publication-panel').hidden) setExpanded(false);
    });
    video.addEventListener('ended', () => {
      video.controls = false;
      setExpanded(false);
      syncButton();
    });
    video.addEventListener('error', useNativePlayer);

    const caption = figure.querySelector('[data-demo-cues]');
    if (caption) {
      const firstCaption = caption.textContent;
      const cues = JSON.parse(caption.dataset.demoCues);
      function syncCaption() {
        let text = firstCaption;
        for (const cue of cues) {
          if (video.currentTime < cue.time) break;
          text = cue.text;
        }
        if (caption.textContent !== text) caption.textContent = text;
      }
      ['timeupdate', 'seeked', 'emptied'].forEach(event => video.addEventListener(event, syncCaption));
    }

    // Keep native controls available when JavaScript is disabled or playback fails.
    if (!video.error) {
      button.hidden = false;
      video.controls = false;
      syncButton();
    }
  });
})();
