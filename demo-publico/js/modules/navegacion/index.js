export function inicializarNavegacionModulos() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function seleccionarModulo(tab, moverFoco = false) {
    const panelActivo = tab.getAttribute('aria-controls');

    tabs.forEach((item) => {
      const seleccionado = item === tab;
      item.setAttribute('aria-selected', String(seleccionado));
      item.tabIndex = seleccionado ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== panelActivo;
    });

    if (moverFoco) tab.focus();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => seleccionarModulo(tab));

    tab.addEventListener('keydown', (event) => {
      const currentIndex = tabs.indexOf(tab);
      let nextIndex;

      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      seleccionarModulo(tabs[nextIndex], true);
    });
  });
}
