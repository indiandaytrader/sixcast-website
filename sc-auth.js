/* SixCast shared login/register — 30 Dec 2026 root fix.
   One auth path for login.html + Studio (desktop/mobile, Main/Backup 2):
   - Firebase config inline (public web config), admin.html fetch par
     nirbhar nahi — wahi async fetch popup ko gesture se bahar kar deta tha.
   - Page load par pre-init, taaki Google popup seedha click gesture me khule.
   - signInWithRedirect istemal NAHI hota: authDomain firebaseapp.com hai aur
     sixcast.in par /__/auth/handler nahi hai, isliye mobile browser me
     redirect wapas aakar chup-chaap fail ho jata tha (missing initial state).
     Popup block ho to saaf message + email/password rasta hamesha khula hai.
   - Email se bana account Google se (ya ulta) takraye to pending credential
     link ho jata hai, user atakta nahi.
   Score code is file me bilkul nahi hai. */
(function () {
  'use strict';
  if (window.SCAUTH) return;

  var CFG = {
    apiKey: 'AIzaSyCVtq6aTuVakcI5E_IIiEpsKHABxqWh2XU',
    authDomain: 'sixcast-b9af2.firebaseapp.com',
    projectId: 'sixcast-b9af2',
    appId: '1:484046537114:web:admin'
  };
  var SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';

  var readyPromise = null;
  var isReady = false;
  var currentUser = null;
  var listeners = [];
  var pendingCred = null;
  var pendingEmail = '';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('sdk-load')); };
      document.head.appendChild(s);
    });
  }

  function init() {
    if (!window.firebase || !firebase.apps.length) firebase.initializeApp(CFG);
    var auth = firebase.auth();
    try { auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function () {}); } catch (e) {}
    auth.onAuthStateChanged(function (u) {
      currentUser = u || null;
      listeners.slice().forEach(function (cb) { try { cb(currentUser); } catch (e) {} });
    });
    /* Purane redirect se wapas aaya user bhi login ho jaye; error chup rahe,
       asal login popup/email se hota hai. */
    try { auth.getRedirectResult().catch(function () {}); } catch (e) {}
    isReady = true;
    return auth;
  }

  function ready() {
    if (readyPromise) return readyPromise;
    readyPromise = Promise.resolve()
      .then(function () {
        if (!window.firebase) return loadScript(SDK + 'firebase-app-compat.js');
      })
      .then(function () {
        if (!firebase.auth) return loadScript(SDK + 'firebase-auth-compat.js');
      })
      .then(init)
      .catch(function (e) { readyPromise = null; isReady = false; throw e; });
    return readyPromise;
  }

  function inAppBrowser() {
    var ua = navigator.userAgent || '';
    return /FBAN|FBAV|Instagram|WhatsApp|Telegram|Line\/|MicroMessenger|; wv\)/i.test(ua);
  }

  function errorText(e) {
    var c = (e && e.code) || '';
    if (c === 'sc/not-ready') return 'Preparing login... Please tap once more.';
    if (c === 'sc/redirecting') return 'Opening sixcast.in for Google login...';
    if (c === 'sc/in-app-browser') return 'Google login does not open inside this app browser. Please open sixcast.in in Chrome or Safari, or login with email and password below.';
    if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-login-credentials')
      return 'Wrong email or password. Please check and try again. If you registered with Google, tap Continue with Google.';
    if (c === 'auth/invalid-email') return 'Please enter a valid email address.';
    if (c === 'auth/email-already-in-use') return 'This email is already registered. Please login below, or tap Continue with Google.';
    if (c === 'auth/weak-password') return 'Password is too short. Please use at least 6 characters.';
    if (c === 'auth/user-disabled') return 'This account has been disabled. Please contact SixCast support on WhatsApp.';
    if (c === 'auth/too-many-requests') return 'Too many attempts. Please wait a few minutes and try again.';
    if (c === 'auth/network-request-failed' || c === 'auth/internal-error')
      return 'Login could not reach the server. Please check your internet connection and try again.';
    if (c === 'auth/operation-not-allowed') return 'This login method is not enabled right now. Please use the other option.';
    if (c === 'auth/popup-blocked') return 'Popup was blocked by the browser. Please allow popups for sixcast.in and tap Continue with Google again, or login with email and password.';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request')
      return 'Google login was closed before finishing. Please tap Continue with Google and pick your account, or login with email and password.';
    if (c === 'auth/unauthorized-domain') return 'Google login is not allowed on this page address. Please open sixcast.in and try again.';
    if (c === 'auth/account-exists-with-different-credential')
      return 'This email already has a SixCast account with a password. Please login with email and password once — Google will be linked automatically.';
    if (c === 'auth/credential-already-in-use') return 'This Google account is already linked to another SixCast account. Please login with that account.';
    if (!c) return 'Login could not load. Please check your internet connection and refresh the page.';
    return 'Login failed. Please try again. (' + c + ')';
  }

  /* Admin panel me web user dikhe isliye profile record best-effort.
     Login is par kabhi nahi rukta; streams/token fields chhute nahi. */
  function saveProfile(user, channelName) {
    try {
      if (!user || !window.fetch) return;
      user.getIdToken().then(function (idt) {
        var fields = {
          email: { stringValue: user.email || '' },
          name: { stringValue: user.displayName || channelName || '' },
          lastSeenMs: { integerValue: String(Date.now()) }
        };
        if (channelName) fields.channel = { stringValue: channelName };
        var mask = Object.keys(fields).map(function (k) {
          return 'updateMask.fieldPaths=' + encodeURIComponent(k);
        }).join('&');
        return fetch('https://firestore.googleapis.com/v1/projects/' + CFG.projectId +
          '/databases/(default)/documents/obsUsers/' + encodeURIComponent(user.uid) + '?' + mask, {
          method: 'PATCH',
          headers: { Authorization: 'Bearer ' + idt, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: fields }),
          keepalive: true
        });
      }).catch(function () {});
    } catch (e) {}
  }

  function finish(user, channelName) {
    currentUser = user || currentUser;
    saveProfile(currentUser, channelName);
    return currentUser;
  }

  function google(opts) {
    opts = opts || {};
    /* Firebase authorized domains me sirf sixcast.in hai (www/github.io
       nahi) — purane link se aaya user apex par jaye, warna
       auth/unauthorized-domain par atak jata tha. */
    var host = location.hostname || '';
    if (host && host !== 'sixcast.in' && host !== 'localhost' &&
        host !== 'sixcast-b9af2.firebaseapp.com' && host !== 'sixcast-b9af2.web.app') {
      location.href = 'https://sixcast.in' + location.pathname + location.search + location.hash;
      var e0 = new Error('redirecting'); e0.code = 'sc/redirecting';
      return Promise.reject(e0);
    }
    if (inAppBrowser()) {
      var e1 = new Error('in-app'); e1.code = 'sc/in-app-browser';
      return Promise.reject(e1);
    }
    if (!isReady || !window.firebase || !firebase.apps.length) {
      ready().catch(function () {});
      var e2 = new Error('not-ready'); e2.code = 'sc/not-ready';
      return Promise.reject(e2);
    }
    /* Popup seedha isi click gesture me — beech me koi await/fetch nahi. */
    var p = new firebase.auth.GoogleAuthProvider();
    var params = { prompt: 'select_account' };
    if (opts.email) params.login_hint = opts.email;
    p.setCustomParameters(params);
    return firebase.auth().signInWithPopup(p).then(function (res) {
      return finish(res.user, opts.channelName);
    }).catch(function (e) {
      if (e && e.code === 'auth/account-exists-with-different-credential') {
        pendingCred = e.credential || null;
        pendingEmail = e.email || opts.email || '';
      }
      throw e;
    });
  }

  function email(mode, emailAddr, password, channelName) {
    emailAddr = String(emailAddr || '').trim().toLowerCase();
    return ready().then(function (auth) {
      var p = mode === 'register'
        ? auth.createUserWithEmailAndPassword(emailAddr, password)
        : auth.signInWithEmailAndPassword(emailAddr, password);
      return p.then(function (res) {
        var user = res.user;
        var chain = Promise.resolve();
        if (mode === 'register' && channelName && user.updateProfile) {
          chain = chain.then(function () {
            return user.updateProfile({ displayName: channelName }).catch(function () {});
          });
        }
        if (pendingCred && pendingEmail && pendingEmail.toLowerCase() === emailAddr && user.linkWithCredential) {
          chain = chain.then(function () {
            return user.linkWithCredential(pendingCred)
              .then(function () { pendingCred = null; pendingEmail = ''; })
              .catch(function () {});
          });
        }
        return chain.then(function () { return finish(user, channelName); });
      });
    });
  }

  function forgot(emailAddr) {
    emailAddr = String(emailAddr || '').trim().toLowerCase();
    return ready().then(function (auth) {
      return auth.sendPasswordResetEmail(emailAddr);
    });
  }

  window.SCAUTH = {
    ready: ready,
    isReady: function () { return isReady; },
    user: function () { return currentUser; },
    onUser: function (cb) {
      listeners.push(cb);
      if (isReady) { try { cb(currentUser); } catch (e) {} }
      ready().catch(function () {});
    },
    google: google,
    email: email,
    forgot: forgot,
    signOut: function () {
      return ready().then(function (auth) { return auth.signOut(); });
    },
    errorText: errorText,
    inAppBrowser: inAppBrowser,
    pendingEmail: function () { return pendingEmail; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { ready().catch(function () {}); });
  } else {
    ready().catch(function () {});
  }
})();
