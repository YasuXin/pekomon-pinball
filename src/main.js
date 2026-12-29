import * as THREE from "three";
import {MeshBasicMaterial} from "three";
import RAPIER from '@dimforge/rapier3d-compat';
import {Brush, Evaluator, SUBTRACTION} from "three-bvh-csg";
import {GLTFLoader, OrbitControls, RoomEnvironment} from "three/addons";
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

import {
  historyCloseButtonEl,
  historyContainerEl,
  historyButtonEl,
  signupButtonEl,
  loginButtonEl,
  resultSignupButtonEl,
  resultLoginButtonEl,
  signupContainerEl,
  loginContainerEl,
  signupSubmitFormEl,
  loginSubmitFormEl,
  authBackgroundEl,
  updateNameButtonEl,
  updateNameContainerEl,
  updatePasswordButtonEl,
  updatePasswordContainerEl,
  deleteHistoryButtonEl,
  deleteHistoryContainerEl,
  deleteAccountButtonEl,
  deleteAccountContainerEl,
  signupCloseButtonEl,
  loginCloseButtonEl,
  updateNameCloseButtonEl,
  updatePasswordCloseButtonEl,
  deleteHistoryCloseButtonEl,
  deleteAccountCloseButtonEl,
  signupNameInputEl,
  signupPasswordInputEl,
  signupSubmitButtonEl,
  updateNameInputEl,
  updateNameSubmitButtonEl,
  loginNameInputEl,
  loginPasswordInputEl,
  loginSubmitButtonEl,
  updateOldPasswordInputEl,
  updateNewPasswordInputEl,
  updatePasswordSubmitButtonEl,
  loadingBackgroundEl,
  signupErrorEl,
  signup400ErrorEl,
  signup409ErrorEl,
  login400ErrorEl,
  loginErrorEl,
  updateName400ErrorEl,
  updateName409ErrorEl,
  updateNameErrorEl,
  updateNameSubmitFormEl,
  updatePassword400ErrorEl,
  updatePasswordErrorEl,
  updatePasswordSubmitFormEl,
  deleteHistorySubmitButtonEl,
  deleteHistoryErrorEl,
  deleteHistorySubmitFormEl,
  deleteAccountSubmitButtonEl,
  deleteAccountErrorEl,
  deleteAccountSubmitFormEl,
  authBoxEl,
  authFreeBoxEl,
  logoutButtonEl,
  resultAuthEl,
  resultNotAuthEl,
  resultZeroScoreEl,
  resultPostErrorEl,
  resultYourRankingEl,
  difficultTBodyEl,
  easyTBodyEl,
  wachaTBodyEl,
  userNameEls,
  autoCameraButton1,
  autoCameraButton2,
  targetButtonRed,
  targetButtonOrange,
  targetButtonGray,
  resultBackgroundEl,
  resultScoreEl,
  startButtonEl,
  easyStartButtonEl,
  wachaStartButtonEl,
  tabletTouchPlungerButtonEl,
  tabletTouchFlipperButtonEl,
  titleBackGroundEl,
  resultDifficultModeEl,
  resultEasyModeEl,
  resultWachaModeEl,
  pekomonReloadButtonEl,
  cameraButton1,
  cameraButton2,
  cameraButton3,
  cameraArrowButtonEl,
  cameraButtonsEl,
  cameraButtonParentEl,
  resultBackTitleEl,
  scoreTextEl,
  lifeTextEl, internalServerErrorEl, internalServerErrorButtonEl
} from "./elements.js"
import {
  playAttackSe1, playAttackSe3,
  playAttackSe4, playBgm, playButtonSe1, playButtonSe2,
  playCongratulationSe, playEndGongSe, playExplosionSe,
  playHyunSe1,
  playHyunSe2, playHyunSe3, playSelectSe
} from "./audio.js";

const base_url = import.meta.env.VITE_API_URL

const cookieKey = '__jisaku_games_access_token'
const maxAge = 1800

const myAccount = new Map()

historyCloseButtonEl.addEventListener('pointerdown', () => {
  historyContainerEl.classList.add('_hidden')
})
historyButtonEl.addEventListener('pointerdown', async () => {
  historyContainerEl.classList.remove('_hidden')
  await initUser()
})

signupButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  signupContainerEl.classList.remove('_hidden')
})
loginButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  loginContainerEl.classList.remove('_hidden')
})
resultSignupButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  signupContainerEl.classList.remove('_hidden')
})
resultLoginButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  loginContainerEl.classList.remove('_hidden')
})
updateNameButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  updateNameContainerEl.classList.remove('_hidden')
})
updatePasswordButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  updatePasswordContainerEl.classList.remove('_hidden')
})
deleteHistoryButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  deleteHistoryContainerEl.classList.remove('_hidden')
})
deleteAccountButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.remove('_hidden')
  deleteAccountContainerEl.classList.remove('_hidden')
})

signupCloseButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.add('_hidden')
  signupContainerEl.classList.add('_hidden')
})
loginCloseButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.add('_hidden')
  loginContainerEl.classList.add('_hidden')
})
updateNameCloseButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.add('_hidden')
  updateNameContainerEl.classList.add('_hidden')
})
updatePasswordCloseButtonEl.addEventListener('pointerdown', () => {
  authBackgroundEl.classList.add('_hidden')
  updatePasswordContainerEl.classList.add('_hidden')
})
deleteHistoryCloseButtonEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  authBackgroundEl.classList.add('_hidden')
  deleteHistoryContainerEl.classList.add('_hidden')
})
deleteAccountCloseButtonEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  authBackgroundEl.classList.add('_hidden')
  deleteAccountContainerEl.classList.add('_hidden')
})

internalServerErrorButtonEl.addEventListener('pointerdown', () => {
  internalServerErrorEl.classList.add('_hidden')
})

// サインアップバリデーション
const passwordReg = /^[a-zA-Z0-9.?/-]{4,20}$/
const upperCaseReg = /[A-Z]/
const lowerCaseReg = /[a-z]/
const numberReg = /[0-9]/

let signupName = ''
let signupPassword = ''

let signupNameOk = false
let signupPasswordOk = false

signupNameInputEl.addEventListener('input', () => {
  validateSignup()
})

signupPasswordInputEl.addEventListener('input', () => {
  validateSignup()
})

const validateSignup = () => {
  signupName = signupNameInputEl.value
  signupPassword = signupPasswordInputEl.value
  signupNameOk = validateName(signupName)
  signupPasswordOk = validatePassword(signupPassword)
  if (signupNameOk && signupPasswordOk) {
    signupSubmitButtonEl.disabled = false
    signupSubmitButtonEl.classList.remove('_disabled')
  } else {
    signupSubmitButtonEl.disabled = true
    signupSubmitButtonEl.classList.add('_disabled')
  }
}

const validateName = (name) => {
  return name.length > 0 && name.length <= 8
}

const validatePassword = (password) => {
  if (!upperCaseReg.test(password)) return false
  if (!lowerCaseReg.test(password)) return false
  if (!numberReg.test(password)) return false
  return passwordReg.test(password);
}

// 名前の変更バリデーション
let updateName = ''

updateNameInputEl.addEventListener('input', () => {
  validateUpdateName()
})

const validateUpdateName = () => {
  updateName = updateNameInputEl.value
  if (validateName(updateName)) {
    updateNameSubmitButtonEl.disabled = false
    updateNameSubmitButtonEl.classList.remove('_disabled')
  } else {
    updateNameSubmitButtonEl.disabled = true
    updateNameSubmitButtonEl.classList.add('_disabled')
  }
}

// ログインバリデーション
let loginName = ''
let loginPassword = ''

let loginNameOk = false
let loginPasswordOk = false

loginNameInputEl.addEventListener('input', () => {
  validateLogin()
})

loginPasswordInputEl.addEventListener('input', () => {
  validateLogin()
})

const validateLogin = () => {
  loginName = loginNameInputEl.value
  loginPassword = loginPasswordInputEl.value
  loginNameOk = validateName(loginName)
  loginPasswordOk = validatePassword(loginPassword)
  if (loginNameOk && loginPasswordOk) {
    loginSubmitButtonEl.disabled = false
    loginSubmitButtonEl.classList.remove('_disabled')
  } else {
    loginSubmitButtonEl.disabled = true
    loginSubmitButtonEl.classList.add('_disabled')
  }
}

// パスワード変更バリデーション
let updateOldPassword = ''
let updateNewPassword = ''

let updateOldPasswordOk = false
let updateNewPasswordOk = false

updateOldPasswordInputEl.addEventListener('input', () => {
  validateUpdatePassword()
})

updateNewPasswordInputEl.addEventListener('input', () => {
  validateUpdatePassword()
})

const validateUpdatePassword = () => {
  updateOldPassword = updateOldPasswordInputEl.value
  updateNewPassword = updateNewPasswordInputEl.value
  updateOldPasswordOk = validatePassword(updateOldPassword)
  updateNewPasswordOk = validatePassword(updateNewPassword)
  if (updateOldPasswordOk && updateNewPasswordOk) {
    updatePasswordSubmitButtonEl.disabled = false
    updatePasswordSubmitButtonEl.classList.remove('_disabled')
  } else {
    updatePasswordSubmitButtonEl.disabled = true
    updatePasswordSubmitButtonEl.classList.add('_disabled')
  }
}


const convertCookieToObject = () => {
  const cookies = document.cookie

  const cookiePairs = cookies.split('; ');
  const cookieObject = {};
  cookiePairs.forEach(pair => {
    const [key, value] = pair.split('=');
    cookieObject[key] = value;
  });
  return cookieObject;
}

const throwError = async (res) => {
  const errorBody = await res.text().catch(() => "")
  const err = new Error(`HTTP ${res.status} : ${res.statusText}`)
  err.status = res.status
  err.body = errorBody
  return err
}

const throwConsoleError = (e) => {
  if (e.status === 401) {
    console.error('UNAUTHORIZED : ' + e)
  } else if (e.status === 404) {
    console.error('NOT FOUND : ' + e)
  } else if (e.status === 400) {
    console.error('BAD REQUEST : ' + e)
  } else if (e.status === 405) {
    console.error('METHOD NOT ALLOWED : ' + e)
  } else if (e.status === 409) {
    console.error('CONFLICT : ' + e)
  } else if (e.status === 500) {
    console.error('INTERNAL SERVER ERROR : ' + e)
    internalServerErrorEl.classList.remove('_hidden')
  } else {
    console.error(e)
  }
}

const getWithAuth = async (url, fallback = null) => {
  try {
    const res = await fetch(base_url + url, {
      method: 'GET',
      credentials: "include",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${myAccount.get('token')}`
      },
    })
    if (!res.ok) {
      return await throwError(res)
    }
    return res
  } catch (e) {
    throwConsoleError(e)
    return fallback
  }
}

const post = async (url, payload = {}, fallback = null) => {
  try {
    const res = await fetch(base_url + url, {
      method: 'POST',
      credentials: "include",
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
      },
    })
    if (!res.ok) {
      return await throwError(res)
    }
    return res
  } catch (e) {
    throwConsoleError(e)
    return fallback
  }
}

const postWithAuth = async (url, payload = {}, fallback = null) => {
  try {
    const res = await fetch(base_url + url, {
      method: 'POST',
      credentials: "include",
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${myAccount.get('token')}`
      },
    })
    if (!res.ok) {
      return await throwError(res)
    }
    return res
  } catch (e) {
    throwConsoleError(e)
    return fallback
  }
}

const patchWithAuth = async (url, payload = {}, fallback = null) => {
  try {
    const res = await fetch(base_url + url, {
      method: 'PATCH',
      credentials: "include",
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${myAccount.get('token')}`
      },
    })
    if (!res.ok) {
      return await throwError(res)
    }
    return res
  } catch (e) {
    throwConsoleError(e)
    return fallback
  }
}

const deleteWithAuth = async (url, payload = {}, fallback = null) => {
  try {
    const res = await fetch(base_url + url, {
      method: 'DELETE',
      credentials: "include",
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${myAccount.get('token')}`
      },
    })
    if (!res.ok) {
      return await throwError(res)
    }
    return res
  } catch (e) {
    throwConsoleError(e)
    return fallback
  }
}

let isSubmittedFromResult = false // リザルト画面からサインアップ、ログインを行う場合、そのあとにcreatePinballMyRankingAndTop10を実行する

