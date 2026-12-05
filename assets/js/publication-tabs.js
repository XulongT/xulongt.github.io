(function () {
  const section = document.querySelector('[data-publication-tabs]');
  if (!section) return;

  const tabList = section.querySelector('[role="tablist"]');
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function selectTab(index) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      const panel = panels[position];
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (!selected && !panel.hidden) {
        panel.querySelectorAll('video').forEach(video => video.pause());
      }
      panel.hidden = !selected;
    });
  }

  function tabFromLocation() {
    const target = document.getElementById(location.hash.slice(1));
    return panels.indexOf(target && target.closest('.publication-panel'));
  }

  function activate(index) {
    selectTab(index);
    history.replaceState(history.state, '', '#' + panels[index].id);
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activate(next);
      tabs[next].focus();
    });
  });

  section.addEventListener('play', event => {
    section.querySelectorAll('video').forEach(video => {
      if (video !== event.target && !video.paused) video.pause();
    });
  }, true);
  window.addEventListener('hashchange', () => {
    const index = tabFromLocation();
    if (index >= 0) selectTab(index);
  });
  selectTab(Math.max(0, tabFromLocation()));
  tabList.hidden = false;
})();
