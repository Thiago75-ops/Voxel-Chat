// =============================
// 📦 Sistema principal VoxelChat
// =============================

// Estrutura base de dados no localStorage:
// users = {
//   [username]: {
//     username, displayName, password,
//     avatar, friends, chats,
//     lastUsernameChange, lastDisplayChange
//   }
// }

const users = JSON.parse(localStorage.getItem('vc_users') || '{}');
let currentUser = localStorage.getItem('vc_session') || null;
let currentFriend = null;

// ======== Referências de elementos ========
const homeScreen = document.getElementById('homeScreen');
const loginCard = document.getElementById('loginCard');
const registerCard = document.getElementById('registerCard');
const chatApp = document.getElementById('chatApp');
const profileScreen = document.getElementById('profileScreen');

// ======== Funções de navegação ========
function showHome() {
  hideAll();
  homeScreen.classList.remove('hidden');
}

function showLogin() {
  hideAll();
  loginCard.classList.remove('hidden');
}

function showRegister() {
  hideAll();
  registerCard.classList.remove('hidden');
}

function showChat() {
  hideAll();
  chatApp.classList.remove('hidden');
  renderFriends();
}

function showProfile() {
  hideAll();
  profileScreen.classList.remove('hidden');
  loadProfile();
}

function hideAll() {
  [homeScreen, loginCard, registerCard, chatApp, profileScreen]
    .forEach(el => el.classList.add('hidden'));
}

// ======== Transições de telas ========
document.getElementById('btnToLogin').onclick = showLogin;
document.getElementById('btnToRegister').onclick = showRegister;
document.getElementById('goToLogin').onclick = showLogin;
document.getElementById('goToRegister').onclick = showRegister;

// ======== Registro ========
document.getElementById('btnRegister').onclick = () => {
  const u = document.getElementById('regUser').value.trim().toLowerCase();
  const d = document.getElementById('regDisplay').value.trim();
  const p = document.getElementById('regPass').value.trim();

  if (!u || !d || !p) return alert('Preencha todos os campos!');
  if (users[u]) return alert('Nome de usuário já existe!');

  users[u] = {
    username: u,
    displayName: d,
    password: btoa(p),
    avatar: '',
    friends: [],
    chats: {},
    lastUsernameChange: 0,
    lastDisplayChange: 0
  };

  localStorage.setItem('vc_users', JSON.stringify(users));
  localStorage.setItem('vc_session', u);
  currentUser = u;
  showChat();
};

// ======== Login ========
document.getElementById('btnLogin').onclick = () => {
  const u = document.getElementById('loginUser').value.trim().toLowerCase();
  const p = document.getElementById('loginPass').value.trim();

  if (!u || !p) return alert('Preencha todos os campos!');
  if (!users[u]) return alert('Usuário não encontrado!');
  if (users[u].password !== btoa(p)) return alert('Senha incorreta!');

  localStorage.setItem('vc_session', u);
  currentUser = u;
  showChat();
};

// ======== Logout ========
document.getElementById('logoutBtn').onclick = () => {
  localStorage.removeItem('vc_session');
  currentUser = null;
  showHome();
};

// ======== Adicionar amigo ========
document.getElementById('addFriendBtn').onclick = () => {
  const f = document.getElementById('addFriendInput').value.trim().toLowerCase();
  if (!f) return;
  if (!users[f]) return alert('Usuário não encontrado!');
  if (f === currentUser) return alert('Você não pode se adicionar!');
  const me = users[currentUser];
  if (me.friends.includes(f)) return alert('Já é seu amigo.');

  me.friends.push(f);
  users[f].friends.push(currentUser);
  localStorage.setItem('vc_users', JSON.stringify(users));
  renderFriends();
  alert('Amigo adicionado!');
};

// ======== Renderizar amigos ========
function renderFriends() {
  const list = document.getElementById('friendsList');
  list.innerHTML = '';
  const me = users[currentUser];
  me.friends.forEach(f => {
    const friendData = users[f];
    const div = document.createElement('div');
    div.className = 'friend';
    div.innerHTML = `
      ${friendData.avatar ? `<img src="${friendData.avatar}" class="avatar" style="width:30px;height:30px;">` : ''}
      <b>${friendData.displayName}</b> <small>@${friendData.username}</small>
    `;
    div.onclick = () => openChat(f);
    list.appendChild(div);
  });
}

// ======== Chat ========
function openChat(friend) {
  currentFriend = friend;
  document.getElementById('chatWith').textContent = `Chat com ${users[friend].displayName}`;
  renderMessages();
}

