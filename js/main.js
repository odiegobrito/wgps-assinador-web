const BACKEND_URL = "http://localhost:3000";

function validarEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

function toggleSenha() {
  const input = document.getElementById("senha");
  const eyeOpen = document.getElementById("eyeOpen");
  const eyeClosed = document.getElementById("eyeClosed");

  const isPassword = input.type === "password";

  input.type = isPassword ? "text" : "password";

  if (isPassword) {
    eyeOpen.classList.add("opacity-0");
    eyeClosed.classList.remove("opacity-0");
  } else {
    eyeOpen.classList.remove("opacity-0");
    eyeClosed.classList.add("opacity-0");
  }
}

function setLoading(state) {
  const btn = document.getElementById("btnLogin");
  const text = document.getElementById("btnText");
  const loader = document.getElementById("loader");

  if (state) {
    btn.disabled = true;
    btn.classList.add("opacity-70", "cursor-not-allowed");
    text.innerText = "Entrando...";
    loader.classList.remove("hidden");
  } else {
    btn.disabled = false;
    btn.classList.remove("opacity-70", "cursor-not-allowed");
    text.innerText = "Entrar";
    loader.classList.add("hidden");
  }
}
async function handleLogin() {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;
  const erroEmail = document.getElementById("erroEmail");

  if (!email || !senha) {
    alert("Preencha email e senha");
    return;
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    erroEmail.classList.remove("hidden");
    return;
  } else {
    erroEmail.classList.add("hidden");
  }

  setLoading(true);

  try {
    const response = await fetch(`${BACKEND_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: senha
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erro ao autenticar");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    const nome = data.user?.email.split("@")[0];

    window.location.href = `/upload.html?nome=${nome}`;

  } catch (err) {
    console.error("Erro login:", err.message);
    alert(err.message);
  } finally {
    setLoading(false);
  }
}