// サインアップ
const signupSubmit = async (e) => {
  e.preventDefault();
  loadingBackgroundEl.classList.remove('_hidden')
  signupSubmitButtonEl.disabled = true
  signupSubmitButtonEl.classList.add('_disabled')
  const payload = {name: signupName, password: signupPassword}
  const res = await post('/auth/signup', payload)

  signupErrorEl.classList.add('_hidden')
  signup409ErrorEl.classList.add('_hidden')
  signup400ErrorEl.classList.add('_hidden')

  if (res.ok) {
    await setAccount(res)
    await setUser()
    if (isSubmittedFromResult && score > 0) {
      isSubmittedFromResult = false
      await createPinballMyRankingAndTop10()
    }
    authBackgroundEl.classList.add('_hidden')
    updateNameContainerEl.classList.add('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
    signupNameInputEl.value = ''
    signupPasswordInputEl.value = ''

    signupSubmitButtonEl.disabled = false
    signupSubmitButtonEl.classList.true('_disabled')

    await getMyRankings()
    createHistoryDom()

  } else {
    if (res.status === 400) signup400ErrorEl.classList.remove('_hidden')
    else if (res.status === 409) signup409ErrorEl.classList.remove('_hidden')
    else signupErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
signupSubmitFormEl.addEventListener('submit', signupSubmit)

// ログイン
const loginSubmit = async (e) => {
  e.preventDefault();
  loginSubmitButtonEl.disabled = true
  loginSubmitButtonEl.classList.add('_disabled')
  loadingBackgroundEl.classList.remove('_hidden')
  const payload = {name: loginName, password: loginPassword}
  const res = await post('/auth/login', payload)

  login400ErrorEl.classList.add('_hidden')
  loginErrorEl.classList.add('_hidden')

  if (res.ok) {
    await setAccount(res)
    await setUser()
    if (isSubmittedFromResult && score > 0) {
      isSubmittedFromResult = false
      await createPinballMyRankingAndTop10()
    }
    authBackgroundEl.classList.add('_hidden')
    updateNameContainerEl.classList.add('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
    loginNameInputEl.value = ''
    loginPasswordInputEl.value = ''

    loginSubmitButtonEl.disabled = false
    loginSubmitButtonEl.classList.remove('_disabled')

    await getMyRankings()
    createHistoryDom()

  } else {
    if (res.status === 400) login400ErrorEl.classList.remove('_hidden')
    else loginErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
loginSubmitFormEl.addEventListener('submit', loginSubmit)

// 名前の変更
const updateNameSubmit = async (e) => {
  e.preventDefault();
  updateNameSubmitButtonEl.disabled = true
  updateNameSubmitButtonEl.classList.add('_disabled')
  loadingBackgroundEl.classList.remove('_hidden')

  await refreshIfAccessCookieNotExists()

  const payload = {name: updateName}
  const res = await patchWithAuth('/user', payload)

  updateName400ErrorEl.classList.add('_hidden')
  updateName409ErrorEl.classList.add('_hidden')
  updateNameErrorEl.classList.add('_hidden')

  if (res.ok) {
    const res_json = await res.json()
    myAccount.set('user', res_json)
    await setUser()
    if (isSubmittedFromResult && score > 0) {
      isSubmittedFromResult = false
      await createPinballMyRankingAndTop10()
    }
    loadingBackgroundEl.classList.add('_hidden')
    authBackgroundEl.classList.add('_hidden')
    updateNameContainerEl.classList.add('_hidden')
    updateNameInputEl.value = ''

    updateNameSubmitButtonEl.disabled = false
    updateNameSubmitButtonEl.classList.remove('_disabled')

    await getMyRankings()
    createHistoryDom()

  } else {
    if (res.status === 400) updateName400ErrorEl.classList.remove('_hidden')
    else if (res.status === 409) updateName409ErrorEl.classList.remove('_hidden')
    else updateNameErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
updateNameSubmitFormEl.addEventListener('submit', updateNameSubmit)

// パスワードの変更
const updatePasswordSubmit = async (e) => {
  e.preventDefault();
  updatePasswordSubmitButtonEl.disabled = true
  updatePasswordSubmitButtonEl.classList.add('_disabled')
  loadingBackgroundEl.classList.remove('_hidden')

  await refreshIfAccessCookieNotExists()

  const payload = {old_password: updateOldPassword, new_password: updateNewPassword}
  const res = await patchWithAuth('/password', payload)

  updatePassword400ErrorEl.classList.add('_hidden')
  updatePasswordErrorEl.classList.add('_hidden')

  if (res.ok) {
    const res_json = await res.json()
    myAccount.set('user', res_json)
    await setUser()
    if (isSubmittedFromResult && score > 0) {
      isSubmittedFromResult = false
      await createPinballMyRankingAndTop10()
    }
    loadingBackgroundEl.classList.add('_hidden')
    authBackgroundEl.classList.add('_hidden')
    updatePasswordContainerEl.classList.add('_hidden')
    updateOldPasswordInputEl.value = ''
    updateNewPasswordInputEl.value = ''

    await getMyRankings()
    createHistoryDom()

  } else {
    if (res.status === 400) updatePassword400ErrorEl.classList.remove('_hidden')
    else updatePasswordErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
updatePasswordSubmitFormEl.addEventListener('submit', updatePasswordSubmit)

// 記録を消す
const deleteHistorySubmit = async (e) => {
  e.preventDefault();
  deleteHistorySubmitButtonEl.disabled = true
  deleteHistorySubmitButtonEl.classList.add('_disabled')
  loadingBackgroundEl.classList.remove('_hidden')

  await refreshIfAccessCookieNotExists()

  const res = await deleteWithAuth('/pinball/ranking')

  deleteHistoryErrorEl.classList.add('_hidden')

  if (res.ok) {
    const res_json = await res.json()
    myAccount.set('user', res_json)
    await setUser()
    if (isSubmittedFromResult && score > 0) {
      isSubmittedFromResult = false
      await createPinballMyRankingAndTop10()
    }
    loadingBackgroundEl.classList.add('_hidden')
    authBackgroundEl.classList.add('_hidden')
    deleteHistoryContainerEl.classList.add('_hidden')

    deleteHistorySubmitButtonEl.disabled = false
    deleteHistorySubmitButtonEl.classList.remove('_disabled')

    await getMyRankings()
    createHistoryDom()

  } else {
    deleteHistoryErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
deleteHistorySubmitFormEl.addEventListener('submit', deleteHistorySubmit)

// アカウントを消す
const deleteAccountSubmit = async (e) => {
  e.preventDefault();
  deleteAccountSubmitButtonEl.disabled = true
  deleteAccountSubmitButtonEl.classList.add('_disabled')
  loadingBackgroundEl.classList.remove('_hidden')

  await refreshIfAccessCookieNotExists()

  const res = await deleteWithAuth('/user')

  deleteAccountErrorEl.classList.add('_hidden')

  if (res.ok) {
    myAccount.delete('token')
    myAccount.delete('user')
    myAccount.delete('myRankings')
    await setUser()
    createHistoryDom()
    historyContainerEl.classList.add('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
    authBackgroundEl.classList.add('_hidden')
    deleteAccountContainerEl.classList.add('_hidden')

    deleteAccountSubmitButtonEl.disabled = false
    deleteAccountSubmitButtonEl.classList.remove('_disabled')

  } else {
    deleteAccountErrorEl.classList.remove('_hidden')
    loadingBackgroundEl.classList.add('_hidden')
  }
}
deleteAccountSubmitFormEl.addEventListener('submit', deleteAccountSubmit)

const refresh_token = async () => {

  const res = await post('/auth/refresh')

  if (res.ok) {
    await setAccount(res)
  } else {
    authBoxEl.classList.add('_hidden')
    authFreeBoxEl.classList.remove('_hidden')
  }
}

// ログアウト
const logout = async () => {

  await refreshIfAccessCookieNotExists()

  const res = await postWithAuth('/auth/logout')

  if (res.ok) {
    resetAuthForm()
    myAccount.delete('token')
    myAccount.delete('user')
    myAccount.delete('myRankings')
    document.cookie = `${cookieKey}=; path=/; max-age=0;`

    await setUser()
    createHistoryDom()
  }
}
logoutButtonEl.addEventListener('pointerdown', logout)

const getCurrentUser = async () => {
  const res = await getWithAuth('/current-user').then(res => res.json())

  myAccount.set('user', res)
}

const getMyRankings = async () => {
  const res = await getWithAuth('/pinball/ranking')

  if (res.ok) {
    const res_json = await res.json()
    myAccount.set('myRankings', res_json.rankings)
  }

}

const refreshIfAccessCookieNotExists = async () => {
  if (!isAccessCookieExist()) {
    console.log('refresh_token')
    await refresh_token()

    await getMyRankings()
    createHistoryDom()
  }
}

const isAccessCookieExist = () => {
  let flag = false
  Object.entries(convertCookieToObject()).forEach(([key, value]) => {
    if (key === cookieKey) flag = true
  })
  return flag
}

const createPinballMyRankingAndTop10 = async () => {

  await refreshIfAccessCookieNotExists()

  if (myAccount.get('token') && myAccount.get('user')) {
    let mode = 1;
    if (isEasyMode) mode = 2
    if (isWachaMode) mode = 3
    const res = await postWithAuth('/pinball/ranking', {score: Number(score), mode: Number(mode)})

    if (res.ok) {
      const res_json = await res.json()
      resultAuthEl.classList.remove('_hidden')
      resultNotAuthEl.classList.add('_hidden')
      resultZeroScoreEl.classList.add('_hidden')
      resultPostErrorEl.classList.add('_hidden')
      resultYourRankingEl.innerText = res_json.my_ranking + ''
      setRankingTop10(res_json.top10)
    } else {
      resultAuthEl.classList.add('_hidden')
      resultNotAuthEl.classList.add('_hidden')
      resultZeroScoreEl.classList.add('_hidden')
      resultPostErrorEl.classList.remove('_hidden')
    }
  } else {
    resultAuthEl.classList.add('_hidden')
    resultNotAuthEl.classList.remove('_hidden')
    resultZeroScoreEl.classList.add('_hidden')
    resultPostErrorEl.classList.add('_hidden')
  }
}

const resultRankingTBodyEl = document.getElementById('result-ranking-tbody')

const setRankingTop10 = (arr) => {
  resultRankingTBodyEl.innerHTML = ''
  for (let i = 0; i < 10; i++) {
    if (arr[i]) {
      if (arr[i].token === myAccount.get('user').token) {
        const text = `
                             <tr>
                                <th>${arr[i].ranking}</th>
                                <td style="font-weight: bold; color: blue">${arr[i].name}@${arr[i].token}</td>
                                <td style="font-weight: bold; color: blue">${arr[i].score}</td>
                             </tr>
                          `
        resultRankingTBodyEl.innerHTML += text
      } else {
        const text = `
                             <tr>
                                <th>${arr[i].ranking}</th>
                                <td>${arr[i].name}@${arr[i].token}</td>
                                <td>${arr[i].score}</td>
                             </tr>
                          `
        resultRankingTBodyEl.innerHTML += text
      }

    } else {
      const text = `
                             <tr>
                                <th>${i}</th>
                                <td>-</td>
                                <td>-</td>
                             </tr>
                          `
      resultRankingTBodyEl.innerHTML += text
    }
  }
}

const resetAuthForm = () => {
  signupNameInputEl.value = ''
  signupPasswordInputEl.value = ''
  loginNameInputEl.value = ''
  loginPasswordInputEl.value = ''
  signupNameOk = false
  signupPasswordOk = false
  loginNameOk = false
  loginPasswordOk = false
  signupSubmitButtonEl.disabled = true
  signupSubmitButtonEl.classList.add('_disabled')
  loginSubmitButtonEl.disabled = true
  loginSubmitButtonEl.classList.add('_disabled')
  loginName = ''
  loginPassword = ''
  signupName = ''
  signupPassword = ''
  authBackgroundEl.classList.add('_hidden')
  signupContainerEl.classList.add('_hidden')
  loginContainerEl.classList.add('_hidden')
}

// ロンドン時刻で来るので、東京時間に変換する
const createDateTimeStrFromRow = (d) => {
  const dateRow = new Date(d)
  dateRow.setHours(dateRow.getHours() + 9)
  const dateTimeArr = dateRow.toISOString().split('T')
  const dateArr = dateTimeArr[0].split('-')
  const timeArr = dateTimeArr[1].split(':')
  return dateArr[0] + '/' + dateArr[1] + '/' + dateArr[2] + '　' + timeArr[0] + ':' + timeArr[1]
}

const createHistoryDom = () => {

  const rankings = myAccount.get('myRankings')
  if (!rankings) return

  difficultTBodyEl.innerHTML = ''
  easyTBodyEl.innerHTML = ''
  wachaTBodyEl.innerHTML = ''

  if (rankings[0].length > 0) {
    for (let i = 0; i < rankings[0].length; i++) {

      if (i > 10) break

      const createdAt = createDateTimeStrFromRow(rankings[0][i].created_at)

      const text = `
                          <tr>
                            <th>${rankings[0][i].ranking}</th>
                            <td>${rankings[0][i].score}</td>
                            <td>${createdAt}</td>
                           </tr>
                          `
      difficultTBodyEl.innerHTML += text
    }
  } else {
    const text = `
                          <tr>
                            <th>-</th>
                            <td>-</td>
                            <td>-</td>
                           </tr>
                        `
    difficultTBodyEl.innerHTML += text
  }

  if (rankings[1].length > 0) {
    for (let i = 0; i < rankings[1].length; i++) {

      if (i > 10) break

      const createdAt = createDateTimeStrFromRow(rankings[1][i].created_at)

      const text = `
                          <tr>
                            <th>${rankings[1][i].ranking}</th>
                            <td>${rankings[1][i].score}</td>
                            <td>${createdAt}</td>
                           </tr>
                          `
      easyTBodyEl.innerHTML += text
    }
  } else {
    const text = `
                          <tr>
                            <th>-</th>
                            <td>-</td>
                            <td>-</td>
                           </tr>
                        `
    easyTBodyEl.innerHTML += text
  }

  if (rankings[2].length > 0) {
    for (let i = 0; i < rankings[2].length; i++) {

      if (i > 10) break

      const createdAt = createDateTimeStrFromRow(rankings[2][i].created_at)

      const text = `
                          <tr>
                            <th>${rankings[2][i].ranking}</th>
                            <td>${rankings[2][i].score}</td>
                            <td>${createdAt}</td>
                           </tr>
                          `
      wachaTBodyEl.innerHTML += text
    }
  } else {
    const text = `
                          <tr>
                            <th>-</th>
                            <td>-</td>
                            <td>-</td>
                           </tr>
                        `
    wachaTBodyEl.innerHTML += text
  }
}

const setAccount = async (res) => {
  resetAuthForm()
  const res_json = await res.json()
  if (res_json && res_json.access_token && res_json.user) {
    const cookieVal = encodeURIComponent(res_json.access_token)
    myAccount.set('token', cookieVal)
    myAccount.set('user', res_json.user)

    document.cookie = `${cookieKey}=${cookieVal}; path=/; max-age=${maxAge}; SameSite=Strict;`
  }
}

// myAccountの値が更新されたとき実行する
const setUser = async () => {
  const user = myAccount.get('user')

  if (user) {
    authBoxEl.classList.remove('_hidden')
    authFreeBoxEl.classList.add('_hidden')
    resultNotAuthEl.classList.add('_hidden')
    resultAuthEl.classList.remove('_hidden')
    resultZeroScoreEl.classList.add('_hidden')
    resultPostErrorEl.classList.add('_hidden')

    for (let i = 0; i < userNameEls.length; i++) {
      const el = userNameEls[i]
      el.innerHTML = user.name + '<span class="_user_at_mark">@</span><span class="_user_token">' + user.token + '</span>'
    }
  } else {
    authBoxEl.classList.add('_hidden')
    authFreeBoxEl.classList.remove('_hidden')
    resultNotAuthEl.classList.remove('_hidden')
    resultAuthEl.classList.add('_hidden')
    resultZeroScoreEl.classList.add('_hidden')
    resultPostErrorEl.classList.add('_hidden')
  }
}

const initUser = async () => {
  Object.entries(convertCookieToObject()).forEach(([key, value]) => {
    if (key === cookieKey) myAccount.set('token', value)
  })
  if (!myAccount.get('token')) {
    console.log('refresh_token')
    await refresh_token()
  } else {
    console.log('get_user')
    await getCurrentUser()
  }
  await setUser()
  await getMyRankings()
  createHistoryDom()
}

await initUser()


// colors
const colors = {
  white: 0xffffff,
  black: 0x000000,
  red: 0xee6666,
  green: 0x00ff00,
  blue: 0xaddbf6,
  yellow: 0xffff00,
  purple: 0x800080,
  orange: 0xffa500,
  lightBlue: 0xddedff,
  carrotOrange: 0xFF8838,
  carrotLightOrange: 0xFF9966,
  flareOrange1: 0xff9900,
  flareOrange2: 0xdd7700,
  flareOrange3: 0xcc6600,
  noelGray1: 0xcccccc,
  noelGray2: 0xaaaaaa,
  noelGray3: 0x999999,
  marineRed1: 0xff3333,
  marineRed2: 0xcc0000,
  marineRed3: 0xbb0000,
}

const buttons = {
  red: false,
  orange: false,
  gray: false
}

const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
  Space: false,
}

await RAPIER.init();

const backgroundImage = '/background.jpg'
const wallPaper1Image = '/wallpaper.jpg'
const wallPaper2Image = '/wallpaper2.jpg'
const arrow1Image = '/arrow1.jpg'
const rabbitImage = '/rabbit.jpg'
const carrotImage = '/carrot.jpg'
const goalArrowImage = '/goal_arrows.png'
const arrow2Image = '/arrow2.jpg'
const smokeImage = '/smokes.png'

const pekomonActionModel1 = 'pekomon1.glb'
const pekomonActionModel2 = 'pekomon2.glb'
const pekomonActionModel3 = 'pekomon3.glb'
const pekomonActionModel4 = 'pekomon4.glb'
const bazookaModel = 'Bazooka.glb'

const gravity = {x: 0.0, y: -9.81 * 4, z: -9.81}
const world = new RAPIER.World(gravity)

// ぺこもんの最大速度と最小速度を定義
const maxSpeed = 200
const minSpeed = 50

// カメラのパンニングを制御する
const minPan = new THREE.Vector3(0, -50, -50);
const maxPan = new THREE.Vector3(0, 50, 50);

// 台全体の傾きの設定
const tiltX = 1 / 2
const currentTiltX = Math.PI * tiltX // 前後の傾き

// フリッパーの設定
const flipperStiffness = 20.0
const flipperDamping = 50.0

let isEasyMode = false // 簡単モードか否か
let isWachaMode = false // わちゃわちゃモードかどうか
let isPlaying = false // ゲームが始まっているかどうか

let isAutoCamera1 = false // オートカメラ1がオンになっているかどうか
let isStartedAutoCamera1 = true // オートカメラ1状態でぺこもん発射状態前かどうか
let isAutoCamera2 = false // オートカメラ2がオンになっているかどうか

let isPreparedPlunger = true // ぺこもん発射状態でない場合に true

let isBazookaAnimating = false // ぺこもん発射後に、バズーカが移動しているなら true

let isAfterLoad = false // true の時 setBall を実行できないようにする

let isReloadableBallWhenWacha = false // わちゃわちゃモードの時に、ぺこもんをリロードできる状態かいなか

let leftFlipperJoint = null
let rightFlipperJoint = null

// ぺこもんのモデルデータを格納する
let characterModel1 = null
let characterModel2 = null
let characterModel3 = null
let characterModel4 = null

let bgmSourceNode = null

let score = 0 // スコア
let life = 0 // 残りのライフ

let ballCount = 1 // ぺこもんの数

let frame = 0 // フレーム

let plungerPullingForceZ = 0 // 下キーを押してどれだけプランジャーにパワーをためたかの数値
let bazookaForce = 0 // ぺこもん発射時の反動でバズーカが移動する距離

let plungerArrowAccel = 0 // 下キーを離した後にバズーカ横の矢印が元の位置に戻る動きの力

let originBazookaPosition = {x: 0, y: 0, z: 0}

let rand = 0 // どのぺこもんを使用するか

// sceneを定義
const scene = new THREE.Scene()

// 背景を設定
const textureLoader = new THREE.TextureLoader()
const bgTexture = textureLoader.load(backgroundImage)
scene.background = bgTexture

const accelerationTexture = await textureLoader.load(arrow2Image)
const smokeSheetTexture= await textureLoader.load(smokeImage)
const goalArrowTexture = await textureLoader.load(goalArrowImage)
const rabbitTexture = await textureLoader.load(rabbitImage)
const markTexture = await textureLoader.load(carrotImage)


// カメラを設定
let camera = new THREE.PerspectiveCamera()

// GLTFLoaderを設定
const gltfLoader = new GLTFLoader()

// タイマーを設定
const timer = new THREE.Timer()
timer.connect(document)

let cameraControls;// カメラ操作

// rendererを設定
const renderer = new THREE.WebGLRenderer()

renderer.shadowMap.enabled = true

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

let physicsObjects = []

const trayParts = []

const eventQueue = new RAPIER.EventQueue(true)

let smokeObjects = []

let goalArrowObjects = []


// Light
const createLights = () => {
  const HemisphereLight = new THREE.HemisphereLight(0xffffff, 0xffffff,0.5)
  HemisphereLight.position.set(0, -50, 0)
  scene.add(HemisphereLight)
}

// Camera
const createCamera = () => {
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )

  camera.position.x = 0
  camera.position.y = 40
  if (window.innerWidth < 400 || (window.innerWidth <= 768 && window.innerHeight >= 900) ) camera.position.z = 240
  else camera.position.z = 200

  cameraControls = new OrbitControls(camera, renderer.domElement);
  cameraControls.enableDamping = true;

  cameraControls.target.set(0, 40, 0)

  cameraControls.minPolarAngle = Math.PI / 4
  cameraControls.maxPolarAngle = Math.PI / 4 * 3
  cameraControls.minAzimuthAngle = -Math.PI / 4
  cameraControls.maxAzimuthAngle = Math.PI / 4
  cameraControls.minDistance = 100
  cameraControls.maxDistance = 500

  cameraControls.enablePan = true
  cameraControls.enableZoom = true
  cameraControls.enableRotate = true
  cameraControls.rotateSpeed = 0.2
  cameraControls.dampingFactor = 0.5
  cameraControls.screenSpacePanning = true

}

const resetAutoCamera = () => {
  resetAutoCamera1()
  resetAutoCamera2()
}

const resetAutoCamera1 = () => {
  isAutoCamera1 = false
  autoCameraButton1.classList.remove('_is_auto_camera')
}

const resetAutoCamera2 = () => {
  isAutoCamera2 = false
  autoCameraButton2.classList.remove('_is_auto_camera')
}

const createGround = (imageFile, friction, restitution) => {

  const w = 180.0
  const h = 1.0
  const d = 160.0
  const wallH = 6.0 // 壁の高さ
  const wallT = 2.0 // 壁の厚み

  createFloor(imageFile, w, h, d, wallH, friction, 0)
  createFloorCylinder(imageFile, w, h, d, friction, 0)
  setGoalFloor(w, h, d)

  const wallParts = [
    //ArcCurve端の丸い部分
    {type: 'wall', pos: [-w / 5 - 3, wallH / 2, -d + 13.1], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true},
    {type: 'wall', pos: [-w / 2.3 + 0.8, wallH / 2, -d / 2], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true},

    //
    {type: 'wall', pos: [-w / 2, wallH / 2, 0], size: [wallT, wallH, d], rotate: 0, rounded: false}, // 左の壁
    {type: 'wall', pos: [-w / 2 + wallT, wallH / 2, -d / 6 + 10], size: [wallT, wallH, d / 4], rotate: 0, rounded: false, strongRestitution: true}, // 左の高反発壁
    {type: 'wall', pos: [-w / 3 + 2, wallH / 2, -d / 3 - 2.3], size: [wallT, wallH, 13.5], rotate: 0, rounded: false, strongRestitution: true}, // 左の高反発壁
    {type: 'wall', pos: [w / 2 - 12 - wallT / 2, wallH / 2, 0], size: [wallT / 2, wallH, d], rotate: 0, rounded: false}, // 右の内側の壁
    {type: 'wall', pos: [w / 2 - 12 - wallT, wallH / 2, -d / 5 + 2], size: [wallT, wallH, d / 3 + 14], rotate: 0, rounded: false, strongRestitution: true}, // 高反発壁

    // 地下の左右の壁
    {type: 'wall', pos: [-w / 2, wallH / 2 - 20, 0], size: [wallT, wallH * 6 - 2, d], rotate: 0, rounded: false}, // 左の壁の地下の部分
    {type: 'wall', pos: [w / 2, wallH / 2 - 20,  -d / 4 + d / 16 + 7], size: [wallT, wallH * 6 - 2, d / 2 + d / 8 + 14], rotate: 0, rounded: false}, // 右の壁の地価の部分
    {type: 'wall', pos: [w / 2 - 11 - wallT / 2, wallH / 2 - 20,  d / 3], size: [wallT / 2, wallH * 6 - 2, d / 3 - 2], rotate: 0, rounded: false}, // 右下の壁の地価の部分
    {type: 'wall', pos: [w / 2 - d / 24 + 1 , wallH / 2 - 20,  d / 5 + 1], size: [d / 12, wallH * 6 - 2, wallT], rotate: 0, rounded: false}, // 右下の壁の地価の部分

    // 左下内側の壁
    {type: 'wall', pos: [-w / 2 + 15, wallH / 2, d / 8], size: [wallT, wallH, d / 5], rotate: 0, rounded: false}, // 左の下の壁1
    {type: 'wall', pos: [-w / 2 + 15, wallH / 2, d / 8 - 16], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, // 左の下の壁1の上のまるみ
    {type: 'wall', pos: [-w / 2 + 15, wallH / 2, d / 8 + 16], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, // 左の下の壁1と2の中間
    {type: 'wall', pos: [-w / 2 + 36, wallH / 2, d / 8 + 23], size: [wallT, wallH, d / 4 + 5], rotate: Math.PI / 2.5, rounded: false}, // 左の下の壁2

    // 右下内側の壁
    {type: 'wall', pos: [w / 2 - 25, wallH / 2, d / 8], size: [wallT, wallH, d / 5], rotate: 0, rounded: false}, // 右の下の壁1
    {type: 'wall', pos: [w / 2 - 25, wallH / 2, d / 8 - 16], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, // 右の下の壁1の上のまるみ
    {type: 'wall', pos: [w / 2 - 25, wallH / 2, d / 8 + 16], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, // 右の下の壁1と2の中間
    {type: 'wall', pos: [w / 2 - 46, wallH / 2, d / 8 + 23], size: [wallT, wallH, d / 4 + 5], rotate: Math.PI - Math.PI / 2.5, rounded: false}, // 右の下の壁2

    //下部の台形の長方形部分
    {type: 'wall', pos: [-w / 4 - 10, wallH / 2, d / 2 - 5], size: [w / 2 - 22, wallH, 10], rotate: 0, rounded: false},
    {type: 'wall', pos: [w / 4 - 2, wallH / 2, d / 2 - 5], size: [w / 2 - 22, wallH, 10], rotate: 0, rounded: false},

    // 下部の地下部分
    {type: 'wall', pos: [-w / 4 - 10 - wallT / 2, wallH / 2, d / 2], size: [w / 2 - 22 + wallT, wallH, wallT], rotate: 0, rounded: false},
    {type: 'wall', pos: [w / 4 - 2 + wallT / 8 * 3, wallH / 2, d / 2], size: [w / 2 - 22 + wallT / 4 * 3, wallH, wallT], rotate: 0, rounded: false},
    {type: 'wall', pos: [-6.25, wallH / 2 - 20, d / 2], size: [w - 10.5, wallH * 6 - 2, wallT], rotate: 0, rounded: false},

    // 真ん中のやつ
    {type: 'wall', pos: [-4.9, wallH + 1.5, -d / 8], size: [28.6, 1, 24], rotate: 0, rounded: false, texture: arrow1Image}, //上の部分
    {type: 'wall', pos: [-w / 11, wallH / 2, -d / 8], size: [wallT, wallH + 2, 24], rotate: 0, rounded: false}, //
    {type: 'wall', pos: [w / 11 - 10, wallH / 2, -d / 8], size: [wallT, wallH + 2, 24], rotate: 0, rounded: false}, //
    {type: 'wall', pos: [-w / 11 - wallT, wallH / 2, -d / 8], size: [wallT, wallH + 2, 24], rotate: 0, rounded: false, strongRestitution: true}, //
    {type: 'wall', pos: [w / 11 - 10 + wallT, wallH / 2, -d / 8], size: [wallT, wallH + 2, 24], rotate: 0, rounded: false, strongRestitution: true}, //

    //
    {type: 'wall', pos: [w / 2 - 18, wallH / 2, -d / 2 - 1], size: [12, wallH, wallT / 2], rotate: 0, rounded: false, isScore: true}, //

    // 地下の壁
    {type: 'wall', pos: [w / 2 - 5, -11, -d / 2 + 35], size: [wallT, 20, 100], rotate: 0, rounded: false}, //
    {type: 'wall', pos: [w / 2 - 30, -11, -d / 2 + 35], size: [wallT, 20, 100], rotate: 0, rounded: false}, //
    {type: 'wall', pos: [w / 2 - 18, -11, -d / 2 - 15], size: [24, 20, wallT], rotate: 0, rounded: false}, //
    {type: 'wall', pos: [w / 2 - 18, -11, -60], size: [24, 20, wallT], rotate: 0, rounded: false, isWarp: true}, //
  ]
  createWall(w, h, d, wallH, wallT, friction, restitution, wallParts)

  const noRestitutionWallParts = [
    {type: 'wall', pos: [w / 2, wallH / 2,  -d / 4 + d / 16 + 7], size: [wallT, wallH, d / 2 + d / 8 + 14], rotate: 0, rounded: false}, // 右の壁
    {type: 'wall', pos: [w / 2 - 12, wallH / 2, 0], size: [wallT / 2, wallH, d], rotate: 0, rounded: false}, // 右の内側の壁
  ]
  createWall(w, h, d, wallH, wallT, friction, 0, noRestitutionWallParts)

  const triangleParts = [
    {type: 'triangle', pos: [-w / 2, wallH, d / 2 - 10], size:[w / 2 - 25, d / 8, wallH], rotate: Math.PI / 2, rounded: false},
    {type: 'triangle', pos: [w / 2 - 12, wallH, d / 2 - 10], size:[-w / 2 + 25, d / 8, wallH], rotate: Math.PI / 2, rounded: false}
  ]
  createTriangle(w, h, d, wallH, wallT, friction, restitution, triangleParts)

  // 上部の曲線壁
  createWallArcCurve(w, h, d, wallH, wallT, 0, 0.2, 0, Math.PI / 3)
  createWallArcCurve(w, h, d, wallH, wallT, friction, restitution, Math.PI / 3, Math.PI / 3 * 2)
  createWallArcCurve(w, h, d, wallH, wallT, 0, 0.2, Math.PI / 3 * 2, Math.PI)

  // 上部の曲線壁の地価の部分
  createWallArcCurve(w, h, d, wallH - 40, wallT, 0, 0.2, 0, Math.PI / 3)
  createWallArcCurve(w, h, d, wallH - 40, wallT, friction, restitution, Math.PI / 3, Math.PI / 3 * 2)
  createWallArcCurve(w, h, d, wallH - 40, wallT, 0, 0.2, Math.PI / 3 * 2, Math.PI)

  createWallArcCurve(w - 24, h, d, wallH, wallT / 2, 0, 0, 0, Math.PI / 3)
  createWallArcCurve(w - 24 - wallT, h, d, wallH, wallT / 2, friction, restitution, 0, Math.PI / 3)

  createWallArcCurve(w - 48, h, d, wallH, wallT, friction, restitution, 0, Math.PI / 4.5)
  createWallArcCurve(w - 48 - wallT, h, d, wallH, wallT / 2, friction, restitution, 0, Math.PI / 4.5, 0, 0, true)

  // ゴールをふさぐ壁
  createWallArcCurve(w - 48, h, d, wallH, wallT, friction, restitution, Math.PI / 4.5, Math.PI / 3.25, 0, 0, false, [0, wallH / 2, -d / 2], true)
  createWallArcCurve(w - 48 - wallT, h, d, wallH, wallT / 2, friction, restitution,  Math.PI / 4.5, Math.PI / 3.3, 0, 0, true, [0, wallH / 2, -d / 2],true)
  createWallArcCurve(w - 36, h, d, wallH, wallT * 5, friction, restitution, 0, Math.PI / 3.3, 0, 0, false, [0, wallH / 2, -d / 2], true)
  createWallArcCurve(w - 36, h, d, wallH, wallT * 6, friction, restitution, Math.PI / 2.07, Math.PI / 2, 0, 0, false, [38, wallH / 2, -d / 2 + 12.5], true)
  createWallArcCurve(w - 30, h, d, wallH, wallT * 2.5, friction, restitution, 0, Math.PI / 3.1, 0, 0, false, [0, wallH / 2, -d / 2], true)

  createWallArcCurve(w - 24, h, d, wallH, wallT / 2, 0, 0, Math.PI / 3 * 2, Math.PI)
  createWallArcCurve(w - 24 - wallT, h, d, wallH, wallT / 2, friction, restitution, Math.PI / 3 * 2, Math.PI)
  createWallArcCurve(w - 24 - wallT * 2, h, d, wallH, wallT / 2, friction, restitution, Math.PI / 3 * 2, Math.PI, 0, 0, true)

  createWallArcCurveBoolean(
    w - 140 + wallT * 3, h + 1, d, wallH, wallT, friction, restitution, Math.PI * 1.12, Math.PI / 6 * 9.7,
    -70, 0, false,
    [30, wallH, 30], [0, 0, 0], [23, 23, wallH * 2, 32], [7, 0, -20],
    {type: 'wallArcCurve', pos: [-74, wallH / 2, -d / 2.5], size: [h, w / 2]}
  )

  createFlipper(w, h, d, wallH, wallT, 0, 0)
  createPlunger(w, h, d, wallT, wallH)
  createPlungerArrow(w, h, d)

  const slingShotParts = [
    {
      type: 'slingShotNoActive',
      pos: [w / 4 - 4, wallH, d / 6],
      size: [[0, -5], [0, -40], [-20, 0], wallH],
      rotate: Math.PI / 2
    },
    {
      type: 'slingShotActive',
      pos: [w / 4 - 4, wallH, d / 6],
      size: [[0, -40], [-20, 0], [-22, -1], [-2, -41], wallH],
      rotate: Math.PI / 2
    },
    {
      type: 'slingShotNoActive',
      pos: [-w / 4 - 6, wallH, d / 6],
      size: [[0, -5], [0, -40], [20, 0], wallH],
      rotate: Math.PI / 2
    },
    {
      type: 'slingShotActive',
      pos: [-w / 4 - 6, wallH, d / 6],
      size: [[0, -40], [20, 0], [22, -1], [2, -41], wallH],
      rotate: Math.PI / 2
    },
  ]

  createSlingShot(w, h, d, wallH, wallT, 1, 1, slingShotParts)

  const accelerationParts = [
    {type: 'acceleration', pos: [w / 4 - 4, wallH / 2, -d + 10], size: [4, 0.1, wallH], rotate: Math.PI * 5 / 6, impulse: [-300000, 200000 / Math.sqrt(3), 0]},

    {type: 'acceleration', pos: [-w / 2.5, wallH / 2, -d / 2.3], size: [7, 0.1, wallH], rotate: Math.PI / 6, impulse: [1000000, 1000000 / Math.sqrt(3), 0]},
    {type: 'acceleration', pos: [-5, wallH / 2, -d / 8], size: [10, 0.1, wallH], rotate: Math.PI / 2, impulse: [0, 1800000, 0]},

    {type: 'setVelocity', pos: [-w / 2.9, wallH / 2, -d / 20], size: [7, 0.1, wallH], rotate: -Math.PI / 2, impulse: [0, -30, 0]},
    {type: 'setVelocity', pos: [w / 3.4, wallH / 2, -d / 20], size: [7, 0.1, wallH], rotate: -Math.PI / 2, impulse: [0, -30, 0]},

    {type: 'setVelocity', pos: [-w / 2.9, wallH / 2,  d / 6], size: [7, 0.1, wallH], rotate: -Math.PI / 7, impulse: [5, -4, 0]},
    {type: 'setVelocity', pos: [w / 3.4, wallH / 2, d / 6], size: [7, 0.1, wallH], rotate: -Math.PI + Math.PI / 7, impulse: [-5, -4, 0]},

    {type: 'setVelocity', pos: [-w / 2.2, 0.1, d / 3.5], size: [6, 0.1, wallH], rotate: Math.PI / 4, impulse: [30, -30, 0], transparent: true},
    {type: 'setVelocity', pos: [w / 2.2 - 13, 0.1, d / 3.5], size: [6, 0.1, wallH], rotate: Math.PI / 4, impulse: [-30, -30, 0], transparent: true},
    {type: 'setAngle', pos: [-w / 14, 0.1, d / 2.2], size: [6, 0.1, wallH], rotate: Math.PI / 4, impulse: [0, -50, 0], transparent: true},
    {type: 'setAngle', pos: [w / 14 - 12, 0.1, d / 2.2], size: [6, 0.1, wallH], rotate: Math.PI / 4, impulse: [-0, -50, 0], transparent: true},

    {type: 'setVelocity', pos: [w / 2.2 - 36, 0.1, -d / 1.2], size: [4, 0.1, wallH], rotate: Math.PI / 4, impulse: [30, 0, 0], transparent: true},

    // 3色スイッチと一緒に配置する
    {type: 'setVelocity', pos: [-w / 3 - 18, wallH / 2, -d / 4 - 3], size: [2, 0.1, wallH], rotate: Math.PI / 4, impulse: [180, 0, 0], transparent: true},
    {type: 'setVelocity', pos: [w / 3 + 10, wallH / 2, -d / 2 + 8], size: [2, 0.1, wallH], rotate: Math.PI / 4, impulse: [-180, 0, 0], transparent: true},
    {type: 'setVelocity', pos: [w / 6, wallH / 2, -d + 25], size: [2, 0.1, wallH], rotate: Math.PI / 4, impulse: [-60, 120, 0], transparent: true},
  ]

  setAccelerationFloor(w, h, d, accelerationParts)

  const popBumperParts = [
    {type: 'popBumper', pos: [-8, wallH / 2, -d / 1.3], size: [8, wallH, 12], rotate: 0, texture: 'rabbit'},
    {type: 'popBumper', pos: [-w / 4, wallH / 2, -d / 1.6], size: [6, wallH, 8], rotate: 0, texture: 'rabbit'},
    {type: 'popBumper', pos: [w / 5, wallH / 2, -d / 1.7], size: [6, wallH, 6], rotate: 0, texture: 'rabbit'},
    {type: 'popBumper', pos: [w / 4.8, wallH / 2, -d / 3.5], size: [8, wallH, 8], rotate: 0, texture: 'rabbit'},
    {type: 'popBumper', pos: [-4, wallH / 2, -d / 2], size: [12, wallH, 12], rotate: 0, texture: 'carrot'},
  ]
  createPopBumper(w, h, d, wallH, wallT, friction, restitution, popBumperParts)

  // Uホール1
  createUHall(w, h, d, wallH, wallT, friction, restitution, [ w / 7 + 4, wallH / 2, -d + 21], 0)

  // Uホール2
  createUHall(w, h, d, wallH, wallT, friction, restitution, [w / 4 + 27, wallH / 2, -d / 3 - 18], 1)

  // Uホール3
  createUHall(w, h, d, wallH, wallT, friction, restitution, [-w / 2.4, wallH / 2, -d / 4 - 3.5], 2)

  const switchParts = [
    {type: 'switch', pos: [w / 6, wallH / 2, -d + 22], size: [5, 2, wallH], rotate: 0, color: 'red'},
    {type: 'switch', pos: [w / 3 + 7, wallH / 2, -d / 2 + 8], size: [5, 2, wallH], rotate: 0, color: 'orange'},
    {type: 'switch', pos: [-w / 3 - 15, wallH / 2, -d / 4 - 3], size: [5, 2, wallH], rotate: 0, color: 'gray'},
  ]

  createFloorSwitch(w, h, d, switchParts)
  createEars(w, h, d, 1)
}

const setGoalFloor = (w, h, d) => {
  const parts = [
    {type: 'goalArrow', pos: [w / 2.68, 105, 1], size: [5, 1, 5], rotate: Math.PI / 2, frame: 30},
    {type: 'goalArrow', pos: [w / 2.6, 100, 1], size: [5, 1, 5], rotate: Math.PI / 2, frame: 15},
    {type: 'goalArrow', pos: [w / 2.55, 95, 1], size: [5, 1, 5], rotate: Math.PI / 2, frame: 0},
  ]
  parts.forEach(part => {
    const cols = 2
    const rows = 1

    const texture = goalArrowTexture.clone()

    texture.rotate = part.rotate
    texture.needsUpdate = true;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.repeat.set(1 / cols, 1 / rows);

    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      opacity: 1,
    })

    const mesh = new THREE.Sprite(mat)
    mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
    mesh.scale.set(6, 6, 6)
    mesh.userData = {type: 'goalArrow',  cols: 2, rows: 1, frame: part.frame}

    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])

    const body = world.createRigidBody(bodyDesc);

    goalArrowObjects.push({
      mesh: mesh,
      body: body,
      localPos: new THREE.Vector3().fromArray(mesh.position.toArray()),
    })
  })
}

const createEars = (w, h, d, wallH) => {
  const parts = [
    {type: 'ear', pos: [w / 3, h - 2, -d - 20], size: [20, h, h], rotate: Math.PI / 3},
    {type: 'ear', pos: [-w / 3, h - 2, -d - 20], size: [20, h, h], rotate: -Math.PI / 3},
  ]

  parts.forEach(part => {
    const quaternion = new THREE.Quaternion()
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

    const geom = new THREE.CylinderGeometry(part.size[0], part.size[0], wallH, 32)
    geom.scale(2,1, 1)
    geom.rotateY(part.rotate)

    const mat = new THREE.MeshStandardMaterial({
      color: colors.white,
      roughness: 0.4
    })

    const mesh = new THREE.Mesh(geom, mat)

    mesh.position.applyQuaternion(quaternion)
    mesh.quaternion.copy(quaternion)
    mesh.receiveShadow = true

    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      })


    const body = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(
      part.size[0] / 2.0,
      part.size[1] / 2.0,
      part.size[2] / 2.0
    )
      .setRotation(quaternion)

    const collider = world.createCollider(colliderDesc, body)

    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})

  })

}

const createUHall = (w, h, d, wallH, wallT, friction, restitution, pos, number) => {

  if (number === 0) {
    const parts = [
      {type: 'wall', pos: [pos[0] + 9, pos[1], pos[2] - 3], size: [wallT, wallH, 10], rotate: 0, rounded: false},
      {type: 'wall', pos: [pos[0] + 9, pos[1], pos[2] - 8.1], size: [wallT / 2, wallH, wallH], rotate: 0, rounded: true},
      {type: 'wall', pos: [pos[0] - 9, pos[1], pos[2]], size: [wallT / 2, wallH, wallH], rotate: 0, rounded: true},
    ]
    createWall(w, h, d, wallH, wallT, friction, restitution, parts)
    createWallArcCurve(w / 10, h, d * 2 - 25, wallH, wallT, friction, restitution, Math.PI, Math.PI * 2,
      0, 0, false, pos)

  } else if (number === 1) {

    const parts = [
      {type: 'wall', pos: [pos[0] - 5, pos[1], pos[2] - 8], size: [4, wallH, wallT], rotate: 0, rounded: false},
      {type: 'wall', pos: [pos[0] - 9, pos[1], pos[2] + 6], size: [12, wallH, wallT], rotate: 0, rounded: false},
      {type: 'wall', pos: [pos[0] - 15, pos[1], pos[2] + 6], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, //
      {type: 'wall', pos: [pos[0] - 7, pos[1], pos[2] - 8], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true}, //
    ]
    createWall(w, h, d, wallH, wallT, friction, restitution, parts)
    createWallArcCurveBoolean(
      w - 140 + wallT * 3, h + 1, d, wallH, wallT, friction, restitution, Math.PI * 1.12, Math.PI / 6 * 9.7,
      -70, 0, false,
      [10, wallH, 16], [0, 0, 0], [5.9, 5.9, wallH * 2, 32], [-5, 0, 0],
      {type: 'wallArcCurve', pos: [pos[0] + 1, pos[1], pos[2] - 1], size: [h, w / 2]}
    )

  } else if (number === 2) {

    const parts = [
      {type: 'wall', pos: [pos[0] + 4, pos[1], pos[2] + 6.75], size: [8, wallH, wallT], rotate: 0, rounded: false},
      {type: 'wall', pos: [pos[0] + 8, pos[1], pos[2] + 6.75], size: [wallT / 2, wallH, wallT], rotate: 0, rounded: true},
    ]
    createWall(w, h, d, wallH, wallT, friction, restitution, parts)
    createWallArcCurveBoolean(
      w - 140 + wallT * 3, h + 1, d, wallH, wallT, friction, restitution, Math.PI * 1.12, Math.PI / 6 * 9.7,
      -70, 0, false,
      [15.5, wallH, 15.5], [0, 0, 0], [5.9, 5.9, wallH * 2, 32], [7, 0, 0],
      {type: 'wallArcCurve', pos: [pos[0] - 7, pos[1], pos[2]], size: [h, w / 2]}
    )

  }
}

const createFloor = (imageFile, w, h, d, wallH, friction, restitution) => {
  textureLoader.load(
    wallPaper1Image,
    function(texture) {
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(2, 2)

      const partsFloor = [
        {type: 'floor', pos: [0, -h / 2, 0], size: [w, h, d]}, // 床
        {type: 'ceil', pos: [0, -h / 2 + wallH + 2, -d / 2], size: [w, h, d * 2]} // 天井
      ]

      const floorMat = new THREE.MeshPhongMaterial({
        map: texture,
      })

      const evaluator = new Evaluator()
      const cubeBrush = new Brush(
        new THREE.BoxGeometry(partsFloor[0].size[0], partsFloor[0].size[1], partsFloor[0].size[2]),
        floorMat
      )
      cubeBrush.position.set(0, 0, 0)

      const targetBrush = new Brush(
        new THREE.BoxGeometry(14, h, 50),
        floorMat
      )
      targetBrush.position.set(w / 2 - 6, 0, d / 3 + 5)
      cubeBrush.updateMatrixWorld()
      targetBrush.updateMatrixWorld()

      const floorMesh = evaluator.evaluate(cubeBrush, targetBrush, SUBTRACTION)

      floorMesh.position.set(partsFloor[0].pos[0], partsFloor[0].pos[1], partsFloor[0].pos[2])
      floorMesh.receiveShadow = true
      scene.add(floorMesh)


      const floorBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(partsFloor[0].pos[0], partsFloor[0].pos[1], partsFloor[0].pos[2])

      const floorBody = world.createRigidBody(floorBodyDesc);

      const vertices = floorMesh.geometry.attributes.position.array

      const u32Indices = new Uint32Array(floorMesh.geometry.index.array)

      const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
        .setFriction(friction)
        .setRestitution(restitution)

      world.createCollider(colliderDesc, floorBody)

      trayParts.push({mesh: floorMesh, body: floorBody, localPos: new THREE.Vector3().fromArray(partsFloor[0].pos)})

      const ceilMat = new THREE.MeshPhongMaterial({
        transparent: true,
        opacity: 0.0,
      })

      const ceilGeom = new THREE.BoxGeometry(
        partsFloor[1].size[0],
        partsFloor[1].size[1],
        partsFloor[1].size[2]
      )
      const ceilMesh = new THREE.Mesh(ceilGeom, ceilMat)
      ceilMesh.position.set(partsFloor[1].pos[0], partsFloor[1].pos[1], partsFloor[1].pos[2])
      ceilMesh.receiveShadow = true
      scene.add(ceilMesh)

      const ceilBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(partsFloor[1].pos[0], partsFloor[1].pos[1], partsFloor[1].pos[2])

      const ceilBody = world.createRigidBody(ceilBodyDesc);

      const ceilColliderDesc = RAPIER.ColliderDesc.cuboid(
        partsFloor[1].size[0] / 2.0,
        partsFloor[1].size[1] / 2.0,
        partsFloor[1].size[2] / 2.0
      )
        .setFriction(0)
        .setRestitution(0)
      world.createCollider(ceilColliderDesc, ceilBody)

      trayParts.push({mesh: ceilMesh, body: ceilBody, localPos: new THREE.Vector3().fromArray(partsFloor[1].pos)})


      const underFloorSize1 = [24, h, 100]

      const underFloorMat = new THREE.MeshPhongMaterial({
        color: colors.black,
      })

      const underFloorGeom = new THREE.BoxGeometry(underFloorSize1[0], underFloorSize1[1], underFloorSize1[2])

      const underFloorMesh = new THREE.Mesh(underFloorGeom, underFloorMat)
      underFloorMesh.position.set(w / 2 - 18, -21, -d / 2 + underFloorSize1[2] / 2 - 15)
      underFloorMesh.receiveShadow = true
      scene.add(underFloorMesh)

      const underFloorBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(underFloorMesh.position.x, underFloorMesh.position.y, underFloorMesh.position.z)

      const underFloorBody = world.createRigidBody(underFloorBodyDesc);
      const underFloorColliderDesc = RAPIER.ColliderDesc.cuboid(
        8,
        h / 2,
        50
      )
        .setFriction(0)
        .setRestitution(0)

      world.createCollider(underFloorColliderDesc, underFloorBody)

      trayParts.push({mesh: underFloorMesh, body: underFloorBody, localPos: new THREE.Vector3().fromArray(underFloorMesh.position.toArray())})
    },
    function(xhr) {
      console.log((xhr.loaded / xhr.total) * 100 + '% loaded')
    },
    function(error) {
      console.error(error)
    }
  )
}

const createWall = (w, h, d, wallH, wallT, friction, restitution, parts) => {

  parts.forEach(part => {

    if (part.texture) {
      textureLoader.load(
        part.texture,
        function(texture) {
          const quaternion = new THREE.Quaternion()
          quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

          const mat = [
            new THREE.MeshBasicMaterial({color: colors.red}),
            new THREE.MeshBasicMaterial({color: colors.red}),
            new THREE.MeshBasicMaterial({map: texture}),
            new THREE.MeshBasicMaterial({color: colors.red}),
            new THREE.MeshBasicMaterial({color: colors.red}),
            new THREE.MeshBasicMaterial({color: colors.red}),
          ]

          const geom = new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2])

          geom.rotateY(part.rotate)

          const mesh = new THREE.Mesh(geom, mat)
          mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
          mesh.rotation.set(0, part.rotate, 0)
          mesh.position.applyQuaternion(quaternion)
          mesh.quaternion.copy(quaternion)
          mesh.receiveShadow = true

          scene.add(mesh)

          const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
            .setTranslation(part.pos[0], part.pos[1], part.pos[2])
            .setRotation({
              x: quaternion.x,
              y: quaternion.y,
              z: quaternion.z,
              w: quaternion.w,
            })


          const body = world.createRigidBody(bodyDesc);

          const colliderDesc = RAPIER.ColliderDesc.cuboid(
            part.size[0] / 2.0,
            part.size[1] / 2.0,
            part.size[2] / 2.0
          )
            .setFriction(friction)
            .setRestitution(restitution)
            .setRotation(quaternion)

          const collider = world.createCollider(colliderDesc, body)

          trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
        })

    } else {
      const quaternion = new THREE.Quaternion()
      quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

      let mat;
      if (part.strongRestitution) {
        mat = new THREE.MeshPhongMaterial({
          color: colors.red,
        })
      } else {
        if (part.isWarp || part.isScore) {
          mat = new THREE.MeshPhongMaterial({
            color: colors.lightBlue,

          })
        } else {
          mat = new THREE.MeshPhongMaterial({
            color: colors.lightBlue,
          })
        }
      }

      let geom;
      if (part.rounded) {
        geom = new THREE.CylinderGeometry(part.size[0], part.size[0], part.size[1], 32, 10)
      } else {
        geom = new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2])
      }

      geom.rotateY(part.rotate)

      const mesh = new THREE.Mesh(geom, mat)
      mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
      mesh.rotation.set(0, part.rotate, 0)
      mesh.position.applyQuaternion(quaternion)
      mesh.quaternion.copy(quaternion)
      mesh.receiveShadow = true
      if (part.strongRestitution) mesh.userData = {type: 'wallStrongRestitution'}
      if (part.isScore) mesh.userData = {type: 'wallScore'}
      if (part.isWarp) mesh.userData = {type: 'wallWarp'}

      scene.add(mesh)

      const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(part.pos[0], part.pos[1], part.pos[2])
        .setRotation({
          x: quaternion.x,
          y: quaternion.y,
          z: quaternion.z,
          w: quaternion.w,
        })


      const body = world.createRigidBody(bodyDesc);

      const colliderDesc = RAPIER.ColliderDesc.cuboid(
        part.size[0] / 2.0,
        part.size[1] / 2.0,
        part.size[2] / 2.0
      )
        .setFriction(friction)
        .setRestitution(restitution)
        .setRotation(quaternion)

      const collider = world.createCollider(colliderDesc, body)

      trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
    }

  })
}

const createFloorCylinder = (imageFile, w, h, d, friction, restitution) => {

  const part = {type: 'floorCylinder', pos: [0, -h / 2, -d / 2], size: [h, w / 2]}

  textureLoader.load(
    wallPaper2Image,
    function(texture) {
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(2, 2)
      texture.center.set(0.5, 0.5)
      texture.rotation = Math.PI / 2

      const mat = new THREE.MeshPhongMaterial({
        map: texture,
        //transparent: true,
        //opacity: 0.1,
      })

      const evaluator = new Evaluator()
      const cylinderBrush1 = new Brush(
        new THREE.CylinderGeometry(
          w / 2, w / 2, h, 32, 1, false,
          0.5 * Math.PI, Math.PI),
        mat
      )
      cylinderBrush1.position.set(0, 0, 0)

      const cylinderBrush2 = new Brush(
        new THREE.CylinderGeometry(5, 5, h, 32),
        mat
      )
      cylinderBrush2.position.set(w / 3 + 12, 0, -5)
      cylinderBrush1.updateMatrixWorld()
      cylinderBrush2.updateMatrixWorld()

      const mesh = evaluator.evaluate(cylinderBrush1, cylinderBrush2, SUBTRACTION)
      mesh.receiveShadow = true
      scene.add(mesh)

      mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
      mesh.receiveShadow = true
      scene.add(mesh)


      const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
        .setTranslation(part.pos[0], part.pos[1], part.pos[2])

      const body = world.createRigidBody(bodyDesc);

      const vertices = mesh.geometry.attributes.position.array

      const u32Indices = new Uint32Array(mesh.geometry.index.array)

      const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
        .setFriction(friction)
        .setRestitution(restitution)

      world.createCollider(colliderDesc, body)


      trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos)})
    },
    function(xhr) {
      console.log((xhr.loaded / xhr.total) * 100 + '% loaded')
    },
    function(error) {
      console.error(error)
    }
  )
}

const createWallArcCurve = (
  w, h, d, wallH, wallT, friction = 0.2, restitution = 0.3,
  startAngle = 0, endAngle = Math.PI, centerX = 0, centerY = 0,
  strongRestitution = false, pos = [0, wallH / 2, -d / 2], isGoalWall = false
) => {

  const arcQuaternion = new THREE.Quaternion()
  arcQuaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)

  const part = {type: 'wallArcCurve', pos: pos, size: [h, w / 2]}

  const width = wallH
  const height = wallT

  const profileShape = new THREE.Shape()
  profileShape.moveTo(-width / 2, -height / 2)
  profileShape.lineTo(width / 2, -height / 2)
  profileShape.lineTo(width / 2, height / 2)
  profileShape.lineTo(-width / 2, height / 2)
  profileShape.lineTo(-width / 2, -height / 2)

  const arcCurve2D = new THREE.ArcCurve(
    centerX, centerY, w / 2, startAngle, endAngle, false)
  const points2D = arcCurve2D.getPoints(64)
  const points3D = points2D.map(p => new THREE.Vector3(p.x, p.y, 0))

  const extrudePath = new THREE.CatmullRomCurve3(points3D)

  const extrudeSettings = {
    steps: 8,
    extrudePath: extrudePath,
    bevelEnabled: false,
  }

  let mat;
  if (strongRestitution) {
    mat = new THREE.MeshPhongMaterial({
      color: colors.red,
    })
  } else {
    mat = new THREE.MeshPhongMaterial({
      color: colors.lightBlue,
    })
  }

  const geometry = new THREE.ExtrudeGeometry(profileShape, extrudeSettings)
  geometry.rotateX(-Math.PI / 2)

  const mesh = new THREE.Mesh(geometry, mat)

  mesh.receiveShadow = true
  mesh.rotation.x = -Math.PI / 2
  mesh.position.applyQuaternion(arcQuaternion)
  mesh.quaternion.copy(arcQuaternion)
  if (isGoalWall && strongRestitution) mesh.userData = {type: 'goalWallAndArcCurveStrongRestitution'}
  else if (isGoalWall) mesh.userData = {type: 'goalWallAndArcCurve'}
  else if (strongRestitution) mesh.userData = {type: 'wallArcCurveStrongRestitution'}

  scene.add(mesh)

  const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(part.pos[0], part.pos[1], part.pos[2])
    .setRotation({
      x: arcQuaternion.x,
      y: arcQuaternion.y,
      z: arcQuaternion.z,
      w: arcQuaternion.w,
    })


  const body = world.createRigidBody(bodyDesc);

  const vertices = geometry.attributes.position.array

  const vertexCount = vertices.length / 3

  const u32Indices = new Uint32Array(vertexCount)
  for (let i = 0; i < vertexCount; i++) u32Indices[i] = i

  const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
    .setFriction(friction)
    .setRestitution(restitution)

  const collider = world.createCollider(colliderDesc, body)

  if (strongRestitution) {
    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
  } else {
    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
  }
}

