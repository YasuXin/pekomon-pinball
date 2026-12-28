export const loadAudio = async (src) => {
  const context = new AudioContext()
  const data = await fetch(src)
  const buffer = await data.arrayBuffer()
  return {
    buffer: await context.decodeAudioData(buffer),
    context: context
  }
}

export const playBgm = async () => {
  const rand = Math.floor(Math.random() * 3)
  let bgm;
  if (rand === 0) bgm = await loadAudio('musics/bgm1.mp3')
  else if (rand === 1) bgm = await loadAudio('musics/bgm2.mp3')
  else bgm = await loadAudio('musics/bgm3.mp3')
  if (!bgm.buffer) return
  const gainNode = bgm.context.createGain()
  gainNode.gain.value = 0.8
  const source = bgm.context.createBufferSource()
  source.buffer = bgm.buffer
  source.connect(gainNode)
  source.loop = true
  gainNode.connect(bgm.context.destination)
  source.start(0)

  return source
}

export const attackSe1 = await loadAudio('musics/attack1.mp3')
export const attackSe3 = await loadAudio('musics/attack3.mp3')
export const attackSe4 = await loadAudio('musics/attack4.mp3')

export const gongSe2 = await loadAudio('musics/gong2.mp3')

export const selectSe1 = await loadAudio('musics/select1.mp3')

export const congratulationSe = await loadAudio('musics/congratulation.mp3')
export const buttonSe1 = await loadAudio('musics/button1.mp3')
export const buttonSe2 = await loadAudio('musics/button2.mp3')

export const hyunSe1 = await loadAudio('musics/hyun1.mp3')
export const hyunSe2 = await loadAudio('musics/hyun2.mp3')

export const explosionSe = await loadAudio('musics/explosion2.mp3')

export const playSound = async (obj, volume) => {
  if (!obj.buffer) return
  const gainNode = obj.context.createGain()
  gainNode.gain.value = volume
  const source = obj.context.createBufferSource()
  source.buffer = obj.buffer
  source.connect(gainNode)
  gainNode.connect(obj.context.destination)
  source.start(0)
}

export const playAttackSe1 = async () => {
  await playSound(attackSe1, 0.2)
}
export const playAttackSe3 = async () => {
  await playSound(attackSe3, 0.2)
}
export const playAttackSe4 = async () => {
  await playSound(attackSe4, 0.2)
}

export const playSelectSe = async () => {
  await playSound(selectSe1, 1)
}

export const playEndGongSe = async () => {
  await playSound(gongSe2, 1)
}

export const playExplosionSe = async () => {
  await playSound(explosionSe, 1)
}

export const playCongratulationSe = async () => {
  await playSound(congratulationSe, 1)
}
export const playButtonSe1 = async () => {
  await playSound(buttonSe1, 1)
}
export const playButtonSe2 = async () => {
  await playSound(buttonSe2, 1)
}
export const playHyunSe1 = async () => {
  await playSound(hyunSe1, 0.3)
}
export const playHyunSe2 = async () => {
  await playSound(hyunSe2, 0.5)
}
export const playHyunSe3 = async () => {
  await playSound(hyunSe1, 0.6)
}
