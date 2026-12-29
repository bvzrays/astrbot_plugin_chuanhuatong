const portInput = document.querySelector("#port");
const tokenInput = document.querySelector("#token");
const frame = document.querySelector("#editor");
const status = document.querySelector("#status");
const external = document.querySelector("#external");
function connect() {
  const port = portInput.value.trim();
  if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    status.textContent = "请输入有效的端口号（1–65535）。";
    return;
  }
  const host = window.location.hostname || "127.0.0.1";
  const url = new URL(`http://${host}:${port}/`);
  const token = tokenInput.value.trim();
  if (token) url.searchParams.set("token", token);
  frame.src = url.href;
  external.href = url.href;
  status.textContent = `正在连接 ${url.origin}。若页面未显示，请检查插件 WebUI 是否已启动、端口映射和 Token。`;
}

document.querySelector("#connect").addEventListener("click", connect);
frame.addEventListener("load", () => {
  if (frame.src) status.textContent = "插件 WebUI 已加载。";
});
connect();