const createWallArcCurveBoolean = (
  w, h, d, wallH, wallT, friction = 0.2, restitution = 0.3,
  startAngle = 0, endAngle = Math.PI, centerX = 0, centerY = 0,
  strongRestitution = false, boxSize, boxPos, cylinderSize, cylinderPos, part
) => {

  const arcQuaternion = new THREE.Quaternion()
  arcQuaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)

  let mat;
  if (strongRestitution) {
    mat = new THREE.MeshPhongMaterial({
      color: colors.red,
    })
  } else {
    mat = new THREE.MeshPhongMaterial({
      color: colors.lightBlue,
    })
  }

  const evaluator = new Evaluator()
  const cubeBrush = new Brush(
    new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]),
    mat
  )
  cubeBrush.position.set(boxPos[0], boxPos[1], boxPos[2])
  const cylinderBrush = new Brush(
    new THREE.CylinderGeometry(cylinderSize[0], cylinderSize[1], cylinderSize[2], cylinderSize[3]),
    mat
  )
  cylinderBrush.position.set(cylinderPos[0], cylinderPos[1], cylinderPos[2])
  cubeBrush.updateMatrixWorld()
  cylinderBrush.updateMatrixWorld()

  const mesh = evaluator.evaluate(cubeBrush, cylinderBrush, SUBTRACTION)

  mesh.receiveShadow = true
  mesh.rotation.x = -Math.PI / 2
  mesh.position.applyQuaternion(arcQuaternion)
  mesh.quaternion.copy(arcQuaternion)
  if (strongRestitution) mesh.userData = {type: 'wallArcCurveStrongRestitution'}

  scene.add(mesh)

  const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setRotation({
      x: arcQuaternion.x,
      y: arcQuaternion.y,
      z: arcQuaternion.z,
      w: arcQuaternion.w,
    })


  const body = world.createRigidBody(bodyDesc);

  const vertices = mesh.geometry.attributes.position.array

  const u32Indices = new Uint32Array(mesh.geometry.index.array)

  const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
    .setFriction(friction)
    .setRestitution(restitution)

  const collider = world.createCollider(colliderDesc, body)

  if (strongRestitution) {
    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
  } else {
    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos)})
  }
}

