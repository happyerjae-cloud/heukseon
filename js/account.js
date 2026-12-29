import { signUp, logIn, currentUser } from './store.js?v=3';

// Only these two destinations, so the address can never send a visitor somewhere else.
const next = new URLSearchParams(location.search).get('next') === 'book' ? 'classes.html?resume=1' : 'my.html';
if (currentUser()) location.replace(next);

const switcher = document.querySelector('.account-switch button');
const question = document.querySelector('.account-switch span');
const forms = [...document.querySelectorAll('.account-card form')];
const select = (name) => {
  const other = name === 'login' ? 'join' : 'login';
  switcher.dataset.form = other;
  switcher.textContent = other === 'join' ? '회원가입' : '로그인';
  question.textContent = other === 'join' ? '아직 회원이 아니신가요?' : '이미 회원이신가요?';
  forms.forEach((form) => { form.hidden = form.getAttribute('id') !== `${name}-form`; }); // form.id would be the input named "id"
  document.querySelector('#account-title').textContent = name === 'login' ? '로그인' : '회원가입';
};
switcher.addEventListener('click', () => select(switcher.dataset.form));
if (next !== 'my.html') document.querySelector('.account-why').hidden = false;

const [login, join] = forms;
const say = (form, text) => { form.querySelector('.form-error').textContent = text; };
login.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { id, password } = login.elements;
  if (await logIn(id.value.trim(), password.value)) location.assign(next);
  else say(login, '아이디 또는 비밀번호가 맞지 않습니다.');
});
join.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { id, name, password, again } = join.elements;
  if (!name.value.trim()) return say(join, '이름을 입력해 주세요.');
  if (password.value !== again.value) return say(join, '비밀번호가 서로 다릅니다.');
  if (await signUp(id.value.trim(), name.value.trim(), password.value)) location.assign(next);
  else say(join, '이미 사용 중인 아이디입니다.');
});
