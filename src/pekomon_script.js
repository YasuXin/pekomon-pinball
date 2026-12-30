const fukidashiEl = document.getElementById('guide-fukidashi');
const containerEl = document.getElementById('pekomon-container');
const touchEls = document.getElementsByClassName('pekomon-touch');

const guideContainerEl = document.getElementById('guide-container');

const guideCloseButtonEl = document.getElementById('guide-close-button')

fukidashiEl.addEventListener('mouseover', () => {
  const list = containerEl.children;
  for (let i = 0; i < list.length; i++) {
    const el = list[i];

    el.classList.add('like');

  }
})

fukidashiEl.addEventListener('mouseout', () => {
  const list = containerEl.children;
  for (let i = 0; i < list.length; i++) {
    const el = list[i];

    el.classList.remove('like');

  }
})

fukidashiEl.addEventListener('pointerdown', () => {
  guideContainerEl.classList.remove('_hidden')
})

containerEl.addEventListener('pointerdown', () => {
  guideContainerEl.classList.remove('_hidden')
})
for (let i = 0; i < touchEls.length; i++) {
  const el = touchEls[i]
  el.addEventListener('mouseover', () => {
    const list = containerEl.children;
    for (let i = 0; i < list.length; i++) {
      const el = list[i];

      el.classList.add('like');

    }
  })

  el.addEventListener('mouseout', () => {
    const list = containerEl.children;
    for (let i = 0; i < list.length; i++) {
      const el = list[i];

      el.classList.remove('like');

    }
  })
}

guideCloseButtonEl.addEventListener('pointerdown', () => {
  guideContainerEl.classList.add('_hidden')
})