const createPopBumper = (w, h, d, wallH, wallT, friction, restitution, parts) => {

  let num = 0
  parts.forEach(part => {

    const quaternion = new THREE.Quaternion()
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

    const partPos1 = [part.pos[0], part.pos[1] + part.size[1] - 3, part.pos[2]]

    let texture;
    if (part.texture === 'rabbit') texture = rabbitTexture.clone()
    else if (part.texture === 'carrot') texture = markTexture.clone()

    const mat1 = new THREE.MeshPhongMaterial({
      map: texture,
    })

    const geom1 = new THREE.CylinderGeometry(part.size[0] + 2, part.size[0] + 2, 1, 32, 10)

    geom1.rotateY(part.rotate)

    const mesh1 = new THREE.Mesh(geom1, mat1)
    mesh1.rotation.set(0, part.rotate, 0)
    mesh1.position.applyQuaternion(quaternion)
    mesh1.quaternion.copy(quaternion)
    mesh1.receiveShadow = true
    mesh1.userData = {type: 'wallNoRestitution'}
    scene.add(mesh1)

    const bodyDesc1 = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      })


    const body1 = world.createRigidBody(bodyDesc1);

    const colliderDesc1 = RAPIER.ColliderDesc.cylinder(
      part.size[1] / 2,
      part.size[0]
    )
      .setFriction(friction)
      .setRestitution(restitution)
      .setRotation(quaternion)

    world.createCollider(colliderDesc1, body1)

    trayParts.push({
      mesh: mesh1,
      body: body1,
      localPos: new THREE.Vector3().fromArray(partPos1),
      shakeTime: 0,
      shakeDuration: 0.4,
      name: 'popBumper' + num,
    })


    const part2 = [part.pos[0], part.pos[1], part.pos[2]]

    const mat = new THREE.MeshPhongMaterial({
      color: colors.carrotOrange,
    })

    const geom = new THREE.CylinderGeometry(part.size[0], part.size[0], part.size[1] - 1, 32, 10)

    geom.rotateY(part.rotate)

    const mesh = new THREE.Mesh(geom, mat)
    mesh.rotation.set(0, part.rotate, 0)
    mesh.position.applyQuaternion(quaternion)
    mesh.quaternion.copy(quaternion)
    mesh.receiveShadow = true
    mesh.userData = {type: 'popBumper'}
    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      })

    const body = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cylinder(
      part.size[1] / 2.0,
      part.size[0]
    )
      .setFriction(friction)
      .setRestitution(restitution)
      .setRotation(quaternion)

    const collider = world.createCollider(colliderDesc, body)

    trayParts.push({
      mesh: mesh,
      body: body,
      localPos: new THREE.Vector3().fromArray(part2),
      collider: collider,
      shakeTime: 0,
      shakeDuration: 0.4,
      name: 'popBumper' + num,
    })

    num++

  })
}