function renderMessages() {
  const chatDiv = document.getElementById('chatMessages');
  chatDiv.innerHTML = '';
  const chatKey = [currentUser, currentFriend].sort().join('_');
  const msgs = JSON.parse(localStorage.getItem(chatKey) || '[]');
  msgs.forEach(m => {
    const div = document.createElement('div');
    div.className = 'msg ' + (m.from === currentUser ? 'me' : 'them');
    div.textContent = m.text;
    chatDiv.appendChild(div);
  });
  chatDiv.scrollTop = chatDiv.scrollHeight;
}

document.getElementById('sendMsg').onclick = () => {
  const text = document.getElementById('msgInput').value.trim();
  if (!text || !currentFriend) return;
  const chatKey = [currentUser, currentFriend].sort().join('_');
  const msgs = JSON.parse(localStorage.getItem(chatKey) || '[]');
  msgs.push({ from: currentUser, text });
  localStorage.setItem(chatKey, JSON.stringify(msgs));
  document.getElementById('msgInput').value = '';
  renderMessages();
};

// ======== Perfil ========
document.getElementById('profileBtn').onclick = showProfile;
document.getElementById('backToChat').onclick = showChat;

function loadProfile() {
  const me = users[currentUser];
  document.getElementById('usernameDisplay').textContent = me.username;
  document.getElementById('displayNameDisplay').textContent = me.displayName;
  document.getElementById('avatarPreview').src = me.avatar || '';

  // Atualiza cooldowns
  updateCooldowns();
}

// ======== Alterar nome de usuário ========
document.getElementById('changeUsernameBtn').onclick = () => {
  const me = users[currentUser];
  const now = Date.now();
  const limit = 30 * 24 * 60 * 60 * 1000; // 30 dias
  const diff = now - me.lastUsernameChange;

  if (diff < limit && me.lastUsernameChange !== 0) {
    const days = Math.ceil((limit - diff) / (1000 * 60 * 60 * 24));
    return alert(`Você pode mudar o nome de usuário em ${days} dias.`);
  }

  const newUser = prompt('Novo nome de usuário (sem espaços):')?.trim().toLowerCase();
  if (!newUser) return;
  if (users[newUser]) return alert('Nome de usuário já existe!');

  // Atualiza chave no objeto users
  users[newUser] = { ...me, username: newUser, lastUsernameChange: now };
  delete users[currentUser];
  currentUser = newUser;
  localStorage.setItem('vc_users', JSON.stringify(users));
  localStorage.setItem('vc_session', newUser);
  alert('Nome de usuário alterado!');
  loadProfile();
};

// ======== Alterar nome de exibição ========
document.getElementById('changeDisplayBtn').onclick = () => {
  const me = users[currentUser];
  const now = Date.now();
  const limit = 7 * 24 * 60 * 60 * 1000; // 7 dias
  const diff = now - me.lastDisplayChange;

  if (diff < limit && me.lastDisplayChange !== 0) {
    const days = Math.ceil((limit - diff) / (1000 * 60 * 60 * 24));
    return alert(`Você pode mudar o nome de exibição em ${days} dias.`);
  }

  const newName = prompt('Novo nome de exibição:')?.trim();
  if (!newName) return;

  me.displayName = newName;
  me.lastDisplayChange = now;
  localStorage.setItem('vc_users', JSON.stringify(users));
  alert('Nome de exibição alterado!');
  loadProfile();
};

// ======== Avatar ========
document.getElementById('avatarUpload').onchange = function (e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) return alert('Envie uma imagem!');
  if (file.size > 1024 * 1024) return alert('Imagem muito grande (máx 1MB)!');

  const reader = new FileReader();
  reader.onload = function () {
    const me = users[currentUser];
    me.avatar = reader.result;
    localStorage.setItem('vc_users', JSON.stringify(users));
    document.getElementById('avatarPreview').src = me.avatar;
    renderFriends();
  };
  reader.readAsDataURL(file);
};

// ======== Atualizar cooldowns ========
function updateCooldowns() {
  const me = users[currentUser];
  const now = Date.now();
  const nameLimit = 30 * 24 * 60 * 60 * 1000;
  const dispLimit = 7 * 24 * 60 * 60 * 1000;

  const userLeft = Math.max(0, nameLimit - (now - me.lastUsernameChange));
  const dispLeft = Math.max(0, dispLimit - (now - me.lastDisplayChange));

  document.getElementById('usernameCooldown').textContent =
    userLeft > 0 ? `Pode mudar em ${Math.ceil(userLeft / (1000 * 60 * 60 * 24))} dias.` : 'Pode mudar agora.';

  document.getElementById('displayCooldown').textContent =
    dispLeft > 0 ? `Pode mudar em ${Math.ceil(dispLeft / (1000 * 60 * 60 * 24))} dias.` : 'Pode mudar agora.';
}

// ======== Sessão persistente ========
if (currentUser) showChat();
else showHome();