const createTriangle = (w, h, d, wallH, wallT, friction, restitution, parts) => {

  const mat = new THREE.MeshPhongMaterial({
    color: colors.lightBlue,
    side: THREE.DoubleSide,
  })

  parts.forEach(part => {

    const quaternion = new THREE.Quaternion()
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

    const width = part.size[0]
    const height = part.size[1]
    const depth = part.size[2]

    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(width, 0)
    shape.lineTo(0, -height)
    shape.closePath()

    const extrudeSettings = {
      depth: depth,
      bevelEnabled: false,
    }

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings)
    geom.rotateX(part.rotate)

    const mesh = new THREE.Mesh(geom, mat)
    mesh.rotation.set(0, part.rotate, 0)
    mesh.position.applyQuaternion(quaternion)
    mesh.quaternion.copy(quaternion)
    mesh.receiveShadow = true
    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])
      .setRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      })


    const body = world.createRigidBody(bodyDesc);

    const vertices = geom.attributes.position.array

    const vertexCount = vertices.length / 3

    const u32Indices = new Uint32Array(vertexCount)
    for (let i = 0; i < vertexCount; i++) u32Indices[i] = i

    const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
      .setFriction(friction)
      .setRestitution(restitution)

    world.createCollider(colliderDesc, body)

    trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos)})
  })
}

const createSlingShot = (w, h, d, wallH, wallT, friction, restitution, parts) => {

  const mat = new THREE.MeshPhongMaterial({
    color: colors.carrotOrange,
    side: THREE.DoubleSide,
  })

  let num = 0

  parts.forEach(part => {

    const quaternion = new THREE.Quaternion()
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), part.rotate)

    let depth = null

    const shape = new THREE.Shape()
    shape.moveTo(part.size[0][0], part.size[0][1])

    if (part.size.length === 4) {
      depth = part.size[3]
      shape.lineTo(part.size[1][0], part.size[1][1])
      shape.lineTo(part.size[2][0], part.size[2][1])
    } else if (part.size.length === 5) {
      depth = part.size[4]
      shape.lineTo(part.size[1][0], part.size[1][1])
      shape.lineTo(part.size[2][0], part.size[2][1])
      shape.lineTo(part.size[3][0], part.size[3][1])
    }
    shape.closePath()

    const extrudeSettings = {
      depth: depth,
      bevelEnabled: false,
    }

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings)
    geom.rotateX(part.rotate)

    const mesh = new THREE.Mesh(geom, mat)
    mesh.rotation.set(0, part.rotate, 0)
    mesh.position.applyQuaternion(quaternion)
    mesh.quaternion.copy(quaternion)
    mesh.receiveShadow = true
    if (part.size.length === 4) mesh.userData = {type: 'slingShotNoActive'}
    else if (part.size.length === 5) mesh.userData = {type: 'slingShotActive'}
    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])
      .setRotation({
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      })


    const body = world.createRigidBody(bodyDesc);

    const vertices = geom.attributes.position.array

    const vertexCount = vertices.length / 3

    const u32Indices = new Uint32Array(vertexCount)
    for (let i = 0; i < vertexCount; i++) u32Indices[i] = i

    const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
      .setFriction(friction)
      .setRestitution(restitution)

    const collider = world.createCollider(colliderDesc, body)

    collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

    trayParts.push({
      mesh: mesh,
      body: body,
      localPos: new THREE.Vector3().fromArray(part.pos),
      collider: collider,
      shakeTime: 0,
      shakeDuration: 0.8,
      name: 'slingShot' + num,
    })

    num++

  })
}

const setAccelerationFloor = (w, h, d, parts) => {

  parts.forEach(part => {

    const texture = accelerationTexture.clone()

    texture.center.set(0.5, 0.5)
    texture.rotation = part.rotate

    const geom = new THREE.CylinderGeometry(
      part.size[0], part.size[0], part.size[1], 32, 1)

    const transparentMat = new THREE.MeshStandardMaterial({
      color: colors.red,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })

    let materials;
    if (!part.transparent) {
      materials = [
        transparentMat,
        new THREE.MeshStandardMaterial({
          map: texture,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
        transparentMat
      ]
    } else {
      materials = [
        transparentMat,
        transparentMat,
        transparentMat
      ]
    }

    const mesh = new THREE.Mesh(geom, materials)
    mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
    mesh.receiveShadow = true

    if (part.type === 'acceleration') {
      mesh.userData = {type: 'accelerationFloor'}
    } else if (part.type === 'setVelocity') {
      mesh.userData = {type: 'setVelocityFloor'}
    } else if (part.type === 'setAngle') {
      mesh.userData = {type: 'setAngleFloor'}
    }

    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])


    const body = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cylinder(
      part.size[1] / 2.0,
      part.size[0]
    )
      .setFriction(0)
      .setRestitution(0)
      .setSensor(true)

    const collider = world.createCollider(colliderDesc, body)

    collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

    if (part.impulse) {
      trayParts.push({
        mesh: mesh,
        body: body,
        localPos: new THREE.Vector3().fromArray(mesh.position.toArray()),
        collider: collider,
        impulse: [part.impulse[0], part.impulse[1], part.impulse[2]],
      })
    } else {
      trayParts.push({
        mesh: mesh,
        body: body,
        localPos: new THREE.Vector3().fromArray(mesh.position.toArray()),
        collider: collider,
      })
    }
  })
}

const createFloorSwitch = (w, h, d, parts) => {
  parts.forEach(part => {
    const baseGeom = new THREE.CylinderGeometry(
      part.size[0] + 0.5, part.size[0] + 0.5, 0.2, 32, 1)

    let baseMat ;
    if (part.color === 'red') {
      baseMat = new THREE.MeshStandardMaterial({
        color: colors.marineRed2,
      })
    } else if (part.color === 'orange') {
      baseMat = new THREE.MeshStandardMaterial({
        color: colors.flareOrange2,
      })
    } else if (part.color === 'gray') {
      baseMat = new THREE.MeshStandardMaterial({
        color: colors.noelGray2,
      })
    } else {
      baseMat = new THREE.MeshStandardMaterial({
        color: colors.black,
      })
    }

    const baseMesh = new THREE.Mesh(baseGeom, baseMat)
    baseMesh.position.set(part.pos[0], part.pos[1], part.pos[2])
    baseMesh.receiveShadow = true

    scene.add(baseMesh)

    const baseBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])

    const baseBody = world.createRigidBody(baseBodyDesc);

    const baseColliderDesc = RAPIER.ColliderDesc.cylinder(
      part.size[1] / 2.0,
      part.size[0]
    )
      .setFriction(0)
      .setRestitution(0)
      .setSensor(true)

    const baseCollider = world.createCollider(baseColliderDesc, baseBody)
    baseCollider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

    trayParts.push({
      mesh: baseMesh,
      body: baseBody,
      localPos: new THREE.Vector3().fromArray(baseMesh.position.toArray()),
      collider: baseCollider,
    })


    let mat;
    if (part.color === 'red') {
      mat = new THREE.MeshStandardMaterial({color: colors.marineRed1})
    } else if (part.color === 'orange') {
      mat = new THREE.MeshStandardMaterial({color: colors.flareOrange1})
    } else if (part.color === 'gray') {
      mat = new THREE.MeshStandardMaterial({color: colors.noelGray1})
    } else {
      mat = new THREE.MeshStandardMaterial({color: colors.black})
    }

    const geom = new THREE.CylinderGeometry(
      part.size[0] - 1.5, part.size[0] - 1.5, part.size[1], 32, 1)

    const mesh = new THREE.Mesh(geom, mat)
    mesh.position.set(part.pos[0], part.pos[1], part.pos[2])
    mesh.receiveShadow = true

    if (part.color === 'red') {
      mesh.userData = {type: 'redSwitch'}
    } else if (part.color === 'orange') {
      mesh.userData = {type: 'orangeSwitch'}
    } else if (part.color === 'gray') {
      mesh.userData = {type: 'graySwitch'}
    }

    scene.add(mesh)

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(part.pos[0], part.pos[1], part.pos[2])


    const body = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cylinder(
      part.size[1] / 2.0,
      part.size[0]
    )
      .setFriction(0)
      .setRestitution(0)
      .setSensor(true)

    const collider = world.createCollider(colliderDesc, body)
    collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

    trayParts.push({
      mesh: mesh,
      body: body,
      localPos: new THREE.Vector3().fromArray(mesh.position.toArray()),
      collider: collider,
    })
  })
}

const createFlipper = (w, h, d, wallH, wallT, friction, restitution) => {

  const pivotHeight = wallH - 2.5
  const flipperWidth = 20
  const flipperHeight = wallH - 2.6

  const leftPosX = -w / 6 - 1
  const rightPosX = w / 6 - 9

  const depth = d / 4 + 10.5

  const pivotGeom = new THREE.CylinderGeometry(
    1, 1, pivotHeight, 32, 1
  )
  const pivotMat = new THREE.MeshPhongMaterial({
    color: 0x00cc00,
  })
  const flipperGeom = new THREE.BoxGeometry(flipperWidth, flipperHeight, wallT * 1.4)
  const flipperMat = new THREE.MeshPhongMaterial({
    color: colors.carrotLightOrange,
  })

  // Left Flipper
  const leftPivotMesh = new THREE.Mesh(pivotGeom, pivotMat)
  leftPivotMesh.position.set(leftPosX, pivotHeight, depth)
  leftPivotMesh.castShadow = true
  scene.add(leftPivotMesh)

  const leftPivotBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(leftPosX, pivotHeight, depth)


  const leftPivotBody = world.createRigidBody(leftPivotBodyDesc);
  const leftPivotColliderDesc = RAPIER.ColliderDesc.ball(0.5)
    .setDensity(1)
    .setFriction(friction)
    .setRestitution(restitution)
  world.createCollider(leftPivotColliderDesc, leftPivotBody)

  const leftFlipperMesh = new THREE.Mesh(flipperGeom, flipperMat)
  leftFlipperMesh.position.set(leftPosX + flipperWidth / 2 + 2, flipperHeight, depth)
  leftFlipperMesh.castShadow = true
  leftFlipperMesh.userData = {type: 'flipper'}
  scene.add(leftFlipperMesh)

  const leftFlipperBodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(leftPosX + flipperWidth / 2, flipperHeight, depth)

  const leftFlipperBody = world.createRigidBody(leftFlipperBodyDesc);
  const leftFlipperColliderDesc = RAPIER.ColliderDesc.cuboid(
    flipperWidth / 2 - 1, flipperHeight - 1, wallT - 1
  )
    .setDensity(30)
    .setFriction(friction)
    .setRestitution(restitution)
  world.createCollider(leftFlipperColliderDesc, leftFlipperBody)

  const leftJointData = RAPIER.JointData.revolute(
    new RAPIER.Vector3(0, 0, 0),
    new RAPIER.Vector3(-flipperWidth / 2, 0, 0),
    new RAPIER.Vector3(0, 1, 0),
  )

  leftFlipperJoint = world.createImpulseJoint(leftJointData, leftPivotBody, leftFlipperBody, false)

  leftFlipperJoint.setLimits(-0.3, 0.3)

  leftFlipperJoint.motorEnabled = true

  trayParts.push({mesh: leftPivotMesh, body: leftPivotBody, localPos: new THREE.Vector3().fromArray(leftPivotMesh.position.toArray())})
  trayParts.push({mesh: leftFlipperMesh, body: leftFlipperBody, localPos: new THREE.Vector3().fromArray(leftFlipperMesh.position.toArray())})


  // Right Flipper
  const rightPivotMesh = new THREE.Mesh(pivotGeom, pivotMat)
  rightPivotMesh.position.set(rightPosX, pivotHeight, depth)
  rightPivotMesh.castShadow = true
  leftFlipperMesh.userData = {type: 'flipper'}
  scene.add(rightPivotMesh)

  const rightPivotBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(rightPosX, pivotHeight, depth)
  const rightPivotBody = world.createRigidBody(rightPivotBodyDesc);
  const rightPivotColliderDesc = RAPIER.ColliderDesc.ball(0.5)
    .setDensity(1)
    .setFriction(friction)
    .setRestitution(restitution)
  world.createCollider(rightPivotColliderDesc, rightPivotBody)

  const rightFlipperMesh = new THREE.Mesh(flipperGeom, flipperMat)
  rightFlipperMesh.position.set(rightPosX + flipperWidth / 2, flipperHeight, depth)
  rightFlipperMesh.castShadow = true
  scene.add(rightFlipperMesh)
  const rightFlipperBodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(rightPosX + flipperWidth / 2, flipperHeight, depth)


  const rightFlipperBody = world.createRigidBody(rightFlipperBodyDesc);
  const rightFlipperColliderDesc = RAPIER.ColliderDesc.cuboid(
    flipperWidth / 2 - 1, flipperHeight, wallT - 1
  )
    .setDensity(30)
    .setFriction(friction)
    .setRestitution(restitution)
  world.createCollider(rightFlipperColliderDesc, rightFlipperBody)

  const rightJointData = RAPIER.JointData.revolute(
    new RAPIER.Vector3(0, 0, 0),
    new RAPIER.Vector3(flipperWidth / 2, 0, 0),
    new RAPIER.Vector3(0, 1, 0),
  )

  rightFlipperJoint = world.createImpulseJoint(rightJointData, rightPivotBody, rightFlipperBody, false)

  rightFlipperJoint.setLimits(-0.3, 0.3)

  rightFlipperJoint.motorEnabled = true

  trayParts.push({mesh: rightPivotMesh, body: rightPivotBody, localPos: new THREE.Vector3().fromArray(rightPivotMesh.position.toArray())})
  trayParts.push({mesh: rightFlipperMesh, body: rightFlipperBody, localPos: new THREE.Vector3().fromArray(rightFlipperMesh.position.toArray())})

}

const createPlunger = (w, h, d, wallT, wallH) => {

  const boxSize = [8, wallT, 20]
  const boxPos = [0, 0, 0]
  const sphereSize = [4]
  const spherePos = [0, 0, -10]

  const arcQuaternion = new THREE.Quaternion()
  arcQuaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)

  const mat = new MeshBasicMaterial({
    transparent: true,
    opacity: 0,
  })

  const evaluator = new Evaluator()
  const cubeBrush = new Brush(
    new THREE.BoxGeometry(boxSize[0], boxSize[1], boxSize[2]),
    mat
  )
  cubeBrush.position.set(boxPos[0], boxPos[1], boxPos[2])

  const sphereBrush = new Brush(
    new THREE.SphereGeometry(sphereSize[0]),
    mat
  )
  sphereBrush.position.set(spherePos[0], spherePos[1], spherePos[2])
  cubeBrush.updateMatrixWorld()
  sphereBrush.updateMatrixWorld()

  const mesh = evaluator.evaluate(cubeBrush, sphereBrush, SUBTRACTION)
  mesh.position.set(w / 2 - 6.2, -38, wallH)
  mesh.receiveShadow = true
  mesh.rotation.x = -Math.PI / 2
  mesh.position.applyQuaternion(arcQuaternion)
  mesh.quaternion.copy(arcQuaternion)
  mesh.userData = {type: 'plunger'}

  scene.add(mesh)

  const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(mesh.position.x, mesh.position.y, mesh.position.z)

  const body = world.createRigidBody(bodyDesc);

  const vertices = mesh.geometry.attributes.position.array

  const u32Indices = new Uint32Array(mesh.geometry.index.array)

  const colliderDesc = RAPIER.ColliderDesc.trimesh(vertices, u32Indices)
    .setFriction(1)
    .setRestitution(0.1)
    .setDensity(7)

  world.createCollider(colliderDesc, body)

  trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(mesh.position.toArray())})
}

const createPlungerArrow = (w, h, d) => {

  const parts = [
    {type: 'plungerArrow', pos: [w / 3 + 35, 10, 35], size: [16, 1, 16], rotate: 0, texture: '/targetArrow2.png', userData: {type: 'plungerArrow'}},
  ]

  parts.forEach(part => {
    const loader = new THREE.TextureLoader()
    loader.load(
      part.texture,
      function(texture) {
        const quaternion = new THREE.Quaternion()
        quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)

        const mat = [
          new THREE.MeshBasicMaterial({transparent: true, opacity: 0,}),
          new THREE.MeshBasicMaterial({transparent: true, opacity: 0,}),
          new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 1,
          }),
          new THREE.MeshBasicMaterial({transparent: true, opacity: 0,}),
          new THREE.MeshBasicMaterial({transparent: true, opacity: 0,}),
          new THREE.MeshBasicMaterial({transparent: true, opacity: 0,}),
        ]

        const geom = new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2])

        const mesh = new THREE.Mesh(geom, mat)

        mesh.position.applyQuaternion(quaternion)
        mesh.quaternion.copy(quaternion)
        mesh.receiveShadow = false
        mesh.userData = part.userData

        scene.add(mesh)

        const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
          .setTranslation(part.pos[0], part.pos[1], part.pos[2])
          .setRotation({
            x: quaternion.x,
            y: quaternion.y,
            z: quaternion.z,
            w: quaternion.w,
          })

        const body = world.createRigidBody(bodyDesc);

        const colliderDesc = RAPIER.ColliderDesc.cuboid(
          part.size[0] / 2.0,
          part.size[1] / 2.0,
          part.size[2] / 2.0
        )
          .setRotation(quaternion)

        const collider = world.createCollider(colliderDesc, body)

        trayParts.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part.pos), collider: collider})
      })
  })
}

const createBall = async () => {

  try {
    await gltfLoader.load(
      pekomonActionModel1,
      function (gltf) {

        const model = gltf.scene;
        model.scale.set(4, 4, 4)
        model.rotation.y = Math.PI
        model.userData = { type: 'mainBall', value: 100 }

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        characterModel1 = model

        characterModel1.animations = gltf.animations

        setDummyBall(characterModel1)
      },
      function (xhr) {
        console.log('pekomon 1 ', (xhr.loaded / xhr.total) * 100 + '% loaded')
      },
      function (error) {
        console.error('pekomon 1 An error happened : ' + error)
      }
    )

  } catch (error) {
    console.error('pekomon 1 An error happened : ' + error)
  }

  try {
    await gltfLoader.load(
      pekomonActionModel2,
      function (gltf) {

        const model = gltf.scene;
        model.scale.set(4, 4, 4)
        model.rotation.y = Math.PI
        model.userData = { type: 'mainBall', value: 100 }

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        characterModel2 = model

        characterModel2.animations = gltf.animations

        setDummyBall(characterModel2)
      },
      function (xhr) {
        console.log('pekomon 2 ', (xhr.loaded / xhr.total) * 100 + '% loaded')
      },
      function (error) {
        console.error('pekomon 2 An error happened : ' + error)
      }
    )

  } catch (error) {
    console.error('pekomon 2 An error happened : ' + error)
  }

  try {
    await gltfLoader.load(
      pekomonActionModel3,
      function (gltf) {

        const model = gltf.scene;
        model.scale.set(4, 4, 4)
        model.rotation.y = Math.PI
        model.userData = { type: 'mainBall', value: 100 }

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        characterModel3 = model

        characterModel3.animations = gltf.animations

        setDummyBall(characterModel3)
      },
      function (xhr) {
        console.log('pekomon 3 ', (xhr.loaded / xhr.total) * 100 + '% loaded')
      },
      function (error) {
        console.error('pekomon 3 An error happened : ' + error)
      }
    )

  } catch (error) {
    console.error('pekomon 1 An error happened : ' + error)
  }

  try {
    await gltfLoader.load(
      pekomonActionModel4,
      function (gltf) {

        const model = gltf.scene
        model.scale.set(4, 4, 4)
        model.rotation.y = Math.PI
        model.userData = { type: 'mainBall', value: 100 }

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        characterModel4 = model

        characterModel4.animations = gltf.animations

        setDummyBall(characterModel4)
      },
      function (xhr) {
        console.log('pekomon 4 ', (xhr.loaded / xhr.total) * 100 + '% loaded')
      },
      function (error) {
        console.error('pekomon 4 An error happened : ' + error)
      }
    )
  } catch (error) {
    console.error('pekomon 4 An error happened : ' + error)
  }
}

const setDummyBall = (characterModel) => {

  const model = SkeletonUtils.clone(characterModel)

  model.position.set(83, -20, 5)

  scene.add(model)

  let mixer;
  if (model.animations && model.animations.length > 0 && rand !== 3) {
    mixer = new THREE.AnimationMixer(model)
    const action = mixer.clipAction(model.animations[0])
    action.play()
  }

  const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(model.position.x, model.position.y, model.position.z)
    .setRotation({x: 0, y: Math.PI, z: Math.PI / 2, w: 0})

  const body = world.createRigidBody(bodyDesc);

  const colliderDesc = RAPIER.ColliderDesc.ball(3.4)
    .setDensity(24)
    .setFriction(0.2)
    .setRestitution(0)

  const collider = world.createCollider(colliderDesc, body)

  collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

  physicsObjects.push({mesh: model, body: body, collider: collider, mixer: mixer})
}

const setBall = async (math = 1, rand = 0) => {

  for (let i = 0; i < math; i++) {

    if (characterModel1 !== null && characterModel2 !== null &&
      characterModel3 !== null && characterModel4 !== null &&
      isAfterLoad === false) {

      rand = Math.floor(Math.random() * 10)

      let model;
      if (rand < 3) {
        model = await SkeletonUtils.clone(characterModel1)
      }
      else if (rand >= 3 && rand < 6) {
        model = await SkeletonUtils.clone(characterModel2)
      }
      else if (rand >= 6 && rand < 9) {
        model = await SkeletonUtils.clone(characterModel3)
      }
      else if (rand === 9) {
        model = await SkeletonUtils.clone(characterModel4)
      }
      else {
        model = SkeletonUtils.clone(characterModel1)
      }

      model.position.set(83, -20 + 5 * i, 5)

      scene.add(model)

      let mixer;
      if (model.animations && model.animations.length > 0 && rand !== 3) {
        mixer = new THREE.AnimationMixer(model)
        const action = mixer.clipAction(model.animations[0])
        action.play()
      }

      const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(model.position.x, model.position.y, model.position.z)
        .setRotation({x: 0, y: Math.PI, z: Math.PI / 2, w: 0})

      const body = world.createRigidBody(bodyDesc);

      const colliderDesc = RAPIER.ColliderDesc.ball(3.4)
        .setDensity(24)
        .setFriction(0.2)
        .setRestitution(0)

      const collider = world.createCollider(colliderDesc, body)

      collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)

      physicsObjects.push({mesh: model, body: body, collider: collider, mixer: mixer})

    }
  }
  isAfterLoad = true
}

const createBazooka = async () => {

  const part = [83.8, -68, 5]

  try {
    gltfLoader.load(
      bazookaModel,
      function (gltf) {

        const model = gltf.scene;
        model.scale.set(4, 4, 4)
        model.castShadow = true
        model.receiveShadow = true
        model.userData = { type: 'bazooka', value: 100 }

        scene.add(model)

        const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
          .setTranslation(part[0], part[1], part[2])

        const body = world.createRigidBody(bodyDesc);

        trayParts.push({mesh: model, body: body, localPos: new THREE.Vector3().fromArray(part)})
      },
      function (xhr) {
        console.log('bazooka ', (xhr.loaded / xhr.total) * 100 + '% loaded')
      },
      function (error) {
        console.log('bazooka An error happened : ' + error)
      }
    )
  } catch (error) {
    console.log('bazooka An error happened : ' + error)
  }
}

const setSmoke = async () => {
  const cols = 10
  const rows = 1
  const part = [83, -30, 5]

  const texture = smokeSheetTexture.clone()
  texture.needsUpdate = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1 / cols, 1 / rows);

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    opacity: 0.1,
  })

  const mesh = new THREE.Sprite(mat)
  mesh.position.set(part[0], part[1], part[2])
  mesh.scale.set(15, 15, 1)
  mesh.userData = {type: 'smoke', frame: 0, cols: 10, rows: 1}

  scene.add(mesh)

  const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(part[0], part[1], part[2])

  const body = world.createRigidBody(bodyDesc);

  smokeObjects.push({mesh: mesh, body: body, localPos: new THREE.Vector3().fromArray(part)})
}

const animate = async (delta) => {

  if (frame % 120 === 0 && isAfterLoad && isWachaMode && isReloadableBallWhenWacha && physicsObjects.length < 20) {
    isAfterLoad = false
    await setBall(ballCount, rand)
  }
  // オートカメラのアクション
  if (isAutoCamera1) {
    scene.traverse(child => {
      if (child.userData && child.userData.type === 'mainBall') {
        const posX = child.position.x
        const posY = child.position.y

        if (posX > 80 && posY < 80) {
          camera.position.set(80, -100, 50)
          cameraControls.target.set(80, -20, 5)
          isStartedAutoCamera1 = true
        } else if (posY >= 80 && isStartedAutoCamera1) {
          camera.position.set(-95, 175, 70)
          cameraControls.target.set(0, 50, -40)
        } else {
          if (window.innerWidth <= 768) {
            camera.position.set(0, -120, 140)
          } else {
            camera.position.set(0, -100, 120)
          }
          if (posY < 60) {
            cameraControls.target.set(0, 0, 0)
          } else {
            cameraControls.target.set(0, (child.position.y - 60) / 5, 0)
          }

          isStartedAutoCamera1 = false
        }
      }
    })
  } else if (isAutoCamera2) {
    scene.traverse(child => {
      if (child.userData && child.userData.type === 'mainBall') {

        cameraControls.target.set(child.position.x, child.position.y, child.position.z)
        camera.position.set(child.position.x, child.position.y, child.position.z + 10)
      }
    })
  }

  const targetEuler = new THREE.Euler(currentTiltX, 0, 0, 'YXZ')
  const targetQuaternion = new THREE.Quaternion().setFromEuler(targetEuler)

  smokeObjects.forEach(part => {
    if (part.mesh.userData.frame % 4 === 0 && part.mesh.userData.frame !== 0) {
      const col = part.mesh.userData.frame / 4 % part.mesh.userData.cols

      part.mesh.material.map.offset.setX(col / part.mesh.userData.cols);
      part.mesh.material.map.offset.setY(0);
    }

    if (part.mesh.userData.frame >= 40) {
      if (part.mesh) scene.remove(part.mesh)
    } else {
      part.mesh.userData.frame++
    }
  })

  goalArrowObjects.forEach(part => {
    if (part.mesh.userData.frame % 30 === 0 && part.mesh.userData.frame % 60 !== 0) {
      part.mesh.material.map.offset.setX(0);
      part.mesh.material.map.offset.setY(0);

    } else if (part.mesh.userData.frame % 60 === 0) {
      part.mesh.material.map.offset.setX(0.5);
      part.mesh.material.map.offset.setY(0);
    }

    part.mesh.userData.frame++
  })

  trayParts.forEach(part => {
    const newPos = part.localPos.clone().applyQuaternion(targetQuaternion)

    if (part.mesh.userData.type === 'plunger') { // プランジャーのアクション

      if (keys.ArrowDown || keys.Space) {
        isPreparedPlunger = false
        if (plungerPullingForceZ < 100) {
          plungerPullingForceZ++
        } else {
          plungerPullingForceZ = 100
        }
        plungerArrowAccel = plungerPullingForceZ
      } else if (plungerPullingForceZ > 0) {
        isPreparedPlunger = true
        bazookaForce = plungerPullingForceZ * 2
        part.body.setNextKinematicTranslation({
          x: newPos.x,
          y: newPos.y + plungerPullingForceZ / 30,
          z: newPos.z - plungerPullingForceZ / 30,
        })
        plungerPullingForceZ = 0
      } else {
        part.body.setNextKinematicTranslation({
          x: newPos.x,
          y: newPos.y,
          z: newPos.z
        })
      }
    } else if (part.mesh.userData.type === 'bazooka') { // バズーカのアクション
      if (bazookaForce !== 0) {

        if (bazookaForce < 10 && bazookaForce > 0) {
          bazookaForce = -bazookaForce
        }

        if (!isBazookaAnimating) {
          originBazookaPosition = part.mesh.position.clone()
          isBazookaAnimating = true
        }
        if (part.mesh.position.y > originBazookaPosition.y) {
          originBazookaPosition = {x: 0, y: 0, z: 0}
          isBazookaAnimating = false
          bazookaForce = 0
        }
        part.body.setNextKinematicTranslation({
          x: part.mesh.position.x,
          y: part.mesh.position.y - bazookaForce / 60,
          z: part.mesh.position.z,
        })
        if (bazookaForce > 0) {
          bazookaForce = bazookaForce / 2
        } else {
          bazookaForce = bazookaForce * 0.99
        }
        if (Math.abs(bazookaForce) < 1) {
          bazookaForce = 0
        }
      }

    } else { // プランジャー以外のアクション
      if (part.mesh.userData.type === 'flipper') { // フリッパーのアクション

        if (leftFlipperJoint) {
          if (keys.ArrowLeft) {
            leftFlipperJoint.configureMotorVelocity(90.0, flipperStiffness, flipperDamping)
          } else if (!keys.ArrowLeft && !keys.ArrowRight) {
            leftFlipperJoint.configureMotorVelocity(-90.0, flipperStiffness, flipperDamping)
          }
        }
        if (rightFlipperJoint) {
          if (keys.ArrowRight) {
            rightFlipperJoint.configureMotorVelocity(-90.0, flipperStiffness, flipperDamping)
          } else if (!keys.ArrowLeft && !keys.ArrowRight) {
            rightFlipperJoint.configureMotorVelocity(90.0, flipperStiffness, flipperDamping)
          }
        }
      }
      part.body.setNextKinematicTranslation({
        x: newPos.x,
        y: newPos.y,
        z: newPos.z,
      })
    }

    part.body.setNextKinematicRotation({
      x: targetQuaternion.x,
      y: targetQuaternion.y,
      z: targetQuaternion.z,
      w: targetQuaternion.w,
    })

  })

  world.step(eventQueue)

  frame++

  eventQueue.drainCollisionEvents((handle1, handle2, started) => {

    if (started) {
      const col1 = world.getCollider(handle1)
      const col2 = world.getCollider(handle2)

      physicsObjects.forEach(obj => {

        if (obj.collider === col1 || obj.collider === col2) {

          trayParts.forEach(part => {

            if (part.mesh.userData.type === 'redSwitch') {
              if (part.collider === col1 || part.collider === col2) {
                if (isEasyMode) {
                  if (!buttons.red) playButtonSe1()
                  buttons.red = true
                  part.mesh.scale.set(1, 0.1, 1)
                  part.mesh.material.color.set(colors.marineRed3)
                  targetButtonRed.classList.add('active')
                } else {
                  buttons.red = !buttons.red
                  if (buttons.red) {
                    playButtonSe1()
                    part.mesh.scale.set(1, 0.1, 1)
                    part.mesh.material.color.set(colors.marineRed3)
                    targetButtonRed.classList.add('active')
                  } else {
                    playButtonSe2()
                    part.mesh.scale.set(1, 1, 1)
                    part.mesh.material.color.set(colors.marineRed1)
                    targetButtonRed.classList.remove('active')
                  }
                }
                score += 123
              }
            } else if (part.mesh.userData.type === 'orangeSwitch') {
              if (part.collider === col1 || part.collider === col2) {
                if (isEasyMode) {
                  if (!buttons.orange) playButtonSe1()
                  buttons.orange = true
                  part.mesh.scale.set(1, 0.1, 1)
                  part.mesh.material.color.set(colors.flareOrange3)
                  targetButtonOrange.classList.add('active')
                } else {
                  buttons.orange = !buttons.orange
                  if (buttons.orange) {
                    playButtonSe1()
                    part.mesh.scale.set(1, 0.1, 1)
                    part.mesh.material.color.set(colors.flareOrange3)
                    targetButtonOrange.classList.add('active')
                  } else {
                    playButtonSe2()
                    part.mesh.scale.set(1, 1, 1)
                    part.mesh.material.color.set(colors.flareOrange1)
                    targetButtonOrange.classList.remove('active')
                  }
                }
                score += 123
              }
            } else if (part.mesh.userData.type === 'graySwitch') {
              if (part.collider === col1 || part.collider === col2) {
                if (isEasyMode) {
                  if (!buttons.gray) playButtonSe1()
                  buttons.gray = true
                  part.mesh.scale.set(1, 0.1, 1)
                  part.mesh.material.color.set(colors.noelGray3)
                  targetButtonGray.classList.add('active')
                } else {
                  buttons.gray = !buttons.gray
                  if (buttons.gray) {
                    playButtonSe1()
                    part.mesh.scale.set(1, 0.1, 1)
                    part.mesh.material.color.set(colors.noelGray3)
                    targetButtonGray.classList.add('active')
                  } else {
                    playButtonSe2()
                    part.mesh.scale.set(1, 1, 1)
                    part.mesh.material.color.set(colors.noelGray1)
                    targetButtonGray.classList.remove('active')
                  }
                }
                score += 123
              }
            }

            if (part.mesh.userData.type === 'slingShotActive' ||
              part.mesh.userData.type === 'wallArcCurveStrongRestitution' ||
              part.mesh.userData.type === 'goalWallAndArcCurveStrongRestitution' ||
              part.mesh.userData.type === 'wallStrongRestitution' ||
              part.mesh.userData.type === 'popBumper'
            ) {
              if (part.collider === col1 || part.collider === col2) {

                const ballPos = obj.body.translation()
                const targetPos = part.body.translation()

                const diffX = ballPos.x - targetPos.x
                const diffY = ballPos.y - targetPos.y

                let distance = Math.sqrt(diffX * diffX + diffY * diffY)

                if (distance > 0) {
                  const dirX = (diffX / distance) * 60000
                  const dirY = (diffY / distance) * 60000

                  if (part.mesh.userData.type === 'slingShotActive') {
                    const impulse = new RAPIER.Vector3(
                      dirX * 15,
                      dirY * 15,
                      0,
                    )
                    obj.body.applyImpulse(impulse, true)
                  } else if (
                    part.mesh.userData.type === 'wallStrongRestitution' ||
                    part.mesh.userData.type === 'popBumper'
                  ) {
                    const impulse = new RAPIER.Vector3(
                      dirX * 15,
                      dirY * 5,
                      0,
                    )
                    obj.body.applyImpulse(impulse, true)
                  } else if (
                    part.mesh.userData.type === 'wallArcCurveStrongRestitution' ||
                    part.mesh.userData.type === 'goalWallAndArcCurveStrongRestitution'
                  ) {
                    const impulse = new RAPIER.Vector3(
                      -dirX * 15,
                      -dirY * 5,
                      0,
                    )
                    obj.body.applyImpulse(impulse, true)
                  }

                }
                if (part.mesh.userData.type === 'popBumper' ||
                  part.mesh.userData.type === 'slingShotActive') {

                  if (part.mesh.userData.type === 'popBumper') playAttackSe4()

                  if (part.mesh.userData.type === 'slingShotActive') playAttackSe3()

                  score += 10

                } else if (part.mesh.userData.type === 'wallStrongRestitution' ||
                  part.mesh.userData.type === 'wallArcCurveStrongRestitution' ||
                  part.mesh.userData.type === 'goalWallAndArcCurveStrongRestitution') {

                  playAttackSe1()

                  score += 1
                }

                if (part.shakeTime !== undefined && part.shakeDuration !== undefined
                    && part.shakeTime !== null && part.shakeDuration !== null) {

                  part.shakeTime = part.shakeDuration

                  trayParts.forEach(part2 => {

                    if (part2.name === part.name) {
                      part2.shakeTime = part.shakeDuration
                    }
                  })
                }
              }
            } else if (part.mesh.userData.type === 'accelerationFloor' ||
              part.mesh.userData.type === 'setVelocityFloor' ||
              part.mesh.userData.type === 'setAngleFloor'
            ) {
              if (part.collider === col1 || part.collider === col2) {

                const ballPos = obj.body.translation()
                const targetPos = part.body.translation()

                if (part.impulse && part.mesh.userData.type === 'accelerationFloor') {

                  playHyunSe2()

                  const impulse = new RAPIER.Vector3(
                    part.impulse[0],
                    part.impulse[1],
                    part.impulse[2],
                  )
                  obj.body.applyImpulse(impulse, true)

                } else if (part.impulse && part.mesh.userData.type === 'setVelocityFloor') {

                  playHyunSe1()

                  obj.body.setLinvel({
                    x: part.impulse[0],
                    y: part.impulse[1],
                    z: part.impulse[2],
                  }, true)

                } else if (part.impulse && part.mesh.userData.type === 'setAngleFloor') {

                  let x;
                  let y;
                  let z = 0

                  if (part.impulse[0] > 0) {
                    x = Math.sqrt(obj.body.linvel().x * obj.body.linvel().x + obj.body.linvel().y * obj.body.linvel().y)
                  } else if (part.impulse[0] < 0) {
                    x = -Math.sqrt(obj.body.linvel().x * obj.body.linvel().x + obj.body.linvel().y * obj.body.linvel().y)
                  } else {
                    x = 0
                  }
                  if (part.impulse[1] > 0) {
                    y = Math.sqrt(obj.body.linvel().x * obj.body.linvel().x + obj.body.linvel().y * obj.body.linvel().y)
                  } else if (part.impulse[1] < 0) {
                    y = -Math.sqrt(obj.body.linvel().x * obj.body.linvel().x + obj.body.linvel().y * obj.body.linvel().y)
                  } else {
                    y = 0
                  }

                  obj.body.setLinvel({
                    x: x,
                    y: y,
                    z: z,
                  }, true)

                } else {
                  const diffX = ballPos.x - targetPos.x
                  const diffY = ballPos.y - targetPos.y

                  const distance = Math.sqrt(diffX * diffX + diffY * diffY)

                  if (distance > 0) {
                    const dirX = (diffX / distance) * 500000
                    const dirY = (diffY / distance) * 500000

                    const impulse = new RAPIER.Vector3(
                      dirX,
                      dirY,
                      0,
                    )
                    obj.body.applyImpulse(impulse, true)
                  }
                }
              }
            } else if (part.mesh.userData.type === 'wallScore') {
              if (part.collider === col1 || part.collider === col2) {
                obj.body.setLinvel({
                  x: 0,
                  y: 0,
                  z: -20,
                }, true)
              }
            } else if (part.mesh.userData.type === 'wallWarp') {
              if (part.collider === col1 || part.collider === col2) {
                playCongratulationSe()
                score += 123456
                if (isWachaMode) life += 3
                else life += 10
                buttons.red = false
                buttons.orange = false
                buttons.gray = false

                isPreparedPlunger = true

                trayParts.forEach(part2 => {

                  if (part2.mesh.userData.type === 'redSwitch') {
                    part2.mesh.scale.set(1, 1, 1)
                    part2.mesh.material.color.set(colors.marineRed1)
                    targetButtonRed.classList.remove('active')
                  }
                  if (part2.mesh.userData.type === 'orangeSwitch') {
                    part2.mesh.scale.set(1, 1, 1)
                    part2.mesh.material.color.set(colors.flareOrange1)
                    targetButtonOrange.classList.remove('active')
                  }
                  if (part2.mesh.userData.type === 'graySwitch') {
                    part2.mesh.scale.set(1, 1, 1)
                    part2.mesh.material.color.set(colors.noelGray1)
                    targetButtonGray.classList.remove('active')
                  }
                })


                const newPos = {x: 83, y: -25, z: 5}

                obj.body.setTranslation(newPos, true)

                obj.body.setLinvel({
                  x: 0,
                  y: 0,
                  z: 0
                }, true)
                obj.body.setAngvel({
                  x: 0,
                  y: 0,
                  z: 0
                }, true)

                obj.mesh.position.set(newPos.x, newPos.y, newPos.z)
              }
            }
          })

          const linvel = obj.body.linvel()
          if (linvel.x > 200) {
            obj.body.setLinvel({
              x: 200,
              y: linvel.y,
              z: linvel.z
            }, true)
          }
          if (linvel.y > 200) {
            obj.body.setLinvel({
              x: linvel.x,
              y: 200,
              z: linvel.z
            }, true)
          }

          const angvel = obj.body.angvel()
          if (angvel.x > 10) {
            obj.body.setAngvel({
              x: 10,
              y: angvel.y,
              z: angvel.z,
            })
          } else if (angvel.x < -10) {
            obj.body.setAngvel({
              x: -10,
              y: angvel.y,
              z: angvel.z,
            })
          }
          if (angvel.y > 10) {
            obj.body.setAngvel({
              x: angvel.x,
              y: 10,
              z: angvel.z,
            })
          } else if (angvel.y < -10) {
            obj.body.setAngvel({
              x: angvel.x,
              y: -10,
              z: angvel.z,
            })
          }
          if (angvel.z > 10) {
            obj.body.setAngvel({
              x: angvel.x,
              y: angvel.y,
              z: 10,
            })
          } else if (angvel.z < -10) {
            obj.body.setAngvel({
              x: angvel.x,
              y: angvel.y,
              z: -10,
            })
          }

          // 速度が最大値を超える、あるいは最小値を下回った場合の処理
          const speed = Math.hypot(linvel.x, linvel.y, linvel.z)

          if (speed > maxSpeed) {
            const dirX = (linvel.x / speed) * maxSpeed
            const dirY = (linvel.y / speed) * maxSpeed
            const dirZ = (linvel.z / speed) * maxSpeed
            obj.body.setLinvel({
              x: dirX,
              y: dirY,
              z: dirZ
            }, true)
          }

          if (isPlaying && speed < minSpeed && obj.mesh.position.x < 80) {
            const dirX = (linvel.x / speed) * minSpeed
            const dirY = (linvel.y / speed) * minSpeed
            const dirZ = (linvel.z / speed) * minSpeed
            obj.body.setLinvel({
              x: dirX,
              y: dirY,
              z: dirZ
            }, true)
          }
        }
      })
    }
  })

  trayParts.forEach(part => {

    const pos = part.body.translation()
    const rot = part.body.rotation()

    part.mesh.position.set(pos.x, pos.y, pos.z)
    part.mesh.quaternion.set(rot.x, rot.y, rot.z, rot.w)

    if (
      part.mesh.userData.type === 'goalWallAndArcCurve' ||
      part.mesh.userData.type === 'goalWallAndArcCurveStrongRestitution'
    ) {
      if (buttons.red && buttons.orange && buttons.gray) {
        part.mesh.visible = false
        part.collider.setEnabled(false)
      } else {
        part.mesh.visible = true
        part.collider.setEnabled(true)
      }
    } else if (part.mesh.userData.type === 'plungerArrow') {

      if (!isPreparedPlunger && isPlaying) {
        part.mesh.material[2].opacity = 1
        part.mesh.opacity = 1
        part.collider.setEnabled(true)
        part.mesh.position.y -= plungerPullingForceZ / 2
      } else if (isPreparedPlunger && plungerArrowAccel > 0) {
        plungerArrowAccel /= 40
        part.mesh.position.y += plungerArrowAccel
        if (plungerArrowAccel < 0.1) {
          plungerArrowAccel = 0
          part.mesh.position.y = -200
        }
      } else {
        part.mesh.material[2].opacity = 0.5
        part.collider.setEnabled(false)
      }
    }

    if (part.shakeTime > 0) {
      part.shakeTime -= delta

      const progress = Math.max(0, part.shakeTime / part.shakeDuration)
      const intensity = 0.15 * progress // 最大の揺れ幅
      const frequency = 50 // 揺れの速さ

      part.mesh.position.x += Math.sin(part.shakeTime * frequency) * intensity
      part.mesh.position.y += Math.sin(part.shakeTime * frequency) * intensity
      part.mesh.position.z += Math.sin(part.shakeTime * frequency) * intensity
    }
  })

  let isReloadableFlag = true // trueの場合は　isReloadableBallWhenWacha = true

  for (const obj of physicsObjects) {
    // わちゃわちゃモードの場合のみ実行する
    // ぺこもん３体を新たに追加するかどうかの判定
    if (obj.mesh.position.x > 80 && isWachaMode) {
      isReloadableFlag = false
    }

    if (obj.mesh.position.y < -199) {

      // ぺこもん削除イベント
      if (obj.mesh) scene.remove(obj.mesh)
      if (obj.body) world.removeRigidBody(obj.body)
      physicsObjects.splice(physicsObjects.indexOf(obj), 1)
      isPreparedPlunger = true

      if (!isWachaMode && life > 0) {
        // わちゃわちゃモードでない場合、ぺこもんを１体追加する
        isAfterLoad = false
        await setBall(1, rand)
      }

      // ゲームオーバー時のイベント
      if (life === 0 && isPlaying) {
        isPlaying = false
        isAfterLoad = true
        if (bgmSourceNode) {
          bgmSourceNode.stop()
          bgmSourceNode.disconnect()
        }
        await playEndGongSe()
        physicsObjects.forEach(obj2 => {
          if (obj2.mesh.userData.type === 'mainBall') {
            obj2.mesh.position.y = -200
          }
        })
        isPreparedPlunger = false
        resultBackgroundEl.classList.remove('_hidden')
        resultScoreEl.textContent = score + ''
        isSubmittedFromResult = true
        if (score > 0) {
          resultZeroScoreEl.classList.add('_hidden')
          await createPinballMyRankingAndTop10()
        } else {
          resultZeroScoreEl.classList.remove('_hidden')
          resultAuthEl.classList.add('_hidden')
          resultNotAuthEl.classList.add('_hidden')
          resultPostErrorEl.classList.add('_hidden')
        }
      }

      if (life > 0) life--

    } else {
      const position = obj.body.translation()
      const rotation = obj.body.rotation()

      obj.mesh.position.set(position.x, position.y, position.z)
      obj.mesh.rotation.set(rotation.x, rotation.y, rotation.z)
      obj.mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w)
    }

  }

  isReloadableBallWhenWacha = isReloadableFlag && isWachaMode;
}

// rendererをドキュメントに登録
document.body.appendChild(renderer.domElement)

// アニメーション
const renderScene = async (timestamp) => {

  requestAnimationFrame(renderScene)

  timer.update(timestamp)
  const delta = timer.getDelta()

  await animate(delta)

  physicsObjects.forEach(obj => {
    if (obj.mixer) obj.mixer.update(delta)
  })
  cameraControls.update();
  cameraControls.target.clamp(minPan, maxPan);

  renderer.render(scene, camera)

  scoreTextEl.innerText = score.toString().padStart(8, '0')
  lifeTextEl.innerText = life.toString()

}

const draw = async () => {
  createGround(wallPaper1Image, 0.5, 0.3)
  await createBazooka()
  await createBall().then(
    () => {
      startButtonEl.classList.remove('_disabled')
      startButtonEl.disabled = false
      easyStartButtonEl.classList.remove('_disabled')
      easyStartButtonEl.disabled = false
      wachaStartButtonEl.classList.remove('_disabled')
      wachaStartButtonEl.disabled = false
  })
}

const removeAllSceneObjects = () => {
  if (physicsObjects.length > 0) {
    physicsObjects.forEach(obj => {
      if (obj.mesh.userData.type === 'mainBall') {
        if (obj.mesh) scene.remove(obj.mesh)
        if (obj.body) world.removeRigidBody(obj.body)
        if (obj.mesh.geometry) obj.mesh.geometry.dispose();
        if (obj.mesh.material) {
          if (Array.isArray(obj.mesh.material)) {
            obj.mesh.material.forEach((m) => m.dispose());
          } else {
            obj.mesh.material.dispose();
          }
        }
      }
    })
    physicsObjects = []
    physicsObjects.length = 0
  }
  scene.traverse(child => {
    if (child.userData.type === 'mainBall') {
      console.log('remove main ball')

      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
      scene.remove(child.mesh)
    }
  })
}

const removeAllSmokes = () => {
  if (smokeObjects.length > 0) {
    smokeObjects.forEach(obj => {
      if (obj.mesh) scene.remove(obj.mesh)
      if (obj.body) world.removeRigidBody(obj.body)
      if (obj.mesh.geometry) obj.mesh.geometry.dispose();
      if (obj.mesh.material) {
        if (Array.isArray(obj.mesh.material)) {
          obj.mesh.material.forEach((m) => m.dispose());
        } else {
          obj.mesh.material.dispose();
        }
      }
    })
  }
  smokeObjects = []
  smokeObjects.length = 0
}

const initSwitches = () => {
  trayParts.forEach(part => {
    if (part.mesh.userData.type === 'redSwitch') {
      part.mesh.scale.set(1, 1, 1)
      part.mesh.material.color.set(colors.marineRed1)
      targetButtonRed.classList.remove('active')
    } else if (part.mesh.userData.type === 'orangeSwitch') {
      part.mesh.scale.set(1, 1, 1)
      part.mesh.material.color.set(colors.flareOrange1)
      targetButtonOrange.classList.remove('active')
    } else if (part.mesh.userData.type === 'graySwitch') {
      part.mesh.scale.set(1, 1, 1)
      part.mesh.material.color.set(colors.noelGray1)
      targetButtonGray.classList.remove('active')
    }
  })
  buttons.red = false
  buttons.orange = false
  buttons.gray = false

  targetButtonRed.classList.remove('active')
  targetButtonOrange.classList.remove('active')
  targetButtonGray.classList.remove('active')
}
const initGame = async () => {
  createLights()
  createCamera()
  await draw()
}

await initGame()

// ウィンドウサイズ変更時のアクション 初期化時にも呼び出す
const onResize = () => {
  if (window.innerWidth <= 768 && window.innerHeight > 500) {
    renderer.setSize(window.innerWidth, window.innerHeight * 80 / 100)
    camera.aspect = window.innerWidth / (window.innerHeight  * 80 / 100)
  } else {
    renderer.setSize(window.innerWidth, window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight
  }
  camera.updateProjectionMatrix()
}

window.addEventListener('resize', onResize, false)

window.addEventListener('keydown', async (e) => {
  if (e.code in keys) {

    if (!keys[e.code] && (e.code === 'ArrowLeft' || e.code === 'ArrowRight') && isPlaying) await playHyunSe3()

    keys[e.code] = true
  }
})
window.addEventListener('keyup', async (e) => {
  if (e.code in keys) keys[e.code] = false
  if ((e.code === 'Space' || e.code === 'ArrowDown') && isPlaying) {
    for (let i = 0; i < 10; i++) {
      await setSmoke()
    }
    await playExplosionSe()
  }
})

tabletTouchPlungerButtonEl.addEventListener('pointerdown', () => {
  keys.Space = true
})
tabletTouchPlungerButtonEl.addEventListener('pointerup', async () => {
  keys.Space = false
  if (isPlaying) {
    for (let i = 0; i < 10; i++) {
      await setSmoke()
    }
    await playExplosionSe()
  }
})

tabletTouchFlipperButtonEl.addEventListener('pointerdown', async () => {
  keys.ArrowLeft = true
  keys.ArrowRight = true
  if (isPlaying) await playHyunSe3()
})
tabletTouchFlipperButtonEl.addEventListener('pointerup', () => {
  keys.ArrowLeft = false
  keys.ArrowRight = false
})

startButtonEl.addEventListener('pointerdown', async () => {
  if (!characterModel1 || !characterModel2 || !characterModel3 || !characterModel4) return
  ballCount = 1
  isPreparedPlunger = true
  isEasyMode = false
  isWachaMode = false
  titleBackGroundEl.classList.add('_hidden')

  score = 0
  life = 4
  frame = 0

  removeAllSceneObjects()
  removeAllSmokes()
  initSwitches()

  isAfterLoad = false
  isPlaying = true

  resultDifficultModeEl.classList.remove('_hidden')
  resultEasyModeEl.classList.add('_hidden')
  resultWachaModeEl.classList.add('_hidden')

  autoCameraButton1.classList.remove('_is_not_active_camera')
  autoCameraButton2.classList.remove('_is_not_active_camera')

  if (isAfterLoad === false) {
    await setBall(ballCount, rand)
    await playSelectSe()
    bgmSourceNode = await playBgm()
  }
})

easyStartButtonEl.addEventListener('pointerdown', async () => {
  if (!characterModel1 || !characterModel2 || !characterModel3 || !characterModel4) return
  ballCount = 1
  isPreparedPlunger = true
  isEasyMode = true
  isWachaMode = false
  titleBackGroundEl.classList.add('_hidden')
  score = 0
  life = 9
  frame = 0

  removeAllSceneObjects()
  removeAllSmokes()
  initSwitches()

  isAfterLoad = false
  isPlaying = true

  resultDifficultModeEl.classList.add('_hidden')
  resultEasyModeEl.classList.remove('_hidden')
  resultWachaModeEl.classList.add('_hidden')

  autoCameraButton1.classList.remove('_is_not_active_camera')
  autoCameraButton2.classList.remove('_is_not_active_camera')

  if (isAfterLoad === false) {
    await setBall(ballCount, rand)
    await playSelectSe()
    bgmSourceNode = await playBgm()
  }
})

wachaStartButtonEl.addEventListener('pointerdown', async () => {
  if (!characterModel1 || !characterModel2 || !characterModel3 || !characterModel4) return
  ballCount = 3
  isPreparedPlunger = true
  isEasyMode = true
  isWachaMode = true
  titleBackGroundEl.classList.add('_hidden')
  score = 0
  life = 39
  frame = 0

  removeAllSceneObjects()
  removeAllSmokes()
  initSwitches()

  isAfterLoad = false
  isPlaying = true

  resultDifficultModeEl.classList.add('_hidden')
  resultEasyModeEl.classList.add('_hidden')
  resultWachaModeEl.classList.remove('_hidden')

  autoCameraButton1.classList.add('_is_not_active_camera')
  autoCameraButton2.classList.add('_is_not_active_camera')

  if (isAfterLoad === false) {
    await setBall(ballCount, rand)
    await playSelectSe()
    bgmSourceNode = await playBgm()
  }
})

pekomonReloadButtonEl.addEventListener('pointerdown', () => {
  if (isWachaMode) return
  physicsObjects.forEach(obj => {
    obj.mesh.position.y = -200
  })
})

cameraButton1.addEventListener('pointerdown', () => {
  if (window.innerWidth <= 768) {
    camera.position.set(0, 40, 240)
  } else {
    camera.position.set(0, 40, 200)
  }
  cameraControls.target.set(0, 40, 0)
  resetAutoCamera()
})

cameraButton2.addEventListener('pointerdown', () => {
  if (window.innerWidth <= 768) {
    camera.position.set(0, -140, 160)
  } else {
    camera.position.set(0, -100, 120)
  }
  cameraControls.target.set(0, 0, 0)
  resetAutoCamera()
})

cameraButton3.addEventListener('pointerdown', () => {
  if (window.innerWidth <= 768) {
    camera.position.set(0, 230, 95)
  } else {
    camera.position.set(0, 190, 95)
  }
  cameraControls.target.set(0, 50, -50)
  resetAutoCamera()
})

autoCameraButton1.addEventListener('pointerdown', () => {
  if (isWachaMode) return
  isAutoCamera1 = !isAutoCamera1
  if (isAutoCamera1) {
    autoCameraButton1.classList.add('_is_auto_camera')
    resetAutoCamera2()
  } else {
    autoCameraButton1.classList.remove('_is_auto_camera')
    camera.position.set(0, 40, 200)
    cameraControls.target.set(0, 40, 0)
  }
})
autoCameraButton2.addEventListener('pointerdown', () => {
  if (isWachaMode) return
  isAutoCamera2 = !isAutoCamera2
  if (isAutoCamera2) {
    autoCameraButton2.classList.add('_is_auto_camera')
    resetAutoCamera1()
  } else {
    autoCameraButton2.classList.remove('_is_auto_camera')
    camera.position.set(0, 40, 200)
    cameraControls.target.set(0, 40, 0)
  }
})
cameraArrowButtonEl.addEventListener('pointerdown', () => {
  cameraButtonsEl.classList.toggle('_active')
  cameraButtonParentEl.classList.toggle('_active')
  cameraArrowButtonEl.classList.toggle('_active')
})

resultBackTitleEl.addEventListener('pointerdown', () => {
  resultBackgroundEl.classList.add('_hidden')
  titleBackGroundEl.classList.remove('_hidden')
  score = 0
  resultScoreEl.textContent = ''
  isSubmittedFromResult = false
})

onResize()

await renderScene()
